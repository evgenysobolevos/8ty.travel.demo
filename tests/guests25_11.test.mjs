import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('05 — five histories and guest correction change next action without rewriting history',()=>{
 const rows=people.filter(g=>g.visits>1)
 assert.equal(new Set(rows.map(g=>x.record25(g,s).history[0].detail)).size,5)
 const g=people[4],b=x.transact23(s,people,p,{id:g.id,type:'correct25',version:s.version})
 assert.notEqual(x.portrait25(g,b,people,ts).issue,x.portrait25(g,s,people,ts).issue)
 assert.deepEqual(x.record25(g,b).history,x.record25(g,s).history)
})