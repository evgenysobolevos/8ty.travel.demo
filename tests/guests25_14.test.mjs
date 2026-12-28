import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('06 — cheaper cafe kept as comparison when hotel preferred',()=>{
 const meal=x.compare22(people[7],s,p,ts).find(a=>a.name.includes('Завтрак'))
 assert.deepEqual(meal.candidates.map(c=>c.price),[1600,1460])
 assert.equal(meal.win.external,false)
})