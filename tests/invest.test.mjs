import test from 'node:test'
import assert from 'node:assert/strict'
import {investment,terminalSaving} from '../src/space/invest.mjs'
const base={price:1200000,advance:20,months:36,rate:0,lease:35000,saving:21000}
test('zero rate, lease buyout and deposit included exactly once',()=>{
 const credit=investment({...base,mode:'Кредит'})
 assert.equal(credit.total,1200000)
 const lease=investment({...base,mode:'Лизинг'})
 assert.equal(lease.total,1512000)
 assert.equal(lease.net,-756000)
 assert.equal(investment({...base,mode:'Покупка'}).payment,0)
})
test('terminal saving uses turnover and includes setup',()=>{
 assert.equal(terminalSaving(2000000,2,1.7,1500),4500)
 assert.equal(terminalSaving(0,2,1.7,1500),-1500)
})
