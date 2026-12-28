import {rub,short} from './control.mjs'
import {rates16} from './hotel16.mjs'
export function week18(m){
 const {a,v}=m
 return a.t.days.map((date,i)=>{
  const rows=a.t.rooms.map(r=>r.cells[i]).filter(Boolean)
  const sold=v.stays.filter(r=>r.day===i)
  const holes=a.t.allOpen.filter(r=>r.day===i&&!sold.some(w=>w.room===r.room))
  const rates=rates16(holes)
  const gross=rows.reduce((s,b)=>s+b.price,0)+sold.reduce((s,b)=>s+b.paid,0)
  const occupied=rows.length+sold.length
  const flow=v.rows[i]
  return {date,i,occupied,gross,capacity:a.t.rooms.length,extra:sold.length,turns:flow.turns,arrivals:flow.count,
   gap:holes.length,potential:rates.best.net,minutes:flow.turns*40,desk:flow.count*20,breakfast:Math.round(flow.count*1.3)}
 })
}
export function question18(input,m,days,z){
 const t=input.toLowerCase(),{a,v}=m
 const day=days.reduce((p,d)=>p.gap>=d.gap?p:d)
 const peak=days.reduce((p,d)=>p.arrivals>=d.arrivals?p:d)
 if(/робот|уборк|подряд/.test(t))return ['На уборку не хватало '+a.clean+' минут. Бригада с роботом стоит '+rub(a.cleaning)+', подрядчик за весь объём — '+rub(m.baseClean)+'. '+(z.fault?'Проверьте доплату за замену.':''),z.fault?'support':'clean']
 if(/закуп|кухн|постав|порци/.test(t))return ['Нужно '+m.packs+' упаковок по 6 порций. Выбран вариант «'+m.suppliers[0].name+'» с доставкой к '+m.suppliers[0].time+'. Экономия к экспресс-поставке '+rub(m.stockSave)+'.','stock']
 if(/график|персонал|ресеп|стойк|пик/.test(t))return ['Пик заездов — '+short(peak.date)+', '+peak.arrivals+' броней. На стойку нужно '+peak.desk+' минут. На неделю уже добавлено '+a.extra+' минут.','desk']
 if(/какой день|провал|пуст|загруз|свобод/.test(t))return ['Больше всего возможностей '+short(day.date)+'. Свободно после выезда '+day.gap+' номеров. Общая занятость '+day.occupied+' из '+day.capacity+'.','offer']
 if(/инвайт|пригла|канал|активац|гост/.test(t)){
 const best=m.options.reduce((x,y)=>x.net>y.net?x:y)
 return [z.records.reach?.status==='done'?'Через '+m.ch.name+' активировались '+v.active.length+' гостей, из них новых — '+m.acquired+'. Вклад канала для отеля '+rub(m.direct)+'.':'Максимальный прогноз для отеля даёт '+best.name+' · '+rub(best.net)+' после расходов. Ожидаю '+best.expected+' активаций. Рассылка Чепоша отключена.','reach']
 }
 if(/бюджет|остат|лимит|кошел/.test(t))return ['Из '+rub(z.cap)+' списано '+rub(a.spent)+', зарезервировано '+rub(a.reserved)+'. Осталось '+rub(a.balance)+'.','Итог']
 if(/скид|продл|марж|акци|тариф/.test(t))return [z.records.offer?.status==='done'?'Продлений — '+v.stays.length+'. Оплаты '+rub(v.receipts)+' за вычетом обслуживания и базовой маржи дали '+rub(v.lift)+'.':'С учётом обычного спроса и затрат лучший доступный тариф даёт '+rub(a.rates.best.net)+' при скидке '+a.rates.best.rate+'%. Скидка свыше 15% запрещена.','offer']
 if(/заработ|сэконом|эконом|вклад|денег|эффект|прибыл|сколько/.test(t))return ['Вклад в модели '+rub(m.net)+'. Экономия на ресурсах '+rub(m.saving)+', продления '+rub(v.lift)+', приглашения '+rub(m.direct)+'. Прогноз исключён.','Итог']
 return ['Могу разобрать загрузку, маржу, приглашения, график, уборку, закупки и бюджет. Для другой задачи откройте Cowork.','']
}
