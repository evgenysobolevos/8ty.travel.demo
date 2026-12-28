import test from 'node:test'
import assert from 'node:assert/strict'
import {roster21,initial21,change21,shift24,brief25} from '../src/space/guests21.mjs'
const people=roster21({days:[[23,18,1]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=initial21(),type='init')=>shift24(change21(s,people,p,{type,version:s.version}),people,p)
const brief=s=>brief25(s,people,p)
test('01 — five answers, open decisions and no premature margin',()=>{
 let s=step(),b=brief(s)
 assert.deepEqual([b.margin,b.planned,b.mins,b.queue.length,b.queue[0].key],[0,3200,12,4,'move'])
 assert.match(b.summary,/завтрак/i);assert.match(b.risk,/фиксир/)
 for(let i=1;i<=5;i++){s=step(s,'next');b=brief(s);assert.equal(b.margin,i<2?0:i<5?950:2550)}
 assert.doesNotMatch(b.risk,/успела|посадк/)
 assert.equal(brief(step(step(),'weather')).queue[0].key,'ride')
})
test('01 — late quote, review and booked need reconciliation, terminal states do not',()=>{
 const s=step()
 for(const status of ['quote','review','booked','paid','closed']){
  const r={...s.cases23[0],late24:true,status}
  assert.equal(brief({...s,cases23:[r]}).queue.filter(a=>a.number===r.number).length,Number(!['paid','closed'].includes(status)))
 }
})
test('01 — no PMS rows or rights do not create work',()=>{
 const b=brief25(initial21(),[],{...p,owner:false})
 assert.deepEqual([b.queue.length,b.mins,b.margin,b.planned],[0,0,0,0])
})
