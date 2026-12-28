import test from 'node:test'
import assert from 'node:assert/strict'
import {estimate,initialGrowth,weekDays,stock} from '../src/space/growth.mjs'
import {pricing,shiftLoad,life,channelsFor,reconcile,resolveAction,roster} from '../src/space/decisions.mjs'
import {initialReach,simulate,cell,scenario} from '../src/space/control.mjs'
const g=initialGrowth(),c=initialReach()
test('elasticity, cap, cancellation, and baseline alter recommendation',()=>{
 const {options,best}=pricing(g)
 assert.deepEqual(options.map(x=>x.nights),[0,3,7,12,12])
 assert.equal(best.rate,15)
 assert.equal(best.adjusted,65350)
 for(const patch of [{limit:0},{connected:false},{organicPct:100},{cancellations:100},{demand:1},{cap:0}]){
  assert.equal(pricing({...g,...patch}).best.rate,0)
 }
 assert.ok(pricing({...g,cap:10}).best.rate<=10)
})
test('inventory integrity, room rates, capacity and resource costs for all weeks',()=>{
 for(const first of [11,18,25]){
  const days=weekDays(first)
  for(const units of [undefined,['101'],['103','106']]){
   const model={...g,days,units}
   const a=estimate(model),r=roster(model)
   assert.equal(r.reduce((n,x)=>n+x.free,0),a.free)
   assert.equal(a.fund+a.repair,7*(units?.length||6))
   for(const v of pricing(model).options){
    assert.ok(v.forecast<=a.fund-a.held)
    assert.equal(v.net,v.nights*(v.price-4500)-v.loss-v.spend-v.resources)
   }
   for(let i=0;i<5;i++)assert.equal(scenario(model,i).result.gap,0)
  }
 }
 assert.notEqual(cell('101',11).rate,cell('104',13).rate)
 assert.equal(estimate({...g,units:['101']}).nominal,36000)
})
test('shift carries backlog and flexible staffing redistributes time without extra service claims',()=>{
 for(let peak=0;peak<90;peak++){
  const load=shiftLoad(peak,{staff:480,mins:20})
  assert.equal(load.hours.reduce((s,x)=>s+x.arrivals,0),peak)
  assert.equal(load.hours.reduce((s,x)=>s+x.minutes,0),480)
  assert.equal(shiftLoad(peak,{staff:peak*20,mins:20,flex:true}).maxQueue,0)
 }
})
test('channel and retention models distinguish users, time, and money',()=>{
 const m=simulate(125,c),l=life(125,c)
 assert.equal(channelsFor(125,c).length,8)
 assert.equal(m.saved,0)
 assert.equal(l.minutes,m.value*8)
 assert.ok(l.first<=m.value&&l.first<=m.fresh)
 assert.equal(life(0,c).ltv,null)
 assert.equal(life(0,c).unit,null)
 assert.equal(m.hotel,23500)
})
test('reconciliation uses measured increment and returns, excludes monetized minutes',()=>{
 const m={...simulate(125,c),terms:c}
 const v={own:4,refunds:1,partner:4,minutes:120}
 assert.equal(reconcile(m,v).amount,14400)
 assert.equal(reconcile(m,{...v,refunds:5}),null)
 assert.equal(reconcile(m,{...v,own:200}),null)
 assert.equal(reconcile(m,{...v,minutes:-5}),null)
})
test('no automated task bypasses role, inventory, consent review or missing dates',()=>{
 const ctx={g,reach:c,o:{},m:simulate(120,c),p:{max:{},missing:1}}
 assert.ok(resolveAction(ctx,'invite',3).length)
 assert.ok(resolveAction(ctx,'campaign',3).length)
 assert.ok(resolveAction({...ctx,g:{...g,role:'staff'}},'robot',3).length)
 assert.equal(resolveAction({...ctx,g:{...g,extra:15}},'campaign',2).length,0)
})

import {evaluateStay} from '../src/space/decisions.mjs'
test('stay result requires closure, independently verifies capacity and counts spend once',()=>{
 const closed={...g,status:'closed'}
 const actual={sold:18,baseline:6,returned:0,expense:0}
 assert.equal(evaluateStay(g,actual),null)
 assert.equal(evaluateStay(closed,actual).delta,0)
 assert.equal(evaluateStay(closed,{...actual,returned:1,expense:600}).delta,-8850)
 assert.equal(evaluateStay(closed,{...actual,sold:19}),null)
})
