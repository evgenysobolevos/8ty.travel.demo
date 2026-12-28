import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('08 — evening timeline, approvals and matching timestamps',()=>{
 let b=s;for(let i=0;i<5;i++)b=step(b,'next')
 for(let i=1;i<=3;i++){b=x.workflow25(b,people,p,'evening25');assert.equal(b.events[0].at,i+5)}
 assert.equal(b.work25['12-silence'].phase,'review')
 assert.equal(b.work25['13-night'].phase,'done')
})