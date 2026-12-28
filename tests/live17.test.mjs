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
