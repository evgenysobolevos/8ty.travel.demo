import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('09 — 30 questions and follow-ups, no unconfirmed writes',()=>{
 const groups={
 prepare:['Проверь заезды завтра','Кто приедет с ребёнком?','Семьи на завтра','Гости сегодня','Проверь выезды','Кто уезжает?','Кто сейчас проживает?','Кто выселяется сегодня?'],
 handover:['Передай смену','Сделай сводку','Отчет для руководителя','Нужен бриф'],
 draft:['Напиши сообщение','Подготовь письмо семьям','Черновик для гостей','Пришли текст приглашения'],
 money:['Разбери продажи','Почему упала выручка?','Что с маржой?','Сколько заработали?'],
 route:['Снег','Пересмотри трансферы','Проверь дорогу','Учти непогоду'],
 service:['Кто недоволен?','Повторные жалобы','Конфликты'],
 promises:['Что обещали гостям?','Что еще не выполнили?','Что забыли?']
 }
 for(const [kind,questions] of Object.entries(groups))for(const question of questions){
 const a=x.plan25(question);assert.equal(a?.kind,kind,question)
 assert.ok(x.execute25(a,s,people,p).summary)
 }
 const a=x.plan25('Только семьи',x.plan25('Проверь завтрашние заезды'))
 const b=x.execute25(x.plan25('Напиши им сообщение',a),s,people,p)
 assert.ok(b.ids.length&&b.ids.every(id=>people[id].family&&people[id].start===1))
 assert.equal(x.confirm25(s,people,{...p,owner:false},b),s)
 const res=x.confirm25(s,people,p,b)
 assert.notEqual(res,s);assert.equal(x.confirm25(res,people,p,b),res)
 assert.equal(x.advance25(x.advance25(res,p),p).orders25[0].stage,2)
})