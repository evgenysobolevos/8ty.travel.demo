import test from 'node:test'
import assert from 'node:assert/strict'
import {weekly,managerTasks,validateReview} from '../src/space/morning.mjs'
const stats={asOf:'2025-01-19',arrival:[{totalRub:50},{totalRub:75},{fromDate:'2025-01-20',totalRub:120,paidRub:80}]}
const r=weekly(stats,{observed:'2025-01-20'})
const base=[{key:'unknown'},{key:'request'},{key:'week'}]
test('use previous two periods for comparison, upcoming one for reconciliation',()=>{
 assert.equal(r.gap,40);assert.equal(r.pct,50)
})
test('missing period cannot create a balance task',()=>assert.equal(weekly(stats,{observed:'other'}),null))
test('urgent guest matters remain first',()=>assert.deepEqual(managerTasks(base,r).map(x=>x.key),['unknown','request','balance','week']))
test('no balance on reception view or after check or overpayment',()=>{
 assert.equal(managerTasks(base,r,null,true),base)
 assert.equal(managerTasks(base,r,{key:r.key}),base)
 assert.equal(managerTasks(base,{...r,gap:-1}),base)
 assert.equal(managerTasks(base,r,{key:'old'}).length,4)
})
test('zero is a valid explicit review, empty or partial review is not',()=>{
 const done=[true,true,true]
 assert.ok(validateReview('0',done));for(const v of ['','-1','1e2','1.2'])assert.ok(!validateReview(v,done))
 assert.ok(!validateReview('1',[true,false,true]))
})
