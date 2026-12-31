import test from 'node:test'
import assert from 'node:assert/strict'
import {start,discuss,plan} from '../src/space/director32.mjs'
test('minimum spend for requested lift',()=>{
 const s=start(),x=discuss(s,'Хочу 20 тысяч без скидок')
 const choices=plan(s,x.filters).plans.filter(a=>!a.blocked&&a.id!=='hold')
 assert.ok(x.offer.gain>=20000)
 assert.equal(x.offer.reserve,Math.min(...choices.map(x=>x.reserve)))
})
test('unreachable target never releases limits',()=>{
 const s=start(),x=discuss(s,'Нужно 50 000 ₽, без скидок, бюджет 5 тысяч')
 assert.equal(x.offer.id,'hold')
 assert.match(x.body,/недостижима/)
 const y=discuss(s,'Убери минимум',x.filters)
 assert.ok(y.offer.gain>0&&y.offer.delta>=0&&y.offer.reserve<=5000)
})

