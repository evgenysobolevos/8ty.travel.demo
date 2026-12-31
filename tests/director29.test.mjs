import test from 'node:test'
import assert from 'node:assert/strict'
import {start,command,advance,accepts,account,plan,ledger,discuss,forecast,services,calendar,resources} from '../src/space/director29.mjs'
const send=(s,type,e={})=>command(s,{type,v:s.v,...e})
const policy=(s,patch)=>send(s,'policy',{patch})
test('same offer evaluated without trusting the conversion model',()=>{
 const s=start(),x=plan(s).best
 for(const o of x.slots)assert.equal(accepts(s,{...x,conversion:1},o),accepts(s,{...x,conversion:0},o))
})
test('guest spend, agency commission and margin reconcile on every candidate',()=>{
 const p=plan(start())
 assert.ok(p.plans.length>=30)
 for(const x of p.plans){
  const a=account(x.slots)
  assert.equal(a.revenue,x.slots.reduce((v,o)=>v+o.gross,0))
  assert.equal(a.margin,x.slots.reduce((v,o)=>v+o.value,0))
  assert.ok(a.guest>=a.revenue)
  assert.equal(x.gain,x.scenario[1]-p.plans[0].scenario[1])
  for(const o of x.slots)assert.equal(o.extras.length,new Set(o.extras.map(e=>e.k)).size)
 }
})
test('separate threads and revised limits never change the inventory',()=>{
 let s=send(start(),'approve')
 const before=JSON.stringify(s)
 let a=discuss(s,'Добавь ужин, без скидки')
 a=discuss(s,'А если еще без SPA?',a.filters)
 const b=discuss(s,'Включи трансфер')
 assert.ok(a.filters.include.includes('dinner')&&b.filters.include.includes('ride'))
 assert.equal(b.filters.cap,undefined)
 assert.equal(JSON.stringify(s),before)
})
test('monitoring, review, execution, reconciliation and duplicate prevention',()=>{
 let s=start(),draft=discuss(s,'Без скидки, бюджет до 5000 рублей')
 s=send(s,'delegate',{draft,target:10000})
 assert.equal(s.jobs[0].status,'ready')
 assert.equal(s.active,null)
 draft=discuss(s,'Сравни',s.jobs[0].filters)
 s=send(s,'apply',{job:s.jobs[0].id,draft})
 assert.ok(s.active.delta>=0&&s.active.reserve<=5000)
 assert.throws(()=>send(s,'apply',{draft,job:s.jobs[0].id}))
 s=advance(s)
 assert.equal(s.jobs[0].status,'done')
 assert.equal(s.trials.at(-1).id,draft.offer.id)
})
test('an unreachable goal expires without spending on the requested job',()=>{
 let s=policy(start(),{level:1})
 s=send(s,'delegate',{draft:discuss(s,'без скидки'),target:10000000})
 const paid=ledger(s).spend
 for(let i=0;i<4;i++)s=advance(s)
 assert.equal(s.jobs[0].status,'expired')
 assert.equal(ledger(s).spend,paid)
})
test('missing permissions and costly inventory stop dispatch',()=>{
 for(const patch of [{cap:null},{budget:undefined},{cost:null},{level:1},{cost:20000},{verified:false}]){
 const s=policy(start(),patch)
 assert.throws(()=>send(s,'approve'))
 assert.equal(s.active,null)
 }
})
test('revoke permissions or withdraw service before the first sale',()=>{
 const s=send(start(),'approve')
 const revoked=policy(s,{level:1})
 assert.equal(revoked.active,null)
 assert.equal(ledger(revoked).reserve,0)
 const removed=policy(s,{enabled:[]})
 assert.equal(removed.active,null)
 assert.ok(plan(removed).plans.every(x=>x.slots.every(o=>!o.extras.length)))
 assert.throws(()=>command(removed,{v:s.v,type:'approve'}))
})
test('unfavourable outcome pauses growth, retains bookings and updates estimate',()=>{
 const s=send(start(),'approve'),n=advance(s),last=n.trials.at(-1)
 assert.equal(last.delta,last.booked-last.usual-last.spend)
 assert.ok(last.delta<0&&last.estimate>0&&n.paused)
 assert.ok(n.orders.some(o=>o.created===0))
 assert.notEqual(plan(n).plans.find(x=>x.id===last.id).conversion,last.expected)
 assert.ok(discuss(n,'Без скидок').offer.gain>0)
 assert.throws(()=>send(n,'approve'))
})
test('90 days of service limits, withdrawals, supply, budget and room continuity',()=>{
 let s=start(),seenAuto=false
 for(let i=0;i<90;i++){
  if(s.paused)s=send(s,'resume')
  if(s.active?.source==='L3')seenAuto=true
  if(!s.active&&plan(s).best.id!=='hold')s=send(s,'approve')
  s=advance(s)
  const occupied=new Set(),used={}
  for(const o of s.orders.filter(o=>!o.cancelled)){
   for(let d=o.in;d<o.out;d++){
    const cell=o.room+'/'+d
    assert.ok(!occupied.has(cell)&&!s.blocks.includes(cell))
    occupied.add(cell)
   }
   for(const e of o.extras){
    const k=e.k+'/'+e.d
    used[k]=(used[k]||0)+1
    assert.ok(used[k]<=services[e.k].capacity)
   }
  }
  const l=ledger(s)
  assert.equal(s.budget,l.available+l.reserve+l.spend)
  assert.ok(l.available>=0)
  assert.equal(l.realized,account(l.done).margin-l.spend-l.ops)
 }
 assert.ok(seenAuto)
 assert.ok(s.orders.some(o=>o.cancelled))
 for(const n of [7,30,90])assert.ok(forecast(s,n).every(x=>x.projected.every(v=>v<=x.cap&&v>=x.count)))
})
test('repair cannot remove a booking or leave a stale active offer',()=>{
 let s=send(start(),'approve')
 const o=s.active.slots[0],e={room:o.room,d:o.in}
 s=send(s,'repair',e)
 assert.equal(calendar(s,o.in)[o.room].kind,'repair')
 assert.equal(s.active,null)
 const existing=s.orders.find(x=>!x.cancelled&&x.in>=s.day)
 assert.throws(()=>send(s,'repair',{room:existing.room,d:existing.in}))
})
