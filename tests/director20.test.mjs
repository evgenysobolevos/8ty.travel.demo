import test from 'node:test'
import assert from 'node:assert/strict'
import {plus} from '../src/space/control.mjs'
import {periods20,plan20,advance20,fresh20,prior20} from '../src/space/director20.mjs'
import {local20} from '../src/space/talk20.mjs'
const observed='2026-03-16'
const periods=periods20({arrival:[37,27,17].map((bookings,i)=>({fromDate:plus(observed,14+i*7),bookings,totalRub:36000*bookings}))},
 {observed,cohorts:Array.from({length:35},(_,i)=>({date:plus(observed,i),count:2+i%8})).filter((_,i)=>i!==19)})
const plan=s=>plan20(s,periods)
const act=(s,type,value,auto=false)=>advance20(s,periods,{type,seq:s.seq,value,auto})
const setup=c=>({...fresh20(),config:{...fresh20().config,...c}})
test('missing dates never offered for automatic maintenance',()=>{
 assert.equal(periods.length,3)
 assert.equal(plan(fresh20()).base.eligible[5],false)
 assert.notEqual(plan(fresh20()).chosen.ops.day,5)
 assert.ok(plan20(fresh20(),[{...periods[0],weights:Array(7).fill(null)}]).blocked)
})
test('no campaign without approval, stale approval or double spend',()=>{
 const s=fresh20()
 assert.equal(act(s,'approve',null,true),s)
 const a=act(s,'approve')
 assert.equal(advance20(a,periods,{type:'respond',seq:0}),a)
 assert.equal(act(a,'approve'),a)
 assert.equal(plan(a).reserve,plan(s).chosen.risk)
 const b=act(a,'hold')
 assert.equal(act(b,'respond',9,true),b)
 assert.equal(plan(act(b,'withdraw')).reserve,0)
})
test('separate manager permissions',()=>{
 const a=act(setup({buyAuto:false,serviceAuto:false}),'approve')
 const b=act(a,'respond',7,true)
 assert.equal(act(b,'purchase',null,true),b)
 const c=act(b,'purchase')
 assert.equal(act(c,'service',null,true),c)
 assert.equal(act(c,'service').stage,4)
})
test('learn only from settled outcomes and keep original plan immutable',()=>{
 const a=act(fresh20(),'approve'),b=act(a,'respond',8)
 assert.ok(plan(b).current.ops.packs<plan(a).chosen.ops.packs)
 const done=act(act(b,'purchase'),'service'),p=plan(done)
 assert.equal(p.chosen.net,plan(a).chosen.net)
 assert.equal(p.spent,-done.events.reduce((n,e)=>n+e.amount,0))
 assert.equal(p.reserve,0)
 assert.equal(act(done,'service'),done)
 const next=act(done,'next')
 assert.equal(next.config.stock,done.config.stock+p.current.ops.packs*10-p.current.ops.portions)
 assert.ok(plan(next).chosen.posterior.rate<p.chosen.posterior.rate)
 assert.equal(prior20(done.history,'direct',10).seen,0)
})
test('budget, room and margin invariants over 120 plans',()=>{
 for(const limit of [0,20000,60000,300000])for(const stock of [0,90,600])for(const robot of [true,false])for(const discount of [0,5,10,15,20]){
  const s=setup({limit,stock,robot,discount}),a=act(s,'approve')
  if(plan(s).blocked){assert.equal(s,a);continue}
  for(const outcome of [0,plan(a).chosen.impressions]){
   const b=act(a,'respond',outcome),r=plan(b).current
   assert.ok(r.ops.daily.every(d=>d<=72))
   assert.ok(r.cap<=limit&&r.cap<=plan(a).chosen.risk)
   assert.equal(r.net,r.sales-r.variable-r.ads-r.stockDelta-r.labor-r.displacement)
  }
 }
})
test('multiple constraints in a draft and follow-up do not authorize actions',()=>{
 const s=fresh20()
 const first=local20('Робот недоступен, скидка до 10%, бюджет 35 тысяч',s,periods)
 assert.deepEqual(first.proposal,{...s.config,robot:false,discount:10,limit:35000})
 s.chat.push(first)
 assert.deepEqual(local20('Почему?',s,periods).proposal,first.proposal)
 assert.equal(s.stage,0)
 assert.equal(s.config.robot,true)
})
test('three settlements and no fourth week',()=>{
 let s=fresh20()
 for(let i=0;i<3;i++){
  for(const type of ['approve','respond','purchase','service','next'])s=act(s,type)
  assert.equal(s.history.length,i+1)
 }
 assert.equal(s.stage,4)
 assert.equal(act(s,'next'),s)
})
