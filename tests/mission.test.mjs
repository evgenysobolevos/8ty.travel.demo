import test from 'node:test'
import assert from 'node:assert/strict'
import {initialGrowth,estimate,transitionGrowth} from '../src/space/growth.mjs'
import {respond,calculate,impact,seedPlan} from '../src/space/mission.mjs'
import {priority} from '../src/space/shift.mjs'
const g=initialGrowth()
test('Follow-ups preserve goal and discount without starting an operation',()=>{
 let s=respond({},g,'Хочу увеличить прибыль на 2 млн','test',1)
 for(const q of ['Скидка 20%','Справимся с уборкой?'])s=respond(s,g,q,'next',2)
 const p=s.cases[0].plan
 assert.equal(p.goal,2000000);assert.equal(p.rate,20)
 assert.ok(calculate(g,p).issues.includes('Скидка выше лимита'))
 assert.equal(s.cases.length,1)
 s=respond(s,g,'Запускай кроме робота, скидка 15%','x',3)
 assert.equal(s.cases[0].plan.robot,false)
 assert.equal(s.growth,undefined)
 assert.equal(s.cases[0].versions.length,4)
})
test('Costs and capacity agree with linked campaign',()=>{
 const p={...seedPlan(g),demand:99,extra:60,labour:600,lease:400}
 const a=calculate(g,p)
 assert.equal(a.nights,a.capacity)
 assert.equal(a.net,estimate(g).net-1000)
 assert.equal(estimate(a.model).net,a.net)
 assert.equal(transitionGrowth(a.model,'review').status,'review')
 assert.ok(calculate({...g,version:2},p).issues.length)
})
test('No marginal contribution without baseline and costs',()=>{
 assert.equal(impact({net:9000},{}),null)
 assert.equal(impact({net:9000},{base:'70',cost:'30'}),-1000)
})
test('Snooze expires and cannot suppress guest incidents',()=>{
 const ctx={g,queue:[{status:'unknown'}],s:{},shift:{observed:'X',arrivals:3,arrivalsInBot:0}}
 const list=t=>priority(ctx,t).decisions
 const k=list(1).find(d=>d.id==='welcome').key
 ctx.s.snooze={[k]:{until:100}}
 assert.ok(!list(2).some(d=>d.id==='welcome'))
 assert.equal(list(2)[0].id,'guest')
 assert.ok(list(100).some(d=>d.id==='welcome'))
 ctx.shift.arrivals=4
 assert.ok(list(2).some(d=>d.id==='welcome'))
})
