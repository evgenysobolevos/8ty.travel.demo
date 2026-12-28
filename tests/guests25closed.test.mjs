import {initial21,brief25,roster21} from '../src/space/guests21.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
test('01 — closed transfer never requires reconciliation',()=>{
 const s={...initial21(),cases23:[{gid:0,kind:'ride',origin24:true,status:'closed',late24:true,trail:[]}]}
 const b=brief25(s,roster21({days:[[1,0,1]],inhouse:0}),{rights:{},mode:3})
 assert.doesNotMatch(b.risk,/сверка|Риск опоздания/)
})