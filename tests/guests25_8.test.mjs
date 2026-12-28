import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('03 — active assigned work independent of label, winter segment retains conditions',()=>{
 let b=s;for(let i=0;i<5;i++)b=step(b,'next')
 const rows=people.map(g=>x.index25(g,b,x.tasks21(b,people,p)))
 for(const id of [9,12])assert.ok(rows[id].managed)
 for(const r of rows)assert.equal(x.find25(r,'постоянные зимой без января',b),r.g.visits>1&&r.g.winter&&!r.g.jan)
})