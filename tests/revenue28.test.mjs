import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,command,ask,plan,forecast,ledger,market,calendar,resources} from '../src/space/director28.mjs'
const send=(s,type,p={})=>command(s,{type,v:s.v,...p})
test('a question never changes an approved campaign, its budget or policy',()=>{
 const t=send(start(),'approve')
 assert.ok(t.active && t.active.reserve>0)
 const copy=JSON.stringify(t)
 for(const q of ['Почему я должен давать скидку, если конкуренты дороже на 10%?','Остановить кампанию?','Без робота','Установи бюджет 0','Почему не скидка 20%?']){
  const reply=ask(t,q)
  assert.ok(reply.length>15)
  assert.equal(JSON.stringify(t),copy)
 }
 assert.match(ask(t,'Почему конкуренты дороже на 10%?'),/рын|аналог|медиан/i)
})
