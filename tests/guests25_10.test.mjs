import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('04 — late job overrides simultaneous unrelated task in both summary lines',()=>{
 const r={...s.cases23[0],late24:true},g=people[r.gid]
 const a=x.portrait25(g,{...s,cases23:[r]},people,[{...ts[0],g}])
 assert.match(a.issue,/сверка/);assert.match(a.next,/поставщика/)
})