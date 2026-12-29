import test from 'node:test'
import assert from 'node:assert/strict'
import {initialGrowth,transitionGrowth} from '../src/space/growth.mjs'
import {advise26,summary26,prepare26,trend26} from '../src/space/commercial26.mjs'
const g=initialGrowth()
test('missing data remains unknown',()=>assert.equal(summary26([]),null))
test('weighted average and PMS adjustments',()=>{
 const s=summary26([{bookings:3,totalRub:900,paidRub:930},{bookings:1,totalRub:100,paidRub:90}])
 assert.equal(s.avg,250);assert.equal(s.diff,-20)
})
test('no trend on data gaps',()=>assert.equal(trend26([{week:'2026-W48',totalRub:500},{week:'2026-W49',totalRub:10}],1,'totalRub'),null))
test('baseline includes opportunity cost and cleaning',()=>{
 const a=advise26(g)
 assert.deepEqual([a.pick.rate,a.pick.p.net,a.pick.gap,a.pick.p.threshold],[15,65500,15,5])
 assert.equal(a.options[4].p.net,52000)
 assert.equal(advise26({...g,cap:10}).pick.p.net,34000)
 assert.equal(advise26({...g,labour:1200}).pick.p.net,65200)
})
for(const x of [{connected:false},{limit:0},{demand:0},{staff:0},{cap:0},{quota:0}])
 test(JSON.stringify(x),()=>assert.equal(advise26({...g,...x}).pick.rate,0))
test('review does not launch and blocks duplicates',()=>{
 const n=prepare26(g,g,1)
 assert.equal(n.status,'review');assert.equal(n.extra,15)
 assert.equal(prepare26(n,g,1),n)
 assert.equal(prepare26({...g,role:'staff'},g,1).status,'draft')
 assert.equal(prepare26(g,{...g,cap:20},1).cap,15)
 assert.equal(transitionGrowth(n,'launch').status,'review')
})

import {results26} from '../src/space/commercial26.mjs'
test('no effect until reconciled, no double count',()=>{
 assert.equal(results26(g).earned,null)
 const e={id:1,status:'closed',net:4000,stay:{net:3100}}
 assert.equal(results26({events:[e,e,{...e,id:2,stay:{net:-700}}]}).earned,2400)
})
