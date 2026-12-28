import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('07 — 25 independent inputs, mutation and reversal',()=>{
 for(const [key] of x.signals25){
 const g=['again','bad','lost'].includes(key)?people.find(g=>g.kind==='past'&&g.marketing):people[7]
 const before=x.detect25(g,s,ts),b=step(s,'input25',{id:g.id,key})
 assert.ok(x.detect25(g,b,ts).some(r=>r.key===key&&r.sim),key)
 assert.deepEqual(x.detect25(g,step(b,'input25',{id:g.id,key}),ts),before)
 }
 assert.equal(x.signals25.length,25)
 const test=keys=>keys.reduce((b,key)=>step(b,'input25',{id:7,key}),s)
 const rows=keys=>x.detect25(people[7],test(keys),ts)
 assert.deepEqual(rows(['consent','meal']),rows(['meal','consent']))
 assert.equal(rows(['consent','meal']).find(r=>r.key==='meal').blocked,true)
})