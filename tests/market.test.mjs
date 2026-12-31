import test from 'node:test'
import assert from 'node:assert/strict'
import {seed,step,totals} from '../src/space/state.mjs'
import {execute,net,matches} from '../src/space/market.mjs'
const x={id:'07.06.03',solution:'Трансфер',candidates:['Такси'],estimatedKop:85,reserveKop:107,ledger:'usage.handoff'}
const allowed=execute(seed(),'on',x)
const held=execute(allowed,'run',x,'C-1')
test('search by name or code, reject unverified provider',()=>{
 assert(matches(x,'такси'));assert(matches(x,'07.06'))
 assert.throws(()=>execute(seed(),'on',{...x,id:'001'}))
})
test('one hold, one settlement, disable while pending',()=>{
 assert.equal(totals(held).available,9893)
 assert.equal(execute(held,'run',x,'C-1'),held)
 assert.throws(()=>execute(held,'run',x,'C-2'))
 let s=execute(held,'off',x)
 assert.throws(()=>execute(s,'run',x,'C-2'))
 s=execute(s,'settle',x,'C-1')
 assert.equal(s.entries.reduce((n,e)=>n+e.delta,0),-85)
 assert.equal(totals(s).available,9915)
 assert.equal(execute(s,'settle',x,'C-1'),s)
 assert.equal(net(s).hotel,-85)
})
test('unapproved price, insufficient funds, reducing below reserved blocked',()=>{
 assert.throws(()=>execute(allowed,'run',{...x,estimatedKop:90},'C-1'))
 assert.throws(()=>execute({...allowed,budget:100},'run',x,'C-1'))
 assert.throws(()=>step(held,{type:'settings',budget:100,limit:10,mode:2}))
 assert.equal(totals(execute(held,'release',x,'C-1')).available,10000)
})
