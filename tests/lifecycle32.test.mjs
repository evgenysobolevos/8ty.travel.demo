import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,command,ledger,discuss,plan,actions,report} from '../src/space/director32.mjs'
const send=(s,type,extra={})=>command(s,{type,v:s.v,...extra})
test('28 days, Monday review, hard constraints and attribution',()=>{
 let s=start()
 const filters=discuss(s,'Увеличь прибыль на 15% без публичных скидок, бюджет 5 тысяч, без SPA').filters
 assert.equal(filters.cap,0)
 assert.equal(filters.limit,5000)
 let initial=ledger(s).spend
 s=send(s,'mandate',{filters})
 for(let i=0;i<28;i++){
  const p=plan(s,{cap:20,limit:100000})
  assert.ok(p.best.delta>=0)
  assert.ok(p.best.slots.every(o=>o.extras.every(e=>e.k!=='spa')))
  assert.ok(actions(s).every(x=>x.k!=='spa'))
  if(!s.paused&&!s.active&&!p.reason&&p.best.id!=='hold')s=send(s,'approve')
  s=advance(s)
  let l=ledger(s)
  assert.ok(l.spend-initial<=5000)
  assert.equal(l.spend+l.ops,l.cohort.ops+l.cohort.spend+l.cohort.deferred+l.cohort.unassigned)
  assert.equal(l.realized,l.done.reduce((z,o)=>z+o.value,0)-l.cohort.ops-l.cohort.spend)
 }
 assert.ok(s.paused)
 assert.ok(s.reports.length>=5)
 assert.equal(report(s).from,28)
 assert.ok(s.contacts.every(x=>x.type==='stay'&&x.by==='L3'))
})
test('return needs approval and cannot be duplicated',()=>{
 let s=start()
 let key=actions(s).find(x=>x.type==='return').key
 assert.throws(()=>send({...s,level:1},'serve',{key}))
 s=send(s,'serve',{key})
 assert.equal(s.contacts.length,1)
 assert.throws(()=>send(s,'serve',{key}))
})
test('revoke cancels authority',()=>{
 let s=send(start(),'mandate',{filters:{goal:'guest'}})
 s=send(s,'revoke')
 assert.ok(!s.active&&!s.mandate&&s.paused)
 assert.equal(advance(s).contacts.length,0)
})
test('midweek mandate preserves the reporting week',()=>{
 let s=advance(start())
 s.active=null
 s=send(s,'mandate',{filters:{growth:12}})
 assert.equal(report(s).from,0)
 assert.equal(report(s).target,Math.round(report(s).prev*1.12))
})


