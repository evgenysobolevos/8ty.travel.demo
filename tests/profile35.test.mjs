import test from 'node:test'
import assert from 'node:assert/strict'
import {parse35,result35} from '../src/space/Profile35.mjs'
const menu=[{name:'Чай',ref:'A',sell:true,price:200},{name:'Чай',ref:'B',sell:true},{name:'Кофе',ref:'C',sell:true},{name:'Правила',ref:'F'}]
test('disambiguate by ID',()=>{assert.ok(parse35('Чай 280',menu)[0].error);assert.equal(parse35('A 1 050 ₽',menu)[0].patch.price,1050)})
test('ignore malformed prices and knowledge entries',()=>{for(const t of ['C 0','C -80','Правила 300','X 10','C 1.5'])assert.ok(parse35(t,menu)[0].error)})
test('detect duplicated changes',()=>assert.ok(parse35('кофе стоп\nC 245',menu)[1].error))
test('stop list and restore',()=>assert.deepEqual(parse35('A стоп\nC вернуть',menu).map(d=>d.patch.hidden),[true,false]))
test('count only delivered orders at accepted cost',()=>assert.deepEqual(result35(['Подтверждено','Выполнено','Отменено'].map(status=>({status,price:1000,cost:420}))),{count:1,total:1000,margin:580}))
