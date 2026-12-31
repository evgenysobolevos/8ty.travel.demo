import test from 'node:test'
import assert from 'node:assert/strict'
import {start,command,advance,acquisition as a,ledger,calendar,resources} from '../src/space/director32.mjs'
const send=(s,type,e={})=>command(s,{type,v:s.v,...e})
const launch=(s,extra={})=>{
 const f={...a.defaults(s),...extra},p=a.inspect(s,f)
 return send(s,'acqStart',{f,pick:p.best?.id})
}
test('same inventory, service costs, ledger and budget',()=>{
 const s=start(),before=ledger(s),next=launch(s),c=next.acquisition,t=a.result(next)
 assert.equal(ledger(next).available,before.available-c.f.budget)
 assert.equal(ledger(next).spend-before.spend,t.spent)
 assert.equal(t.realized,-t.spent)
 for(const o of t.valid){
  assert.equal(calendar(next,o.in)[o.room].o.wave,o.wave)
  assert.ok(resources(next).find(x=>x.d===o.out).checkouts)
  assert.throws(()=>send(next,'repair',{room:o.room,d:o.in}))
 }
 assert.ok(t.valid.length>0)
 assert.throws(()=>launch(next))
 assert.throws(()=>send(next,'approve'))
 assert.throws(()=>command(next,{type:'acqResume',v:s.v}))
})
test('L1 blocked, L2 approves once, same-day retry blocked',()=>{
 assert.throws(()=>launch({...start(),level:1}))
 const s=launch({...start(),level:2})
 assert.equal(s.acquisition.status,'review')
 assert.equal(s.acquisition.reserve,0)
 assert.throws(()=>send(s,'acqResume'))
 assert.equal(advance(s).acquisition.waves.length,1)
})
test('invalid inputs, disabled channels, PMS mismatch and budget checks',()=>{
 const s=start()
 for(const extra of [{channels:[]},{budget:1},{budget:-1},{discount:55},{target:0},{from:-1},{length:2},{channels:['fake']}]){
  assert.throws(()=>launch(s,extra))
 }
 assert.throws(()=>launch({...s,verified:false}))
 assert.throws(()=>launch({...s,paused:true}))
 const z=launch({...s,cap:0},{channels:['travel']})
 assert.equal(z.acquisition.waves[0].discount,0)
 assert.equal(z.acquisition.waves[0].channel,'travel')
})
test('permissions can be revoked while watching cancellations',()=>{
 const s=launch(start(),{target:1})
 assert.equal(s.acquisition.status,'watch')
 const t=send(s,'policy',{patch:{level:1}})
 assert.equal(t.acquisition.reserve,0)
 assert.equal(advance(t).acquisition.waves.length,1)
 assert.throws(()=>send(t,'acqFinish'))
})
test('reallocate after cancellations, settle all exits, never exceed budget',()=>{
 const s=launch(start()),end=send(s,'acqFinish'),c=end.acquisition,t=a.result(end)
 assert.equal(end.day,c.f.from+c.f.length)
 assert.ok(c.log.some(x=>x.text.includes('снова не хватает')))
 assert.equal(t.pending,0)
 assert.ok(t.spent<=c.f.budget&&t.spent>0)
 assert.equal(c.reserve,0)
 assert.equal(t.realized,t.settled-t.baseline-t.spent)
 assert.equal(t.romi,Math.round(100*t.realized/t.spent))
 assert.equal(t.cac,Math.round(t.newCost/t.fresh))
 assert.equal(t.closed.length,t.valid.length)
 assert.equal(new Set(c.waves.map(w=>w.d)).size,c.waves.length)
 const l=ledger(end)
 assert.equal(l.cohort.ops+l.cohort.spend+l.cohort.deferred+l.cohort.unassigned,l.ops+l.spend)
})
test('pause releases remaining funds, preserves existing reservations',()=>{
 const s=launch(start()),t=send(s,'acqPause')
 assert.equal(t.acquisition.reserve,0)
 assert.deepEqual(t.orders,s.orders)
 assert.equal(advance(t).acquisition.waves.length,1)
 const z=send(t,'acqStop')
 assert.throws(()=>send(z,'acqResume'))
})
test('campaign journal remains separate after restart',()=>{
 const z=advance(send(launch(start()),'acqStop'))
 const t=launch({...z,active:null,paused:false},{budget:5000})
 assert.notEqual(t.archive33[0].id,t.acquisition.id)
 const old=a.result(t,t.archive33[0])
 assert.ok(old.orders.every(x=>x.campaign!==t.acquisition.id))
})
