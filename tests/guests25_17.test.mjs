import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('08 — daily workload, replay, permissions, retry and evening',()=>{
 let b=x.run25(s,people,p)
 assert.ok(Object.keys(b.work25).length>35)
 assert.equal(x.run25(b,people,p),b)
 const job=Object.values(b.work25).find(a=>a.phase==='review')
 b=x.workflow25(b,people,p,'permit25',job.id)
 assert.equal(b.work25[job.id].phase,'done')
 b=x.workflow25(b,people,p,'retry25')
 const retry=Object.values(b.work25).find(a=>a.phase==='retry')
 assert.ok(retry)
 for(let i=0;i<5;i++)b=x.run25(step(b,'next'),people,p)
 for(let i=0;i<3;i++)b=x.workflow25(b,people,p,'evening25')
 assert.equal(b.evening25,3)
 assert.equal(b.work25[retry.id].attempts,2)
 const ids=Object.values(b.work25).map(a=>a.receipt).filter(Boolean)
 assert.equal(ids.length,new Set(ids).size)
 assert.equal(x.run25(s,people,{...p,stop:true}),s)
 for(const mode of [1,2])assert.ok(Object.values(x.run25(s,people,{...p,mode}).work25).every(a=>a.key==='consent'||!a.receipt))
})