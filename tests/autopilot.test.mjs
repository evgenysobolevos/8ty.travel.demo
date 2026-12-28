import test from 'node:test'
import assert from 'node:assert/strict'
import {runShift,settleShift,syncShift,estimateWeek,reconcileBenefits} from '../src/space/autopilot.mjs'
import {prepareOffer} from '../src/space/decisions.mjs'
import {initialGrowth,blocks} from '../src/space/growth.mjs'
import {start,plus} from '../src/space/control.mjs'
const shift={observed:start,cohorts:[10,11,15,7,8,29,12].map((count,i)=>({date:plus(start,i),count,bot:0,paid:3})),categories:[{name:'Дом',capacity:4,check:true}]}
const base={log:[],growth:initialGrowth(),operations:{guard:{level:3}}}
const run=(s=base,patch={})=>syncShift({...s,operations:{...s.operations,...patch}},shift,100)
test('advice does not allocate, approval binds to role, rule and inputs',()=>{
 const s=run(base,{guard:{level:1}})
 const key=runShift(shift,s.operations).key
 assert.equal(settleShift(s,shift,'approve',key,1),s)
 const review=run(base,{guard:{level:2}})
 const k=runShift(shift,review.operations).key
 assert.equal(settleShift(review,shift,'approve',key,1),review)
 const staff={...review,growth:{...review.growth,role:'staff'}}
 assert.equal(settleShift(staff,shift,'approve',k,1),staff)
 const approved=settleShift(review,shift,'approve',k,1)
 assert.equal(approved.operations.rota.cost,1000)
 assert.equal(settleShift(approved,shift,'approve',k,1),approved)
})
test('L3 reserves once, closes stale terms and suspends over cap',()=>{
 const ok=run()
 assert.equal(ok.operations.rota.cost,1000)
 assert.equal(syncShift(ok,shift,200),ok)
 const increase=run(ok,{situation:'rush'})
 assert.equal(increase.operations.rota,null)
 assert.equal(runShift(shift,increase.operations).state,'limit')
 const smaller=run(increase,{situation:'cancel'})
 assert.equal(smaller.operations.rota.cost,0)
 assert.equal(smaller.operations.diary.length,3)
 assert.equal(run(smaller,{situation:'offline'}).operations.rota,null)
})
test('withdrawal prevents automatic replay, pause prevents new run',()=>{
 const x=run(),y=settleShift(x,shift,'undo',x.operations.rota.key,200)
 assert.equal(syncShift(y,shift,300),y)
 assert.equal(run(base,{hold:true}).operations.rota,undefined)
 assert.equal(run({...base,growth:{...base.growth,role:'staff'}}).operations.rota,undefined)
})
test('duplicate, missing or inconsistent data fail closed',()=>{
 for(const cohorts of [shift.cohorts.slice(1),[...shift.cohorts,shift.cohorts[0]],shift.cohorts.map(r=>({...r,paid:r.count+1}))]){
  assert.equal(syncShift(base,{...shift,cohorts},100),base)
 }
})
test('local automatic tasks are deduplicated and do not hijack Cowork',()=>{
 const s={...base,currentCase:'current',cases:[{id:'current'}],operations:{patrol:true}}
 const r={quotes:[{id:'test',amount:2,label:'Пример'}]}
 const next=syncShift(s,shift,100,r)
 assert.equal(next.cases.length,3)
 assert.equal(next.currentCase,'current')
 assert.equal(syncShift(next,shift,200,r),next)
 assert.equal(next.cases[0].task.deadline,7200100)
})
test('schedule is feasible and does not change sources',()=>{
 const before=JSON.stringify(shift),r=runShift(shift)
 assert.equal(r.extra,100)
 assert.ok(r.days.every(x=>x.after.maxQueue===0))
 assert.equal(r.days.reduce((n,x)=>n+x.cost,0),r.cost)
 assert.equal(JSON.stringify(shift),before)
})
test('partial comparisons and unverified outcomes do not inflate results',()=>{
 const w=estimateWeek({...shift,prior:shift.cohorts.slice(1)},{arrival:[]})
 assert.equal(w.change,null)
 assert.equal(reconcileBenefits({outcomes:{fake:{amount:50}}},initialGrowth()).hotel,0)
})
test('combined promotion includes a paid workforce provision and requires separate approval',()=>{
 const g=initialGrowth(),v=prepareOffer(g)
 assert.deepEqual(blocks(v.model),[])
 assert.equal(v.result.resources,150)
 assert.equal(v.result.net,65350)
 assert.equal(v.model.status,'draft')
 for(const patch of [{cap:0},{limit:0},{connected:false},{status:'review'},{extra:10,demand:0}])assert.equal(prepareOffer({...g,...patch}),null)
})
