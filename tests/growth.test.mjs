import {test} from 'node:test'
import assert from 'node:assert/strict'
import {stock,dates,estimate,initialGrowth,transitionGrowth as step,blocks} from '../src/space/growth.mjs'
const g=initialGrowth()
test('stock reconciles across every nonempty selection',()=>{
 for(let i=1;i<128;i++){
 const days=dates.filter((d,j)=>i&(1<<j)),p=estimate({...g,days})
 assert.equal(p.fund+p.repair,days.length*6)
 assert.equal(p.free+p.sold+p.held,p.fund)
 assert.ok(p.forecast<=p.fund-p.held)
 }
 assert.deepEqual(stock(dates),{fund:40,sold:20,free:18,held:2,repair:2})
})
test('offer and resources',()=>{
 assert.equal(estimate(g,0).net,0)
 assert.equal(estimate(g).net,65500)
 assert.equal(estimate(g,20).net,52000)
 assert.equal(estimate({...g,demand:4}).net,-500)
 assert.equal(estimate(g).packs,3)
 assert.equal(estimate(g).gap,15)
 assert.equal(estimate({...g,robot:false}).gap,60)
})
test('no campaign without readiness, approval, capacity or funds',()=>{
 const ready={...g,extra:15}
 for(const s of [g,{...ready,connected:false},{...ready,cap:10},{...ready,limit:0},{...ready,demand:4},{...ready,rate:0}]){
 assert.ok(blocks(s).length);assert.equal(step(s,'review'),s)}
 const review=step(ready,'review')
 assert.equal(step({...review,role:'staff'},'approve').status,'review')
 const a=step(review,'approve')
 assert.equal(step(a,'launch',review.version),a)
 assert.equal(step(step(a,'edit'),'launch').status,'draft')
 const u=step(a,'timeout')
 assert.equal(step(u,'launch'),u)
 const live=step(u,'check')
 assert.equal(live.status,'live')
 assert.equal(step(live,'check'),live)
 const closed=step(live,'stop')
 assert.equal(closed.events.length,5)
 assert.equal(step(closed,'reset').number,2)
})
import {previewMenu} from '../src/space/menu.mjs'
test('menu preview ignores unchanged prices and rejects ambiguous or duplicated rows',()=>{
 const rows=[{ref:'SIM1',name:'Каша',group:'Меню',price:300}]
 assert.deepEqual(previewMenu('Код;Цена\nSIM1;300',rows),[])
 assert.equal(previewMenu('каша;330',rows)[0].price,330)
 for(const line of ['SIM1;400\nКаша;320','SIM1;-100','SIM1;1.5','X;200','SIM1;=1'])assert.throws(()=>previewMenu(line,rows))
 assert.throws(()=>previewMenu('каша;200',[...rows,...rows]))
})
