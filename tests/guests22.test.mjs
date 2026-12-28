import test from 'node:test'
import assert from 'node:assert/strict'
import {roster21,initial21,tasks21,change21,match21,rank22,compare22,economics22,invitation22} from '../src/space/guests21.mjs'
const people=roster21({days:[[21,18,1],[9,4,0],[20,5,0],[19,12,1]],leaving:10,inhouse:26})
const rule={owner:true,mode:3,limit:7000,rights:{}}
const run=(s,type,id,extra={})=>change21(s,people,rule,{type,id,...extra,version:s.version})
const all=s=>tasks21(s,people,rule)
const start=()=>run(initial21(),'init')
const top=s=>all(s).filter(a=>a.status==='open').sort((a,b)=>rank22(b,s)-rank22(a,s))[0].key
const offers=(s,id)=>compare22(people[id],s,rule,all(s))
test('Weather changes the urgent case and transfer option',()=>{
 const s=start(),snow=run(s,'weather')
 assert.equal(top(s),'move')
 assert.equal(top(snow),'ride')
 assert.equal(offers(s,4)[0].win.external,true)
 assert.equal(offers(snow,4)[0].win.external,false)
})
test('Concurrent model stays never share a room',()=>{
 for(const a of people) for(const b of people) if(a.id!==b.id&&a.unit===b.unit&&a.kind!=='past'&&b.kind!=='past')assert.ok(a.start>=b.end||b.start>=a.end)
})
test('Withdrawing a proposal does not cancel a confirmed order',()=>{
 const a=run(start(),'offer',4,{index:0})
 const b=run(a,'approve',11)
 assert.equal(run(a,'block',4).states[11].status,'withdrawn')
 assert.equal(run(b,'block',4).states[11].status,'booked')
 assert.equal(offers(run(b,'block',4),4).length,0)
})
test('Unpaid, paid and external amounts are mutually exclusive',()=>{
 const a=run(start(),'offer',4,{index:0})
 const b=run(run(a,'approve',11),'pay',11)
 const e=economics22(b,all(b))
 assert.equal(e.partner,5700)
 assert.equal(e.paid,0)
 assert.equal(e.pending,1600)
 const c=run(b,'pay',5),f=economics22(c,all(c))
 assert.equal(f.paid,1600)
 assert.equal(f.margin,960)
 assert.equal(f.pending,0)
 assert.equal(run(c,'pay',5),c)
})
test('Consent and invitation order are checked again at activation',()=>{
 const s=start(),g=people[4]
 assert.equal(invitation22(g,s,all(s)),'ready')
 assert.equal(run(s,'join',4),s)
 const a=run(s,'showPlan',4)
 assert.equal(invitation22(g,a,all(a)),'shown')
 const b=run(a,'block',4)
 assert.equal(run(b,'join',4),b)
 const c=run(a,'join',4)
 assert.equal(invitation22(g,c,all(c)),'connected')
 assert.equal(run(c,'join',4),c)
})
test('High load suppresses unconfirmed early arrival and removes unavailable SPA',()=>{
 const s=run(start(),'load')
 assert.equal(run(s,'agree',2),s)
 assert.ok(offers(s,4).find(x=>x.name.includes('SPA')).win.external)
})
test('Manual approval required when limit reduced',()=>{
 let s=start()
 assert.equal(run(s,'ceiling',null,{value:8000}),s)
 s=run(s,'ceiling',null,{value:3000})
 for(let i=0;i<3;i++)s=run(s,'next')
 assert.equal(s.states[8],undefined)
 assert.equal(run(s,'agree',8).states[8].status,'booked')
})
test('Rejection reduces subsequent response estimate, not the hotel rank by commission',()=>{
 const a=start(),b=run(run(a,'offer',4,{index:0}),'refuse',11)
 assert.ok(offers(b,8)[0].probability<offers(a,8)[0].probability)
 assert.equal(offers(b,8)[0].name,'SPA · 60 минут')
 assert.equal(offers(b,8).find(a=>a.name==='Обратный трансфер').win.external,true)
})
test('Shift review under pause prevents stale consent',()=>{
 let a=run(run(start(),'agree',2),'pause')
 let b=run(a,'next')
 assert.equal(b.states[2].status,'sent')
 assert.equal(run(b,'approve',2),b)
 assert.equal(b.states[6],undefined)
})
test('Natural language filters and predicted value are bounded',()=>{
 const s=start()
 for(const p of people){
  const e=economics22(s,all(s),p)
  assert.ok(e.returns>0&&e.returns<1&&Number.isFinite(e.ltv))
  if(match21(p,'постоянные гости прошлой зимой без брони на январь',s))assert.ok(p.winter&&!p.jan)
 }
})