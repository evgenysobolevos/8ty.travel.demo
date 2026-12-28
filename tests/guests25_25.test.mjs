import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('12 reconciles every shift step including rejected and external offers',()=>{
 let a=s
 for(let i=0;i<6;i++){
 const t=x.tasks21(a,people,p),v=x.value23(a),e=x.economics22(a,t),l=x.ledger25(a,t,p)
 assert.deepEqual([l.paid,l.margin,l.pending,l.partner,l.net],[v.direct+e.paid,v.margin+e.margin,v.pending+e.pending,v.partner+e.partner,v.commission-v.spend])
 assert.equal(a.tick,i);a=step(a,'next')
 }
 const j={number:1,chosen:{hotel:false,price:101},status:'paid',trail:[{actor:'Connect'}]}
 const l=x.ledger25({cases23:[j,{...j,status:'closed'}],ceiling:500},[],p)
 assert.deepEqual([l.available,l.limit,l.net,l.paid,l.partner],[392,500,0,0,101])
})