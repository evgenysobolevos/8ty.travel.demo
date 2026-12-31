import test from 'node:test'
import assert from 'node:assert/strict'
import {start,command,discuss,portfolio,compare,plan,season,advance,actions} from '../src/space/director32.mjs'
test('different optimizers with identical rooms and constraints',()=>{
 const s=start(),p=plan(s),c=compare(p)
 assert.equal(c.length,5)
 const x=plan(s,{goal:'long'})
 assert.notEqual(p.best.id,x.best.id)
 assert.equal(x.best.long,Math.max(...x.plans.filter(a=>!a.blocked).map(a=>a.long)))
 assert.ok(x.fragile&&!x.auto)
 assert.equal(x.plans[0].long,0)
})
test('follow up on quota, discount, amount and horizon, undo',()=>{
 const s=start()
 const a=discuss(s,'Уложись в пять тысяч без публичных скидок, максимум 3 брони')
 assert.deepEqual(a.filters,{cap:0,limit:5000,quota:3})
 const b=discuss(s,'А если вдвое меньше?',a.filters)
 assert.equal(b.filters.limit,2500)
 const c=discuss(s,'Шаг назад',b.filters,{undo:a.filters})
 assert.deepEqual(c.filters,a.filters)
 const d=discuss(s,'Учти повторные визиты за 60 дней',c.filters)
 assert.equal(d.filters.horizon,60)
 assert.ok(d.offer.slots.length<=3&&d.offer.delta>=0)
})
test('simulated stress cannot be executed',()=>{
 const s=start()
 const d=discuss(s,'Что если спрос упадёт на 20%?')
 assert.equal(d.filters.shock,20)
 for(const type of ['apply','mandate','delegate'])assert.throws(()=>command(s,{type,v:s.v,draft:d,filters:d.filters,target:1000}))
 assert.ok(!discuss(s,'Обычный спрос',d.filters).filters.shock)
})
test('cohorts exclude immature first visits and mature on the observation boundary',()=>{
 let s=start()
 const count=()=>Object.values(portfolio(s,30).groups).reduce((a,x)=>a+x.mature,0)
 assert.equal(count(),0)
 for(let i=0;i<31;i++)s=advance(s)
 assert.ok(count()>0)
 assert.equal(portfolio(s).clients.length,s.orders.filter(o=>!o.cancelled&&o.out<=s.day&&!o.repeat).length)
})
test('90 days of alternative strategies isolated from management state',()=>{
 const s=start(),old=JSON.stringify(s),g=season(s)
 let r;do{r=g.next()}while(!r.done)
 assert.equal(JSON.stringify(s),old)
 const [base,a,b]=r.value
 assert.equal(base.campaigns,0)
 assert.ok(a.offers&&b.offers&&a.margin!==b.margin)
 for(const x of r.value){assert.equal(x.series.length,13);assert.ok(x.spend<=s.budget)}
})
test('stay follow up retains referenced service',()=>{
 const s=start()
 const d=discuss(s,'Допродажи проживающим')
 const next=discuss(s,'А почему именно он?',d.filters,d)
 assert.equal(next.intent,'stay')
 assert.ok(next.body.includes(actions(s).find(x=>x.type==='stay').title))
})

