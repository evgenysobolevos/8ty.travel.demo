import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,command,ask,plan,forecast,ledger,market,calendar,resources} from '../src/space/director28.mjs'
const send=(s,type,p={})=>command(s,{type,v:s.v,...p})
const edit=(s,patch)=>send(s,'policy',{patch})
test('continuous mornings, quota settlement, autonomous market response and pause',()=>{
 let t=send(start(),'approve')
 const trace=[t]
 for(let i=0;i<7;i++){t=advance(t);trace.push(t)}
 assert.equal(trace[1].robot,false)
 assert.ok(trace[1].orders.length>trace[0].orders.length)
 assert.equal(trace[2].spaOpen,false)
 assert.equal(trace[2].active?.source,'L3')
 assert.ok(trace.some(x=>x.active?.id==='raise'))
 assert.ok(trace.some(x=>x.paused))
 assert.ok(t.trials.some(x=>x.id==='spa'))
 assert.ok(t.events.some(x=>x.text.includes('Отмена')))
})
test('full week, diverse lengths, no overlapping sales and reconciled balance for 90 days',()=>{
 let t=start()
 for(let day=0;day<90;day++){
  if(t.paused)t=send(t,'resume')
  if(!t.active&&plan(t).best.id!=='hold')t=send(t,'approve')
  t=advance(t)
  const keys=new Set()
  for(const x of t.orders.filter(x=>!x.cancelled)){
   assert.ok(x.value>0)
   for(let d=x.in;d<x.out;d++){
    const k=x.room+'/'+d
    assert.ok(!keys.has(k)&&!t.blocks.includes(k))
    keys.add(k)
   }
  }
  const l=ledger(t)
  assert.ok(l.available>=0)
  assert.equal(l.available+l.spend+l.reserve,t.budget)
  assert.equal(l.realized,l.done.reduce((s,x)=>s+x.gross-x.variable-x.commission-x.gift,0)-l.spend-l.ops)
 }
 assert.deepEqual([...new Set(t.orders.map(x=>x.out-x.in))].sort(),[1,2,3])
})
test('missing permissions, unverified PMS, missing costs, zero budget',()=>{
 for(const patch of [{cap:null},{budget:undefined},{level:undefined},{cost:undefined},{verified:false},{level:1},{cost:20000}]){
 const t=edit(start(),patch)
 assert.equal(t.active,null);assert.throws(()=>send(t,'approve'))
 }
 assert.throws(()=>edit(start(),{budget:0}))
})
test('L2 requires authorization, change invalidates prior consent',()=>{
 let t=edit(start(),{level:2})
 assert.equal(t.active,null)
 t=send(t,'approve')
 const old=t.v
 t=edit(t,{level:1})
 assert.equal(t.active,null)
 assert.equal(ledger(t).reserve,0)
 assert.throws(()=>command(t,{v:old,type:'approve'}))
 assert.throws(()=>send(t,'approve'))
})
test('protected bookings and repairs',()=>{
 let t=send(start(),'approve')
 const o=t.active.slots[0]
 t=send(t,'repair',{room:o.room,d:o.in})
 assert.ok(!t.active?.slots.some(x=>x.room===o.room&&x.in<=o.in&&x.out>o.in))
 assert.equal(calendar(t,o.in)[o.room].kind,'repair')
 const busy=calendar(t,t.day).findIndex(x=>x.kind!=='free')
 assert.throws(()=>send(t,'repair',{room:busy,d:t.day}))
})
test('horizons, market eligibility, responsive resource costs',()=>{
 const t=start()
 for(const n of [7,30,90]){
  const days=forecast(t,n)
  assert.equal(days.length,n)
  assert.ok(days.every(x=>x.projected.every(v=>v>=x.count&&v<=x.cap)))
 }
 assert.equal(market(t).quotes.filter(q=>!q.reason).length,6)
 assert.notEqual(market(t).median,market(advance(t)).median)
 const a=plan(t).best
 const mins=robot=>resources({...t,robot},a.slots).reduce((n,x)=>n+x.minutes,0)
 assert.ok(mins(true)<mins(false))
 assert.equal(a.scenario[1]-plan(t).plans[0].scenario[1],a.gain)
})
test('a skipped offer cannot be approved and no double settlement',()=>{
 const t=send(start(),'decline')
 assert.throws(()=>send(t,'approve'))
 const t2=advance(t)
 assert.equal(t.trials.length,t2.trials.length)
 assert.throws(()=>command(t2,{type:'day',v:t.v}))
})
test('actual outcomes drive conversion estimates',()=>{
 const t=start()
 const variant=bought=>plan({...t,trials:[{id:'spa',count:6,bought}]}).plans[1]
 assert.ok(variant(6).conversion>variant(0).conversion)
})
