import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,command,ledger,discuss,account,plan,perGuest,actions,report,attribution} from '../src/space/director32.mjs'
const send=(s,type,extra={})=>command(s,{type,v:s.v,...extra})
test('bind Russian limits, including follow-ups',()=>{
 const s=start()
 for(const q of ['Дай скидку не больше 3%, бюджет 5 тысяч','Скидка до 3%, бюджет 5 000 рублей','Скидку не выше 3 процентов, бюджет 5 тыс.']){
 const d=discuss(s,q)
 assert.equal(d.filters.cap,3)
 assert.equal(d.filters.limit,5000)
 assert.ok(d.offer.delta>=-3&&d.offer.reserve<=5000)
 }
 const d=discuss(s,'Не предлагай трансфер и экскурсии')
 assert.deepEqual(d.filters.omit.sort(),['guide','ride'])
 assert.ok(d.offer.slots.every(o=>o.extras.every(e=>!d.filters.omit.includes(e.k))))
})
test('optimize contribution per guest when explicitly selected',()=>{
 const s=start(),d=discuss(s,'Максимизируй маржу на гостя, а не общую прибыль')
 assert.equal(d.filters.goal,'guest')
 const options=plan(s,d.filters).plans.filter(a=>!a.blocked)
 assert.equal(perGuest(d.offer),Math.max(...options.map(perGuest)))
 assert.notEqual(d.offer.id,plan(s).best.id)
})
test('questions about a live campaign never change commercial state',()=>{
 const s=send(start(),'approve'),before=JSON.stringify(s)
 discuss(s,'Почему я должен давать скидку, если конкуренты дороже на 10%?')
 assert.equal(JSON.stringify(s),before)
 const next=advance(s)
 const answer=discuss(next,'Что изменилось и что предлагаешь взамен?')
 assert.match(answer.body,/брон|купили/)
 assert.match(answer.body,/вместо|замен|Альтернатив/)
})
test('existing reservations get a concrete offer',()=>{
 const d=discuss(start(),'Подбери услугу гостям, которые уже забронировали номер')
 assert.equal(d.intent,'stay')
 assert.ok(d.action&&d.action.margin>0)
})


