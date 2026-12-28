import test from 'node:test'
import assert from 'node:assert/strict'
import {brief,inviteCheck,sample,snapshotTotals} from '../src/space/today.mjs'
import {initialGrowth} from '../src/space/growth.mjs'

const g={...initialGrowth(),connected:true,status:'draft'}
const shift={arrivals:8,arrivalsInBot:1,next7:{bookings:12,inBot:1,candidatesBeforeChecks:11}}
const keys=(props={})=>brief({queue:[],shift,g,...props}).map(x=>x.key)
test('meeting guests comes before a simulated growth opportunity',()=>assert.deepEqual(keys(),['welcome','week','growth']))
test('uncertain orders precede new requests and fulfilment',()=>{
 assert.deepEqual(keys({queue:[{status:'queued'},{status:'unknown'}],unconfirmed:[{}]}),['unknown','request','fulfil'])
})
test('reception excludes marketing and saved draft',()=>assert.deepEqual(keys({prepared:true,reception:true}),['week']))
test('no actionable signal when everyone is connected and campaign closed',()=>assert.deepEqual(keys({shift:{arrivals:2,arrivalsInBot:2},g:{...g,status:'closed'}}),[]))
test('check access before offering promotion',()=>assert.deepEqual(keys({g:{...g,connected:false}}),['pms','welcome','week']))
test('never relaunch a campaign with an unknown outcome',()=>assert.deepEqual(keys({g:{...g,status:'unknown'}}),['channel','welcome','week']))
test('exclude cancellations, duplicate sends and missing consent',()=>assert.deepEqual(inviteCheck(sample).map(r=>r.reason),['Прошла проверку','Отмена','Уже в 8ty','Нет согласия','Нет канала','Повтор']))
test('aggregate payments separately even if one exceeds total',()=>assert.deepEqual(snapshotTotals([{totalRub:9,paidRub:11,bookings:1},{totalRub:20,paidRub:0,bookings:2}]),{total:29,paid:11,count:3}))
