import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('11 same-day desk funnel, exclusion and attribution',()=>{
 const f=a=>x.funnel25(a,people,x.tasks21(a,people,p))
 assert.equal(f(s).total,23);assert.equal(f(s).base,1);assert.equal(f(s).rate,null)
 const id=people.find(g=>g.kind==='arrival'&&x.invitation22(g,s,ts)==='ready').id
 const a=step(s,'showPlan',{id}),b=step(a,'join',{id})
 assert.equal(f(a).wait,1);assert.equal(f(b).rate,100);assert.equal(f(step(b,'join',{id})).joined,1)
 assert.equal(f(step({...a,off:{[id]:true}},'join',{id})).joined,0)
 const job={gid:id,chosen:{hotel:true,price:1600,cost:650},status:'paid'}
 assert.equal(f({...b,cases23:[job]}).margin,0)
 assert.equal(f({...b,cases23:[{...job,afterJoin25:true}]}).margin,950)
})