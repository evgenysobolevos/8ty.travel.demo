import {weekly} from './morning.mjs'
import {evidence} from './evidence.mjs'
import {estimate,blocks} from './growth.mjs'
const rub=n=>n.toLocaleString('ru-RU')+' ₽'
export function threads(s){
 return s.cases||(!s.conversation?.length?[]:[{id:'legacy',turns:s.conversation,title:s.conversation.at(-1)[0],kind:'general'}])
}
export function activeCase(s){
 const all=threads(s)
 return s.currentCase===null?null:all.find(x=>x.id===s.currentCase)||all[0]||null
}
export function updateCase(s,c){
 return {...s,currentCase:c.id,cases:[c,...threads(s).filter(x=>x.id!==c.id)]}
}
export function append(s,turn,kind,id,now,independent=false){
 const prev=independent?null:activeCase(s)
 const base=prev||{id,title:turn[0].slice(0,90),turns:[],kind:'general'}
 return updateCase(s,{...base,done:false,time:now,kind:kind||base.kind,turns:[[...turn.slice(0,4),turn[4],now],...base.turns]})
}
export function resolve(q,{stats,shift,reports,s,g,queue},previous){
 const r=weekly(stats,shift), quotes=reports?.quotes||[],proof=evidence(quotes,s.quoteRecords)
 const about=(kind,rx)=>rx.test(q)||(previous===kind&&/подроб|почему|источник|что дальше|проверь ещё|обнови расчёт|сколько именно/i.test(q))
 if(/отправь|спиши|запусти|заплати|верни деньги|разошли|опубликуй/i.test(q))
  return ['В этом демо внешние действия отключены. Можно проверить условия и подготовить решение. Ничего не отправлено.',8,'Проверить полномочия','rules']
 if(/прайс|цен.*меню|обнов.*меню/i.test(q))return ['Прикрепите CSV или TSV. Я покажу разницу с каталогом до публикации.',4,'Открыть прайс','catalog']
 if(shift&&about('welcome',/приветстви|встречу гостей/i))return ['В 8ty уже '+shift.arrivalsInBot+' из '+shift.arrivals+' заездов. Подготовил текст для стойки. Его можно изменить и сохранить на эту смену. Рассылка останется на паузе.',0,'К сводке дня','welcome']
 if(about('handover',/сводк|переда.*смен|итоги дня|план на сегодня|брифинг/i)){
  return [(shift?'Сегодня '+shift.arrivals+' заезда, '+shift.departures+' выездов. В 8ty по заездам — '+shift.arrivalsInBot+' из '+shift.arrivals+'. ':'')+(queue.length?'В демо ждут решения '+queue.length+' заявок. ':'')+'Подготовил сводку для следующей смены. Проверьте текст перед передачей.',0,'Открыть смену','handover']
 }
 if(quotes.length&&about('sales',/вклад|продаж.*(?:агент|бот|диалог)|(?:агент|бот).*прода|чек|апгрейд|согласованн.*цен|заработал агент/i)){
  return ['В диалогах есть '+quotes.length+' согласованных цен на '+rub(proof.agreed/100)+'. '+(proof.priority?'Начните с апгрейдов на '+rub(proof.priority/100)+'. ':'')+'Оплат сверено вручную — '+proof.closed+'. Согласие гостя само по себе не подтверждает выручку.',0,'Сверить с чеками','sales']
 }
 if(r&&about('payments',/предоплат|задолж|долг|свер.*оплат|оплат.*недел|оплат.*заезд|разниц.*брон|остаток.*оплат|оплат.*брон/i)){
  return ['Заезды 28 декабря — 3 января. Из '+rub(r.week.totalRub)+' в PMS отражено оплат на '+rub(r.week.paidRub)+'. Разница '+rub(r.gap)+'. Сначала исключите отмены и платежи с будущим сроком.',0,'Открыть сверку','payments']
 }
 if(/(?:скид|акци|загруз|уборк|продвиж|ноч|кампани)/i.test(q)||previous==='growth'&&/\d+\s*%|почему|сравни|дальше|смен|без акци/i.test(q)){
  const rate=Number(q.match(/(\d+)\s*%/)?.[1]??g.rate)
  if(rate>100)return ['Укажите скидку от 0 до 100%. Условия кампании сохранены.',12,'Открыть расчёт','growth']
  const model={...g,rate},a=estimate(model),issues=blocks(model)
  return ['Январь · симуляция. При скидке '+rate+'% и '+a.nights+' дополнительных ночах изменение маржи составит '+rub(a.net)+'. '+(issues.length?issues.join('. ')+(a.gap?' · дефицит '+a.gap+' мин':'')+'.':'Ограничения соблюдены.')+' Показ не запускался.',12,'Открыть расчёт','growth',rate]
 }
 return null
}
export function handover({shift,queue,s}){
 return ['Чепош Парк · передача смены',shift?'Срез на '+shift.observed+'. В отеле '+shift.inhouse+'. Заезды — '+shift.arrivals+', выезды — '+shift.departures+'.':'Учебная смена.',
 shift?'В 8ty по заездам — '+shift.arrivalsInBot+' из '+shift.arrivals+'.':'',
 s.frontDesk?.text?'Текст для стойки: '+s.frontDesk.text:'Рассылка на паузе. Предложите гостям 8ty на стойке.',
 queue.length?'В демо требуют проверки: '+queue.map(x=>x.name+' · '+x.id).join(', ')+'.':'В демо нет заявок на согласовании.',
 s.menuDraft?.length?'Перед публикацией сверить изменения меню — '+s.menuDraft.length+'.':''].filter(Boolean).join('\n\n')
}
