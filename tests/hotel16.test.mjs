import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh16,twin16,inspect16,event16,close16} from '../src/space/hotel16.mjs'
import {plus} from '../src/space/control.mjs'
const observed='2026-04-06'
const shift={observed,inhouse:58,departures:15,arrivals:20,
 categories:Array.from({length:12},(_,k)=>({name:'Категория '+k,check:k===4})),
 cohorts:[20,15,16,19,5,28,21].map((count,i)=>({date:plus(observed,i),count,bot:i===2?2:0,paid:count-2}))}
const view=x=>inspect16(x,shift,600)
const outcome=x=>close16(x,view(x))
const step=(x,type,id,value)=>event16(x,{type,id,value},shift,600)
const plan=()=>['auto','batch','skip'].reduce((x,t)=>step(x,t,'catalog'),fresh16())
const settle=()=>step(step(plan(),'next'),'next')
test('Room calendar allocates each arrival once and quarantines unverified stock',()=>{
 const t=twin16(shift,fresh16())
 assert.equal(t.incomplete,false)
 assert.equal(new Set(t.guests.map(r=>r.id)).size,124)
 assert.equal(t.rooms.length,72)
 for(const o of t.open){
  const r=t.rooms.find(z=>z.id===o.room)
  assert.ok(!r.cat.check&&!r.cells[o.day])
  assert.equal(r.cells[o.day-1].id,o.id)
 }
})
test('PMS gaps stop execution even when there are no approvals left',()=>{
 const x=plan(),s={...shift,cohorts:shift.cohorts.slice(1)}
 assert.equal(event16(x,{type:'next'},s,600),x)
 const paused=step(x,'pms')
 assert.equal(step(paused,'next'),paused)
 assert.equal(step(step(paused,'pms'),'next').stage,1)
})
test('Human handoff and autonomous reservations are idempotent',()=>{
 const x=step(fresh16(),'auto')
 assert.ok(!x.records.desk&&!x.records.catalog&&x.records.offer)
 assert.equal(step(x,'auto'),x)
 assert.equal(step(x,'approve','catalog'),x)
 const next=step(x,'delegate','catalog')
 assert.equal(step(next,'accept','catalog').records.catalog.status,'done')
 assert.equal(event16(next,{type:'accept',id:'catalog'},shift,600,x.rev),next)
})
test('Cap, discount ceiling and L1 block unattended execution',()=>{
 let x=step(fresh16(),'budget','',1000)
 x=step(step(x,'rate','offer',20),'level','desk',1)
 assert.equal(step(x,'approve','desk'),x)
 assert.equal(step(x,'approve','offer'),x)
 x=step(x,'auto')
 assert.ok(view(x).reserved<=1000)
 assert.equal(step(x,'next'),x)
})
test('A changed forecast releases affected reservations only',()=>{
 let x=plan()
 const y=step(x,'robot')
 assert.ok(!y.records.clean)
 assert.deepEqual(y.records.desk,x.records.desk)
 assert.equal(view(step(y,'rush')).t.guests.length,130)
 assert.ok(!step(y,'rush').records.reach)
})
test('Single return reverses both sides and D90 stays separate',()=>{
 const x=settle(), v=outcome(x), y=step(x,'next'), post=outcome(y)
 assert.ok(post.refunded)
 assert.equal(v.platform-post.platform,1000)
 assert.equal(v.hotel-post.hotel,500)
 assert.equal(post.hotel,post.lines.reduce((a,r)=>a+r[2],0))
 assert.equal(post.platform,post.lines.reduce((a,r)=>a+r[3],0))
 const z=step(y,'next')
 assert.equal(outcome(z).platform,post.platform)
 assert.equal(step(z,'next'),z)
 assert.ok(post.d90<=post.d30&&post.d30<=post.d7)
})
test('Paid extensions move service to departure and do not duplicate occupied nights',()=>{
 const x=settle(),a=view(x),v=outcome(x)
 assert.ok(v.stays.length)
 assert.equal(new Set(v.stays.map(r=>r.id)).size,v.stays.length)
 v.rows.forEach((row,d)=>assert.equal(row.turns,a.t.rows[d].turns-v.stays.filter(r=>r.day===d).length+v.stays.filter(r=>r.day===d-1).length))
})
test('No approvals means no campaign reward, costs or attributed sales',()=>{
 let x=fresh16()
 for(const q of view(x).tasks)x=step(x,'skip',q.id)
 for(let i=0;i<4;i++)x=step(x,'next')
 const v=outcome(x)
 assert.equal(v.hotel,0)
 assert.equal(v.platform,0)
 assert.equal(v.cac,null)
})
