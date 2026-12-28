import test from 'node:test'
import assert from 'node:assert/strict'
import {seed17,model17,transition17} from '../src/space/live17.mjs'
import {plus} from '../src/space/control.mjs'
const observed='2026-03-16'
const shift={observed,inhouse:58,departures:15,arrivals:20,
 categories:Array.from({length:12},(_,k)=>({name:'Категория '+k,check:k===4})),
 cohorts:[20,15,16,19,5,28,21].map((count,i)=>({date:plus(observed,i),count,bot:i===2?2:0,paid:count-2}))}
const start=()=>seed17(shift,580,2000000)
const model=z=>model17(z,shift,580)
const step=(z,type,id,value,auto)=>transition17(z,{type,id,value,auto},shift,580,3000000)
test('Live shift starts with settled autonomous actions only',()=>{
 const m=model(start())
 assert.ok(m.done.length>=2)
 assert.equal(m.net,m.saving)
 assert.equal(m.platform,0)
 assert.equal(m.a.balance+m.a.spent,20000)
})
test('Switching off a capability releases the hold and requires reapproval',()=>{
 let z=step(start(),'level','reach',3)
 z=step(z,'start','reach',null,true)
 assert.ok(model(z).a.reserved>0)
 const disconnected=step(z,'connect','reach')
 assert.equal(model(disconnected).a.reserved,0)
 assert.equal(step(disconnected,'start','reach'),disconnected)
 assert.equal(step(disconnected,'done','reach'),disconnected)
 assert.equal(step(disconnected,'connect','reach').levels.reach,2)
})
test('Running an approval cannot spend twice after a PMS outage',()=>{
 const z=step(start(),'start','reach')
 const paused=step(z,'pms')
 assert.equal(step(paused,'done','reach'),paused)
 const final=step(step(paused,'pms'),'done','reach')
 assert.equal(step(final,'done','reach'),final)
 assert.equal(model(final).a.spent,model(z).a.spent+model(z).a.reserved)
 assert.equal(transition17(final,{type:'refund',rev:z.rev},shift,580),final)
})
test('Channel-specific costs are mirrored on both sides and refunds happen once',()=>{
 for(const channel of [0,1,2]){
  const z=step(step(step(start(),'channel','reach',channel),'start','reach'),'done','reach')
  const m=model(z)
  assert.equal(m.fee,m.ch.cost)
  assert.equal(m.net+m.platform,m.saving+m.v.sales-m.v.foodCost+m.v.commission-m.v.tools)
  if(m.v.partners.some(b=>b.attribution)){
   const r=step(z,'refund')
   assert.equal(model(r).net,m.net-500)
   assert.equal(model(r).platform,m.platform-1000)
   assert.equal(step(r,'refund'),r)
  }
 }
})
test('L1 stays manual. L3 still respects rate and budget caps',()=>{
 const z=step(start(),'level','offer',1)
 assert.equal(step(z,'start','offer'),z)
 const risky=step(step(z,'level','offer',3),'rate','offer',20)
 assert.equal(step(risky,'start','offer',null,true),risky)
 const capped={...z,cap:model(z).a.spent}
 assert.equal(step(capped,'start','reach'),capped)
})
test('Staff review does not itself commit a sale',()=>{
 const z=step(step(start(),'team','offer'),'accept','offer')
 assert.equal(model(z).v.stays.length,0)
 assert.equal(z.levels.offer,2)
 assert.ok(model(step(step(z,'start','offer'),'done','offer')).v.stays.length)
})
import {week18,question18} from '../src/space/economy18.mjs'
test('The daily chart reconciles occupied nights, revenue, admissions and turnovers',()=>{
 const z=step(step(start(),'start','offer'),'done','offer')
 const m=model(z),days=week18(m)
 const total=key=>days.reduce((s,d)=>s+d[key],0)
 assert.equal(total('occupied'),m.a.t.sold+m.v.stays.length)
 assert.equal(total('gross'),m.a.t.nominal+m.v.receipts)
 assert.equal(total('arrivals'),m.a.t.guests.length)
 assert.equal(total('gap')+m.v.stays.length,m.a.t.allOpen.length)
 assert.equal(total('minutes'),m.v.rows.reduce((s,d)=>s+d.turns*40,0))
 assert.ok(days.every(d=>d.occupied+d.gap<=d.capacity))
})
test('A date-specific campaign never occupies a different night',()=>{
 const first=start(),before=week18(model(first))
 for(const day of before){
  const z=step(first,'target','offer',day.i)
  if(!day.gap){assert.equal(z,first);continue}
  assert.equal(model(z).a.t.open.length,day.gap)
  assert.equal(step(z,'target','offer',-1).day,null)
  const pending=step(z,'start','offer')
  assert.equal(step(pending,'target','offer',-1),pending)
  const m=model(step(pending,'done','offer'))
  assert.ok(m.v.stays.every(s=>s.day===day.i))
  for(const d of week18(m))if(d.i!==day.i)assert.equal(d.occupied,before[d.i].occupied)
 }
})
test('Shift answers use the displayed model and preserve unknown questions for Cowork',()=>{
 const z=start(),m=model(z),ask=t=>question18(t,m,week18(m),z)
 for(const [text,key] of [['скидка','offer'],['загрузка','offer'],['пик','desk'],['уборка','clean'],['экономия','Итог'],['лимит','Итог'],['закупки','stock'],['пригласить','reach'],['другое','']])assert.equal(ask(text)[1],key)
})
import {signals19,timeline19,observe19} from '../src/space/monitor19.mjs'
const read=(z,delta)=>transition17(z,{type:'reading',value:{...signals19(z),...delta}},shift,580,(z.readAt||3000000)+100)
const shortage=(z,n)=>read(z,{ready:model(z).linen.need-n,local:110,eta:45})
test('Observation is calculated independently from execution. No pseudo-sales on reserve',()=>{
 let z=start(),base=model(z)
 z=shortage(z,12)
 const m=model(z)
 assert.equal(m.linen.missing,12)
 assert.equal(m.linen.best.id,'partner')
 assert.equal(m.linen.cost,1570)
 assert.equal(m.linen.gain,650)
 assert.equal(m.pending[0].id,'linen')
 z=step(z,'start','linen',null,true)
 assert.equal(model(z).net,base.net)
 assert.equal(model(z).a.balance,base.a.balance-1570)
 const done=step(z,'done','linen')
 assert.equal(step(done,'done','linen'),done)
 assert.equal(model(done).net,base.net+650)
 assert.equal(model(done).linen.missing,0)
 assert.equal(model(shortage(done,12)).linen.missing,0)
 assert.equal(model(done).a.balance,base.a.balance-1570)
})
test('Invalidated quotes are released. Stale callbacks cannot execute',()=>{
 const z=step(shortage(start(),12),'start','linen',null,true)
 const changed=read(z,{eta:120})
 assert.equal(model(changed).linen.best.id,'urgent')
 assert.equal(model(changed).a.reserved,0)
 const now=step(changed,'start','linen',null,true)
 assert.equal(transition17(now,{type:'done',id:'linen',rev:z.rev},shift,580),now)
 const back=shortage(now,0)
 assert.equal(model(back).a.reserved,0)
 assert.equal(model(back).linen.orders.length,0)
 assert.equal(step(back,'done','linen'),back)
})
test('Autonomy respects both role levels and the per-decision ceiling',()=>{
 const z=shortage(start(),40)
 assert.equal(step(z,'start','linen',null,true),z)
 assert.ok(step(z,'start','linen').records.linen)
 for(const level of [1,2]){
  const m=shortage(step(start(),'level','linen',level),6)
  assert.equal(model(m).linen.best.id,'reserve')
  assert.equal(step(m,'start','linen',null,true),m)
 }
 const off=step(start(),'pause')
 assert.equal(shortage(off,12),off)
})
test('Channel fallback honours explicit choice and settled transactions',()=>{
 const fallback=read(start(),{delivery:10})
 assert.equal(fallback.channel,1)
 const locked=step(fallback,'channel','reach',0)
 assert.equal(read(locked,{delivery:35}).channel,0)
 const ready=step(step(fallback,'start','reach'),'done','reach')
 const changed=read(ready,{delivery:100})
 assert.equal(changed.channel,1)
 assert.equal(model(changed).direct,model(ready).direct)
 assert.equal(model(changed).platform,model(ready).platform)
})
test('New demand cancels unpublished promotions and never reprices paid extensions',()=>{
 const pending=step(start(),'start','offer')
 const next=read(pending,{organic:36})
 assert.equal(next.records.offer,undefined)
 assert.equal(step(next,'start','offer'),next)
 const done=step(pending,'done','offer')
 const after=read(done,{organic:36})
 assert.equal(model(after).net,model(done).net)
 assert.deepEqual(model(after).v.stays,model(done).v.stays)
})
test('Hotel and platform balances match after successive decisions and reversals',()=>{
 let z=start()
 const check=()=>{
  const m=model(z),tail=timeline19(z).at(-1)
  assert.equal(tail.hotel,m.net)
  assert.equal(tail.platform,m.platform)
  assert.equal(m.a.spent+m.a.balance+m.a.reserved,z.cap)
  assert.ok(m.a.balance>=0)
 }
 check()
 for(const k of ['offer','reach','linen','support']){
  if(k==='linen')z=shortage(z,9)
  if(k==='support')z=step(z,'fault')
  z=step(z,'start',k);check()
  z=step(z,'done',k);check()
 }
 z=step(z,'refund');check()
 assert.equal(read(z,{eta:-3}),z)
 assert.equal(step(z,'refund'),z)
})
test('What-if answers and telemetry do not mutate a plan',()=>{
 const z=start(),m=model(z),origin=JSON.stringify(z)
 const answer=t=>question18(t,m,week18(m),z)[0]
 assert.match(answer('Что при спросе 35%?'),/прямой тариф/)
 assert.match(answer('Скидка 20%'),/лимит/)
 assert.match(answer('Не хватает 12 комплектов'),/заказ не создан/)
 assert.ok(observe19(z,m.v,()=>.15).ready>=0)
 assert.equal(JSON.stringify(z),origin)
})
