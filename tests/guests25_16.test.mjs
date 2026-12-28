import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('07 — order independent combinations and exclusions including past reviews',()=>{
 const keys=x.signals25.map(a=>a[0])
 for(const g of [people[7],people.find(a=>a.kind==='past'&&a.marketing)]){
  const run=arr=>x.detect25(g,{...s,inputs25:{[g.id]:Object.fromEntries(arr.map(k=>[k,x.signals25.find(v=>v[0]===k)[3]]))}},ts)
  for(const a of keys)for(const b of keys)assert.deepEqual(run([a,b]),run([b,a]))
  if(g.kind==='past')assert.ok(run(['bad','again']).find(r=>r.key==='again').blocked)
 }
})