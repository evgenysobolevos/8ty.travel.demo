import test from 'node:test'
import assert from 'node:assert/strict'
import {start,command,advance,acquisition as a,ledger} from '../src/space/director32.mjs'
const send=(s,type,x={})=>command(s,{type,v:s.v,...x})
function launch(f={},s=start()){
 f={...a.defaults(s),...f}
 return send(s,'acqStart',{f,pick:a.inspect(s,f).best.id})
}
const finish=(f,s)=>send(launch(f,s),'acqFinish')
test('audience constraints apply to channel selection and check-in dates',()=>{
 const s=start()
 for(const audience of ['new','repeat','weekday','weekend']){
  const p=a.inspect(s,{...a.defaults(s),audience})
  assert.ok(p.best)
  for(const z of p.alternatives)for(const step of z.steps){
   if(audience==='repeat')assert.equal(step.id,'club')
   if(audience==='new')assert.notEqual(step.id,'club')
  }
  if(['weekday','weekend'].includes(audience))assert.ok(p.best.slots.every(o=>[4,5].includes(o.in%7)===(audience==='weekend')))
 }
})
test('multi-wave plans respect channels, caps, budget, pacing and dates',()=>{
 const s=start()
 for(const budget of [0,899,1500,10000,30000,100000])for(const length of [7,14,28]){
  const f={...a.defaults(s),length,budget,discount:0,channels:['premium','partner','travel']}
  const p=a.inspect(s,f)
  assert.equal(p.alternatives.length,3)
  for(const z of p.alternatives){
   assert.ok(z.spend<=Math.min(budget,ledger(s).available))
   assert.equal(z.spend,z.steps.reduce((n,x)=>n+x.cost,0))
   z.steps.forEach((x,i)=>{
    assert.ok(x.d+3<f.from+length&&f.channels.includes(x.id)&&!x.discount)
    assert.ok(i===0||x.d>z.steps[i-1].d)
    if(i&&x.d===z.steps[i-1].d+1)assert.notEqual(x.id,z.steps[i-1].id)
   })
  }
 }
})
test('risk and margin mandates choose strongest forecast among feasible plans',()=>{
 const s=start()
 for(const priority of ['risk','margin']){
  const p=a.inspect(s,{...a.defaults(s),priority})
  const k=priority==='risk'?'low':'gain'
  assert.equal(p.chosen[k],Math.max(...p.alternatives.filter(x=>x.hit).map(x=>x[k])))
 }
})
test('partner interest cannot change channel choice, no automatic invitations',()=>{
 const s=launch(),z=launch({guided:true,invites:true})
 assert.deepEqual(s.acquisition.origin,z.acquisition.origin)
 const x=send(s,'acqFinish')
 assert.equal(a.result(x).app.sent,0)
})
test('zero conversion suppresses channel and logs new plan',()=>{
 let s=advance(send(launch(),'acqShock'))
 const bad=s.acquisition.waves.at(-1)
 assert.equal(bad.booked,0)
 assert.ok(s.acquisition.blocked.includes(bad.channel))
 s=advance(s)
 assert.notEqual(s.acquisition.waves.at(-1).channel,bad.channel)
 assert.ok(s.acquisition.log.some(x=>x.text.includes('Отключил')))
})
test('budget cut releases reserve and no unauthorized spend',()=>{
 const s=launch(),n=send(s,'acqCut'),c=n.acquisition
 assert.ok(c.reserve<s.acquisition.reserve)
 const z=send(n,'acqFinish')
 assert.ok(a.result(z).spent<=c.f.budget)
 assert.ok(ledger(z).available>=0)
 assert.throws(()=>send({...s,level:2},'acqShock'))
})
test('reconciliation after cancellation, hotel reward once and platform contribution',()=>{
 const s=finish({guided:true,invites:true}),t=a.result(s),p=t.app
 assert.ok(p.joined>0&&p.reward>0&&t.orders.length>t.valid.length)
 assert.equal(p.net,p.roomFee+p.partner-p.reward-p.costs)
 assert.equal(p.reward,p.rows.reduce((n,x)=>n+x.reward,0))
 assert.equal(p.reward,t.closed.flatMap(o=>o.extras).filter(x=>x.fromApp).reduce((n,x)=>n+x.income,0))
 assert.ok(p.rows.every(x=>!x.reward||x.joined&&x.service&&x.closed&&!x.existing))
 assert.equal(t.realized,t.settled-t.baseline-t.spent)
 assert.equal(p.roomFee,t.closed.filter(o=>o.channel==='travel').reduce((n,o)=>n+o.commission,0))
 assert.equal(p.costs,p.sent*6+(p.joined+p.existing)*42)
 assert.deepEqual(a.result(advance(s)).app,p)
})
test('disabling guide service prevents handoff even under scoped campaign',()=>{
 const s=start();s.enabled=s.enabled.filter(x=>x!=='guide')
 const z=finish({guided:true,invites:true},s)
 assert.equal(a.result(z).app.partner,0)
})

