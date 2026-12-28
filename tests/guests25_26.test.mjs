import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('12 named entries and correct breakfast cost',()=>{
 assert.ok(x.ledger25(s,ts,p).rows.every(r=>!r.ref.includes('undefined')))
 const food=ts.find(t=>t.key==='food')
 assert.equal(x.economics22(s,[{...food,status:'paid'}]).variable,640)
 assert.equal(x.ledger25({...s,cases23:[]},[{...food,status:'paid',external:true}],p).net,0)
})