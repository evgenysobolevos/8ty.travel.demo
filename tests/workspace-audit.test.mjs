import test from 'node:test'
import assert from 'node:assert/strict'
import {find25, initial21, roster21} from '../src/space/guests21.mjs'
import {seed, step, needsReview} from '../src/space/state.mjs'
import {reconcileWelcome} from '../src/space/morning.mjs'

const people = roster21({days:[[21,15,0]],inhouse:10,leaving:4})
const search = query => people.filter(g => find25({g,tasks:[]},query,initial21()))

test('Room numbers are exact, even when a longer booking code contains the same digits',()=>{
  assert.deepEqual(search('101'),search('№ 101'))
  assert.ok(search('101').length)
})
test('Families and stays without children partition the sample',()=>{
  const families=search('с детьми'), other=search('без детей')
  assert.equal(families.length+other.length,people.length)
  assert.ok(other.length && families.length)
  assert.ok(other.every(g=>!g.family))
})
test('Breakfast inclusion is independent from preference',()=>{
  assert.equal(search('D8103 без завтрака').length,0)
  assert.equal(search('D8103 завтрак включён').length,1)
  assert.equal(search('без завтрака').length+search('завтрак включён').length,people.length)
})

const job={ref:'UI-001',group:'Меню',price:100,name:'Завтрак',cost:0,hold:0,id:'T-1',status:'confirmed'}
test('Both paying and finishing are blocked when breakfast was added to the room rate',()=>{
  const s={...seed(),jobs:[job],meal:'Включён'}
  for(const type of ['pay','finish'])assert.throws(()=>step(s,{type,id:job.id}),/сверьте/)
  assert.equal(s.jobs[0].status,'confirmed')
  assert.equal(step({...s,meal:'Не включён'},{type:'pay',id:job.id}).jobs[0].paid,true)
})
test('Travel by car does not void transfers but requires review before accepting',()=>{
  const j={...job,group:'Трансфер',status:'queued'}
  const s={...seed(),jobs:[j],byCar:true}
  assert.equal(needsReview(s,j),true)
  assert.throws(()=>step(s,{type:'accept',id:j.id}),/сверьте/)
  assert.equal(step(s,{type:'cancel',id:j.id}).jobs[0].status,'cancelled')
})
test('Shift greeting expires after price, availability or day changes',()=>{
  const item={ref:'food',priceKop:12500}
  const s={...seed(),frontDesk:{text:'125 ₽',price:125,ref:'food',date:'D1'}}
  assert.equal(reconcileWelcome(s,[item],'D1'),s)
  for(const patch of [{price:150},{hidden:true}]){
    const stale=reconcileWelcome({...s,overrides:{food:patch}},[item],'D1')
    assert.equal(stale.frontDesk,null)
    assert.equal(stale.expiredGreeting,s.frontDesk)
  }
  assert.equal(reconcileWelcome(s,[item],'D2').frontDesk,null)
})
