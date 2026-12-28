import test from 'node:test'
import assert from 'node:assert/strict'
import {start,plus,period,demoRows,simulate,initialReach,channels,processBatch,scenario,cell} from '../src/space/control.mjs'
import {stock,initialGrowth,dates} from '../src/space/growth.mjs'
const p=period(demoRows(),start,plus(start,6))
const c=initialReach()
const action=(o,event,r=p)=>processBatch(o,r,event,'2026-12-28T08:00:00Z')
test('missing days are not interpolated and block approval',()=>{
 const r=period(demoRows(),start,plus(start,7))
 assert.equal(r.missing,1)
 assert.equal(r.count,41)
 assert.equal(r.candidates,40)
 assert.equal(r.max.count,9)
 assert.equal(action({},'review',r).batch,undefined)
 assert.throws(()=>period([],plus(start,3),start))
})
test('channel costs and payouts reconcile across parties',()=>{
 for(const channel of channels.keys())for(const count of [0,1,7,125,1098]){
  const m=simulate(count,{...c,channel})
  assert.equal(m.hotel+m.platform,m.margin+m.saved+m.commission-m.cost)
  assert.equal(m.cost,m.sent*channels[channel][2]+m.activated*c.ai)
  assert.ok(m.stages.every((v,i,a)=>v>=0&&(!i||v<=a[i-1])))
  assert.ok(m.attributed<=m.partner&&m.attributed<=m.fresh)
  if(!m.fresh)assert.equal(m.cac,null)
 }
 assert.equal(simulate(100,{...c,fresh:0}).reward,0)
})
test('read only and budget constraints cannot issue a campaign',()=>{
 for(const reach of [{...c,level:1},{...c,limit:0},{...c,reward:c.rate+1}]){
  const o={reach}
  assert.equal(action(o,'review'),o)
 }
})
test('approval binds to exact terms and cohort',()=>{
 const draft=action({},'review')
 assert.equal(action(draft,'run'),draft)
 assert.equal(action(draft,'cancel').batch,null)
 const signed=action(draft,'approve')
 assert.equal(action({...signed,reach:{...c,fee:c.fee+1}},'run').ledger,undefined)
 assert.equal(action(signed,'run',period(demoRows(),start,start)),signed)
 const done=action(signed,'run')
 assert.equal(done.ledger.length,1)
 assert.equal(action(done,'run'),done)
})
test('auto is simulation only and intersecting windows cannot duplicate results',()=>{
 const o={reach:{...c,level:3}}
 const done=action(action(o,'review'),'auto')
 const subset=period(demoRows(),start,start)
 const retry=action(done,'review',subset)
 assert.equal(action(retry,'auto',subset).ledger.length,1)
 assert.equal(done.ledger[0].level,3)
})
test('inventory respects maintenance and room selection',()=>{
 assert.equal(stock(dates,['105']).repair,2)
 assert.equal(stock([11],['105']).fund,0)
 assert.equal(cell('101',11).key,cell('101',14).key)
 assert.equal(stock(dates,['101']).free,3)
})
test('resources support fallback and incremental labour costs',()=>{
 const g=initialGrowth()
 for(let i=0;i<5;i++)assert.equal(scenario(g,i).result.gap,0)
 assert.equal(scenario(g,4).result.net,0)
 assert.ok(scenario(g,0).result.net>scenario(g,1).result.net)
})
