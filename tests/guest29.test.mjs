import test from 'node:test'
import assert from 'node:assert/strict'
import {start,command,ledger,advance,plan,discuss,account,services,calendar,forecast,resources} from '../src/space/director29.mjs'
const send=(s,type,e={})=>command(s,{type,v:s.v,...e})
const policy=(s,patch)=>send(s,'policy',{patch})
test('partner volume is never revenue, cancellations zero the whole receipt',()=>{
 const line=services.guide
 const booking={roomPrice:25000,gross:25000+line.income,extras:[{...line,k:'guide'}],commission:0,variable:9000,people:2,value:16000+line.income}
 const a=account([booking])
 assert.equal(a.guest,25000+line.price)
 assert.equal(a.revenue,25000+line.income)
 assert.equal(a.margin,booking.value)
 assert.equal(account([{...booking,cancelled:true}]).revenue,0)
})
test('Cowork questions have zero commercial writes, draft respects follow-up constraints',()=>{
 const s=start(),copy=JSON.stringify(s)
 let draft=discuss(s,'Рассчитай без скидки, бюджет до 5 000 рублей')
 assert.equal(draft.filters.cap,0)
 assert.equal(draft.filters.limit,5000)
 draft=discuss(s,'А если ещё без SPA?',draft.filters)
 assert.ok(draft.filters.omit.includes('spa'))
 assert.equal(draft.filters.limit,5000)
 assert.ok(!draft.offer.keys.includes('spa'))
 discuss(s,'Почему я должен давать скидку, если конкуренты дороже на 10%?')
 assert.equal(JSON.stringify(s),copy)
})
test('expired draft cannot spend',()=>{
 const s=start(),draft=discuss(s,'без скидки')
 assert.throws(()=>command(advance(s),{type:'delegate',draft,v:s.v}))
})
