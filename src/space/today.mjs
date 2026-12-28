import {estimate} from './growth.mjs'

export const greeting = 'Добро пожаловать в Чепош Парк! В 8ty можно посмотреть услуги отеля, заказать завтрак и задать вопрос сотруднику. Хотите открыть свой план поездки?'

export function brief({queue, shift, g, draft, prepared, reception, unconfirmed = []}) {
  const unknown=queue.filter(j=>j.status==='unknown')
  const rows=[]
  if(unknown.length) rows.push({
    key:'unknown', title:'Проверьте статус заказа', hint:unknown[0].name,
    detail:'Подтверждение не получено. Сначала сверьте статус с поставщиком, чтобы избежать повторного заказа.',
    label:'Сверить заказ', due:'Сейчас · демо', page:2
  })
  if(g.status==='unknown'&&!reception) rows.push({
    key:'channel',title:'Канал не подтвердил запуск',hint:'Резерв удерживается',
    detail:'Не запускайте кампанию повторно. Проверьте первую попытку и только потом принимайте решение.',
    label:'Проверить статус',due:'Сейчас · демо',page:12
  })
  const waiting=queue.filter(j=>j.status==='queued')
  if(waiting.length) rows.push({
    key:'request',title:'Гости ждут ответа',hint:waiting[0].name,detail:'На согласовании — '+waiting.length+'. Проверьте доступность и условия, затем подтвердите заказ гостя.',
    label:'К заявкам',due:'Сейчас · демо',page:2
  })
  if(unconfirmed.length) rows.push({
    key:'fulfil',title:'Проверьте исполнение',hint:unconfirmed[0].name,
    detail:'Подтверждённых услуг в работе — '+unconfirmed.length+'. Отмечайте исполнение только после оказания услуги.',
    label:'Открыть заявки',due:'В работе · демо',page:2
  })
  if(!reception&&!g.connected)rows.push({
    key:'pms',title:'Сверьте остатки номеров',hint:'Связь с PMS прервана',detail:'До сверки доступности продвижение заблокировано.',
    label:'Проверить доступ',due:'До запуска · демо',page:8
  })
  if(shift&&shift.arrivalsInBot!=null&&shift.arrivals>shift.arrivalsInBot&&!prepared) rows.push({
    key:'welcome',title:'Предложите 8ty на стойке',hint:'В 8ty · '+shift.arrivalsInBot+' из '+shift.arrivals,
    detail:'В 8ty — '+shift.arrivalsInBot+' из '+shift.arrivals+' заездов на сегодня. Рассылка на паузе. При заселении покажите гостям план поездки и услуги отеля.',
    label:'Подготовить приветствие',due:'До заезда',page:null
  })
  if(draft?.length)rows.push({
    key:'menu',title:'Проверьте цены в меню',hint:'Изменений · '+draft.length,detail:'Агент сравнил прайс с каталогом. Цены не изменятся до вашего подтверждения.',
    label:'Сверить меню',due:'До публикации · демо',page:1
  })
  if(shift?.next7?.candidatesBeforeChecks>0)rows.push({
    key:'week',title:'Заезды на 7 дней',hint:'К проверке · '+shift.next7.candidatesBeforeChecks,
    detail:'Из '+shift.next7.bookings+' броней уже в 8ty — '+shift.next7.inBot+'. Для остальных сначала нужны данные об отменах, согласии и повторных приглашениях.',
    label:'Проверить условия',due:'На этой неделе',page:null
  })
  if(!reception&&g.connected&&g.status!=='unknown'&&g.status!=='closed'){
    const a=estimate(g)
    const dates=(g.days.length===7?g.days[0]+'–'+g.days[6]:g.days.join(', '))+' января'
    const plan={
      draft:[a.gap?'Проверьте смену до акции':'Проверьте скидку', (a.net>0?'+':'')+a.net.toLocaleString('ru-RU')+' ₽ маржи','Проверить расчёт',11],
      review:['Кампания ждёт согласования','Проверьте лимиты','Согласовать условия',12],
      approved:['Кампания согласована','Показ ещё не начался','Проверить запуск',12],
      live:['Проверьте показ','Канал подтвердил запуск','К кампании',12]
    }[g.status]
    if(plan)rows.push({key:'growth',title:plan[0],hint:dates+' · '+plan[1],label:plan[2],due:'Модель',page:plan[3],
      detail:dates+'. При скидке '+g.rate+'% и '+a.nights+' дополнительных ночах изменение маржи составит '+a.net.toLocaleString('ru-RU')+' ₽. Это сценарий, фактический спрос ещё не подтверждён.'})
  }
  return rows.slice(0,3)
}

export function inviteCheck(entries){
  const seen=new Set()
  return entries.map(x=>{
    const reason=x.cancelled?'Отмена':x.already?'Уже в 8ty':x.consent!==true?'Нет согласия':!x.channel?'Нет канала':seen.has(x.id)?'Повтор':'Прошла проверку'
    if(reason==='Прошла проверку')seen.add(x.id)
    return {reason,ref:x.ref}
  })
}
export const sample=[
 {ref:'A01',id:1,consent:true,channel:true},
 {ref:'A02',id:2,cancelled:true},
 {ref:'A03',id:3,already:true},
 {ref:'A04',id:4,channel:true},
 {ref:'A05',id:5,consent:true},
 {ref:'A06',id:1,consent:true,channel:true}
]
export function snapshotTotals(rows){
 return rows.reduce((v,r)=>({total:v.total+r.totalRub,paid:v.paid+r.paidRub,count:v.count+r.bookings}),{total:0,paid:0,count:0})
}
