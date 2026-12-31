import test from 'node:test'
import assert from 'node:assert/strict'
import {start27,move27,calculate,horizon27,step,assess,batch} from '../src/space/revenue27.mjs'
const go=(t,type,fields={})=>move27(t,{v:t.v,type,...fields})
const edit=(patch,t=start27())=>go(t,'edit',{patch})
const plan=p=>calculate(edit(p))
test('week, resources and loss',()=>{
 const r=plan({})
 assert.equal(r.best.gain,39345)
 assert.equal(r.best.mid.portions,24)
 assert.equal(r.best.mid.packs,3)
 const costly=plan({cost:20000})
 assert.equal(costly.hold,true)
 assert.equal(costly.list.find(a=>!a.fee&&a.limit===5&&a.rate===90).gain,-53655)
})
test('unverified constraints fail closed',()=>{
 for(const patch of [{cap:undefined},{budget:null},{cost:null},{level:0},{noDemand:true},{verified:false},{maxUp:undefined},{paused:true}]){
 const t=edit(patch)
 assert.ok(calculate(t).hold)
 assert.throws(()=>go(t,'approve'))
 }
})
test('elasticity and market response',()=>{
 for(const [pace,late,rate] of [[-2,0,85],[0,6,100],[2,6,115],[0,1,90]])
 assert.equal(plan({pace,late}).best.rate,rate)
 assert.ok(plan({pace:2,late:6,maxUp:0}).best.rate<=100)
})
test('revocation and version checks',()=>{
 const a=go(start27(),'approve')
 assert.throws(()=>go(edit({level:1},a),'send'))
 assert.throws(()=>go(edit({budget:5000},a),'send'))
 assert.throws(()=>go(a,'send',{v:1}))
 assert.throws(()=>step({...a.task,level:3},{type:'send',revision:a.task.revision,key:'new'}))
})
test('one snapshot, one charge and new simulation',()=>{
 const active=go(go(start27(),'approve'),'send')
 const c=go(active,'close',{index:2})
 assert.equal(c.task.locked,0)
 assert.equal(c.results[0].margin,calculate(c).best.cases[2].margin)
 assert.equal(c.results[0].spent,c.used)
 assert.throws(()=>go(c,'close',{index:2}))
 const next=go(c,'next')
 assert.equal(next.config.late,2)
 assert.equal(next.run,2)
 assert.throws(()=>edit({budget:0},next))
})
test('L3 outage releases reserve',()=>{
 const active=go(edit({level:3}),'approve')
 assert.equal(active.phase,'active')
 const changed=edit({rooms:{...active.config.rooms,106:'HBBFFXF'}},active)
 assert.equal(calculate(changed).stock.slots.length,6)
 assert.equal(changed.task,null)
 assert.equal(changed.used,0)
})
test('scenario horizons respect capacity',()=>{
 const t=start27()
 for(const n of [7,30,90]){
 const rows=horizon27(t,calculate(t),n)
 assert.equal(rows.length,n)
 assert.ok(rows.every(r=>r.values.every(v=>v<=r.cap)))
 }
})
test('refunds change a simulated experiment',()=>{
 for(const [kind,result] of Object.entries({open:'wait',win:'extend',mixed:'wait',loss:'stop'}))
 assert.equal(assess(batch(kind)).decision,result)
})