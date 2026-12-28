import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('13 all extra tasks, free choices and weather',()=>{
 assert.equal(new Set(x.extensions25.map(a=>a[0])).size,30)
 for(const [kind] of x.extensions25){
 const g=people[7],a=x.transact23(s,people,p,{type:'start23',kind,id:g.id,version:s.version,max:7000,priority:'budget'})
 assert.notEqual(a,s,kind)
 const r=a.cases23.at(-1),options=x.options23(g,a,p,r)
 assert.equal(options.length,2);assert.equal(r.chosen.price,Math.min(...options.map(o=>o.price)))
 assert.equal(x.options23(g,a,p,{...r,max:0}).filter(o=>!o.reason).length,Number(!r.chosen.price))
 }
 assert.ok(x.catalog23(people[7],{...s,snow:true},p,'horse').every(o=>!o.available))
})