import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('06 — same meal for 12 declared contexts; feedback, time, price, hidden provider',()=>{
 const group=people.slice(0,12).map(g=>({...g,marketing:true,visits:1}))
 const choose=(g,s={},a=p)=>x.meal25(g,{...x.initial21(),...s},a,[])
 const list=group.map(g=>choose(g))
 assert.equal(new Set(list.map(a=>a.purpose)).size,12)
 assert.ok(new Set(list.map(a=>a.decision)).size>=7)
 assert.equal(list[2].decision,'Без доплаты')
 assert.equal(choose(group[1],{}, {...p,food:{hidden:true}}).provider,null)
 assert.equal(choose(group[7],{preference24:{7:'budget'}}).provider,'cafe')
 assert.equal(choose(group[7],{cases23:[{gid:7,kind:'meal',status:'closed'}]}).provider,null)
 assert.notEqual(choose(group[4],{tick:3}).decision,list[4].decision)
})