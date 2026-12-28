import test from 'node:test'
import assert from 'node:assert/strict'
import {roster21,change21,initial21,match21,tasks21,offers21,eligible21} from '../src/space/guests21.mjs'
const people=roster21({days:[[20,10,1],[9,4,0]],leaving:10,inhouse:26})
const rule={owner:true,mode:3,limit:7000,rights:{}}
const run=(s,type,id,extra={},policy=rule)=>change21(s,people,policy,{version:s.version,type,id,...extra})
const start=()=>run(initial21(),'init')
test('shift has unique references and keeps departures inside in-house cohort',()=>{
 assert.equal(new Set(people.map(g=>g.code)).size,people.length)
 assert.equal(people.filter(g=>g.kind==='in'&&!g.end).length,10)
 assert.equal(people.filter(g=>g.bot&&g.kind==='arrival').length,1)
})
test('only authorised orders, FAQs and manual decisions',()=>{
 const s=start()
 assert.equal(s.states[5].status,'booked')
 assert.equal(tasks21(s,people,rule).filter(t=>t.status==='open').length,4)
 for(const p of [{mode:2},{limit:800},{stop:true},{food:{hidden:true}},{food:{ref:'x'},rights:{x:1}}]){
  const a=run(initial21(),'init',0,{}, {...rule,...p})
  assert.equal(a.states[5],undefined)
 }
 assert.equal(run(s,'next',0,{}, {...rule,owner:false}),s)
})
test('delay retracts unsold early check-in, preserves reservations for review',()=>{
 const a=run(start(),'agree',2)
 assert.equal(run(a,'next').states[2].status,'withdrawn')
 const b=run(run(a,'approve',2),'next')
 assert.equal(b.states[2].status,'booked')
 assert.ok(b.review)
 assert.equal(b.states[6],undefined)
})
test('payment once, no early recognition, no stale decision',()=>{
 const a=start(),b=run(a,'pay',5)
 assert.equal(a.events.reduce((v,e)=>v+e.value,0),0)
 assert.equal(b.events.reduce((v,e)=>v+e.value,0),1600)
 assert.equal(run(b,'pay',5),b)
 assert.equal(change21(b,people,rule,{type:'next',version:a.version}),b)
})
test('paused agent still respects opt-out and no duplicate outreach',()=>{
 const a=run(start(),'offer',8,{index:0})
 assert.equal(a.offers.length,1)
 assert.equal(run(a,'offer',8,{index:0}),a)
 const b=run(run(run(a,'pause'),'next'),'next')
 assert.equal(b.states[11].status,'withdrawn')
 assert.ok(b.off[8])
 assert.equal(offers21(people[8],b,rule,[]).length,0)
 assert.equal(b.states[6],undefined)
})
test('target audience is restricted dynamically',()=>{
 let a=run(start(),'draft',null,{ids:people.map(g=>g.id)})
 assert.ok(a.draft.length)
 assert.ok(a.draft.every(i=>eligible21(people[i],a)))
 const id=a.draft[0]
 assert.ok(!run(a,'block',id).draft.includes(id))
 assert.ok(people.filter(g=>match21(g,'постоянные гости прошлой зимой без брони на январь',a)).every(g=>g.winter&&!g.jan&&g.visits>1))
})
test('batch selection is limited and staff handoff completes',()=>{
 const s=run(start(),'batch',0,{ids:[2,3]})
 assert.equal(s.states[0],undefined)
 assert.equal(s.states[3].cost,650)
 assert.equal(run(run(s,'hand',0),'finish',0).states[0].status,'done')
})
test('inventory release changes alternative on next request',()=>{
 let a=start()
 for(let n=0;n<4;n++)a=run(a,'next')
 assert.equal(a.stock,0)
 const b=run(a,'refuse',8)
 assert.equal(b.stock,1)
 assert.ok(tasks21(b,people,rule).find(t=>t.id===9).why.includes('доступно'))
})