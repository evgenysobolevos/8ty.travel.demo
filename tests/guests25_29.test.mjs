import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('14 exceptions are distinct from final outcomes',()=>{
 const a=x.insights25({cases23:[{kind:'ride',status:'paid',failed:['car']},{kind:'ride',status:'closed'},{kind:'meal',status:'empty'}]})
 assert.equal(a[0].kind,'meal');assert.equal(a[0].shortage,1)
 assert.equal(a[1].rerouted,1);assert.equal(a[1].fulfilled,1);assert.equal(a[1].lost,1)
 assert.ok(a.every(b=>b.total===b.fulfilled+b.pending+b.lost));assert.deepEqual(x.insights25({}),[])
})