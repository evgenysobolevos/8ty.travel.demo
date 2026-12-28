import test from 'node:test'
import assert from 'node:assert/strict'
import {initial,eligible,apply,report} from '../src/space/rehearsal.mjs'
import {initialGrowth,estimate} from '../src/space/growth.mjs'
import {calculate,seedPlan} from '../src/space/mission.mjs'
const checked=()=>[1,2,3].reduce(s=>apply(s,'next'),initial())
const agreed=()=>apply(apply(checked(),'delegate'),'approve','A1')
test('Night excludes risk and deducts service costs only once',()=>{
 assert.deepEqual(report(),{net:6600,income:6000,cost:1200,saved:1800})
})
test('L1 read-only, L2 cannot enable auto before manual acceptance',()=>{
 const s=checked()
 assert.equal(apply(s,'approve','A1'),s)
 assert.equal(apply(s,'tick','A1'),s)
 const l2=apply(s,'delegate')
 assert.equal(apply(l2,'auto'),l2)
 for(const id of ['A3','A4','A5'])assert.equal(apply(l2,'approve',id),l2)
})
test('Policy changes and revocation block queued execution',()=>{
 const a=apply(agreed(),'auto')
 assert.equal(a.level,3)
 for(const x of [apply(a,'revoke'),apply(a,'cap',1500),apply(a,'room','A2')]){
  assert.equal(apply(x,'tick','A2'),x)
  assert.equal(x.done.length,1)
  assert.equal(x.level,1)
 }
})
test('No duplicates, no override for consent or room readiness',()=>{
 const a=apply(agreed(),'auto')
 assert.equal(apply(a,'tick','A1'),a)
 const b=apply(a,'tick','A2')
 assert.equal(b.done.length,2)
 assert.equal(b.level,1)
 assert.deepEqual(eligible(apply(b,'cap',3000)).map(x=>x.id),['A3'])
})
test('Board filters constrain capacity and cannot silently use stale dates',()=>{
 const g=initialGrowth(),p={...seedPlan(g),days:[11,12]}
 const a=calculate(g,p)
 assert.equal(a.free,estimate({...g,days:p.days}).free)
 assert.ok(a.nights<=a.free)
 assert.ok(calculate({...g,days:[12]},p).issues.some(i=>i.includes('даты')))
})
