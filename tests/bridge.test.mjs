import test from 'node:test'
import assert from 'node:assert/strict'
import {catalogRequest,catalogOrders} from '../src/space/catalogBridge.mjs'
import {step,seed} from '../src/space/state.mjs'
const x={ref:'ride',name:'Трансфер',price:6000,group:'Трансфер'}
test('manager scope bounds catalog autonomy',()=>{
  const s=seed()
  assert.equal(catalogRequest(s,x,3,true,false).jobs[0].level,2)
  s.mode=3
  assert.equal(catalogRequest(s,x,3,true,false).jobs[0].level,3)
  assert.equal(catalogRequest(s,x,3,false,false).jobs[0].level,2)
  assert.throws(()=>catalogRequest(s,x,3,true,true))
})
test('new price requires guest consent, existing quote frozen on acceptance',()=>{
  let s=catalogRequest(seed(),x,2,true,false)
  const id=s.jobs[0].id,ctx={items:[{...x,price:6200}]}
  assert.throws(()=>step(s,{type:'accept',id},ctx))
  assert.throws(()=>step(s,{type:'requote',id,price:6200},ctx))
  s=step(s,{type:'requote',id,price:6200,consent:true},ctx)
  s=step(s,{type:'accept',id},ctx)
  assert.equal(catalogOrders(s)[0].price,6200)
  assert.throws(()=>catalogRequest(s,x,2,true,false))
})
