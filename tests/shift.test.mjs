import test from 'node:test'
import assert from 'node:assert/strict'
import {priority,transition,policy,late,stage} from '../src/space/shift.mjs'
import {initialGrowth} from '../src/space/growth.mjs'
import {resolve} from '../src/space/cowork.mjs'
const context=()=>({s:{limit:300},queue:[],g:initialGrowth(),shift:{observed:'D',arrivals:3,arrivalsInBot:1},stats:{arrival:[{totalRub:10},{totalRub:20},{fromDate:'D',paidRub:80,totalRub:100}]},reports:{quotes:[{id:'a',label:'Апгрейд номера',amount:20}]}})
test('Guest incidents and overdue tasks take precedence over reconciliation',()=>{
 const ctx=context()
 ctx.s.cases=[{id:'a',task:{deadline:5}}]
 ctx.queue=[{status:'unknown'}]
 const v=priority(ctx,5)
 assert.deepEqual(v.decisions.slice(0,3).map(x=>x.id),['guest','case','payments'])
 assert.equal(v.lateCount,1)
 assert.equal(v.p.net,0)
 assert.equal(v.r.gap,20)
 ctx.s.review={key:v.r.key}
 assert.ok(!priority(ctx,6).decisions.some(x=>x.id==='payments'))
})
test('Missing reports do not produce fake sales or a payment claim',()=>{
 const ctx=context()
 delete ctx.stats;delete ctx.reports
 assert.ok(!priority(ctx,5).decisions.some(x=>['sales','payments'].includes(x.id)))
})
test('Reception brief uses the shared shift record',()=>{
 const ctx=context()
 const welcome=c=>priority(c,0).decisions.find(x=>x.id==='welcome')
 assert.equal(resolve(welcome(ctx).question,ctx)[3],'welcome')
 ctx.s.frontDesk={date:'D'}
 assert.equal(welcome(ctx),undefined)
})
test('Approval requires a submitted result. Rework requires feedback',()=>{
 const init={deadline:10}
 assert.equal(transition(init,'accept','',8),init)
 const active=transition(init,'start','',8)
 assert.equal(transition(active,'submit',' ',9),active)
 const review=transition(active,'submit','OK',10)
 assert.equal(transition(review,'return','',11),review)
 assert.ok(late(review,10))
 const again=transition(review,'return','fix',12)
 assert.equal(stage(again),1)
 const done=transition(transition(again,'submit','fixed',13),'accept','',14)
 assert.equal(stage(done),3)
 assert.ok(!late(done,20))
 assert.equal(stage(transition(done,'reopen','',21)),0)
 assert.equal(done.history.length,5)
})
test('Scenario spend is separate from local computation',()=>{
 const ctx=context()
 assert.equal(policy('sales',ctx).spend,0)
 assert.equal(policy('growth',ctx,0).spend,0)
 assert.ok(policy('growth',ctx,15).spend>0)
 assert.equal(policy('growth',ctx,15).limit,300)
})
