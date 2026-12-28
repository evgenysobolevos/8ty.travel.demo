import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('08 — simulated withdrawal and removal synchronized across offers, invitations, ledger',()=>{
 const g=people[7]
 const trigger=b=>x.run25(step(b,'input25',{id:7,key:'consent'}),people,p)
 const a=trigger(s),b=trigger(a)
 assert.equal(a.work25['7-consent'].phase,'done')
 assert.equal(x.compare22(g,a,p,ts).length,0)
 assert.equal(x.invitation22(g,a,ts),'skip')
 assert.ok(x.compare22(g,b,p,ts).length)
 assert.equal(b.work25['7-consent'].phase,'removed')
})