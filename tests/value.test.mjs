import test from 'node:test'
import assert from 'node:assert/strict'
import {reconcile,header,breakfast} from '../src/space/value.mjs'
const read=(...rows)=>reconcile([header,...rows].join('\r\n'))
const sale='2026-01-03;A;T;продажа;закрыто;10000;2000;500'
test('separate partner share, saving, returns and expenses',()=>{
 const r=read(sale,'2026-01-02;B;T;комиссия;закрыто;100;0;0','2026-01-02;C;T;экономия;закрыто;700;0;0','2026-01-02;D;T;расход;закрыто;0;0;50')
 assert.equal(r.net,8250);assert.equal(r.from,'2026-01-02');assert.equal(r.sales,8000)
})
test('unsettled sales suppressed, expenses retained',()=>assert.equal(read(sale.replace('закрыто','ожидание')).net,-500))
test('cancelled sales suppressed',()=>assert.equal(read(sale.replace('закрыто','отмена')).net,-500))
test('do not count unlinked sales',()=>assert.throws(()=>read(sale.replace(';T;',';;'))))
test('reject duplicate transactions',()=>assert.throws(()=>read(sale,sale)))
test('invalid file never partially credited',()=>assert.throws(()=>read(sale,'wrong')))
test('invalid refund blocked',()=>assert.throws(()=>read(sale.replace('2000','20000'))))
test('scenario uses integer kopecks',()=>assert.equal(breakfast(100.50,3,40).margin,18090))
