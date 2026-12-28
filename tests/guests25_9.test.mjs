import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('04 — stage, next action, source and scoped history for every profile',()=>{
 for(const g of people){const a=x.portrait25(g,s,people,ts)
 assert.ok(a.issue&&a.next&&a.items.every(i=>i.length===3&&i[2]))
 assert.ok(a.items[0][1].includes(g.code))
 if(g.kind==='past')assert.match(a.stage,/завершён/)
 }
 const g=ts.find(t=>t.key==='move').g
 assert.match(x.portrait25(g,s,people,ts).issue,/отоплен/)
})