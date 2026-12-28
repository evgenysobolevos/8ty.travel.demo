import test from 'node:test'
import assert from 'node:assert/strict'
import {append,activeCase,threads,updateCase,resolve,handover} from '../src/space/cowork.mjs'
import {initialGrowth} from '../src/space/growth.mjs'
const ctx={g:initialGrowth(),queue:[],s:{},reports:{quotes:[{id:'a',label:'Апгрейд номера',amount:120}]}}
const first=append({},['Поручение','Ответ',0,'На главную'],'sales','case1',100)
test('new dialog preserves history and notes',()=>{
 const s=updateCase(first,{...activeCase(first),notes:{sales:'A'}})
 const next=append({...s,currentCase:null},['Другое','ответ',0,'Сегодня'],'catalog','case2',101)
 assert.equal(threads(next).length,2)
 assert.equal(activeCase({...next,currentCase:'case1'}).notes.sales,'A')
})
test('followup reopens just one case',()=>{
 const done=updateCase(first,{...activeCase(first),done:true})
 const follow=append(done,['test'],'sales','c',101)
 assert.equal(activeCase(follow).done,false)
 assert.equal(activeCase(follow).turns.length,2)
})
test('existing conversation remains available',()=>assert.equal(threads({conversation:[['old','r',0,'go']]})[0].title,'old'))
test('sales questions use evidence, not January simulation',()=>assert.match(resolve('Проверь продажи из диалогов',ctx)[0],/120/))
test('simulating higher discount leaves active terms untouched',()=>{
 const result=resolve('А если 20%?',ctx,'growth')
 assert.match(result[0],/выше лимита/);assert.equal(result[4],20);assert.equal(ctx.g.rate,15)
})
test('explicit external actions never claim success',()=>assert.match(resolve('Запусти кампанию',ctx)[0],/отключены/))
test('handover uses actual queue and current greeting',()=>{
 const memo=handover({...ctx,queue:[{name:'Доставка',id:'A'}],s:{frontDesk:{text:'Привет'}}})
 assert.match(memo,/Доставка/);assert.match(memo,/Привет/)
})
test('unknown request is not a sale',()=>assert.equal(resolve('непонятный запрос',ctx),null))
