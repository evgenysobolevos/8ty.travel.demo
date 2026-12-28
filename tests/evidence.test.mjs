import test from 'node:test'
import assert from 'node:assert/strict'
import {evidence,paymentError,kopecks} from '../src/space/evidence.mjs'
const q={label:'Service',amount:125,id:'x'}
const r={...q,paid:12000,back:1000,verified:true,state:'paid',ref:'P1'}
test('quotes are not revenue',()=>assert.equal(evidence([q]).net,0))
test('changed price requires rechecking',()=>assert.equal(evidence([q],{x:{...r,amount:130}}).open,1))
test('deduct partial refund',()=>assert.equal(evidence([q],{x:r}).net,11000))
test('exclude unmatched order',()=>assert.equal(evidence([q],{x:{...r,state:'excluded'}}).net,0))
test('duplicate payment reference',()=>assert.ok(paymentError(r,'y',{x:r})))
test('reject excessive refund, unverified payment and missing reference',()=>{
 for(const patch of [{back:13000},{verified:false},{ref:''},{paid:NaN}])assert.ok(paymentError({...r,...patch},'x',{}))
})
test('decimal cash input',()=>{assert.equal(kopecks('125,09'),12509);assert.ok(Number.isNaN(kopecks('3.141')))})
