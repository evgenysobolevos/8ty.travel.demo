import {why19,linen19} from './monitor19.mjs'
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
 const pc=t.match(/(\d{1,3})\s*%/)
 if(pc&&/спрос/.test(t)){
  const organic=Number(pc[1])
  if(organic<1||organic>38)return ['В модели спрос без скидки задаётся от 1 до 38%.','Наблюдение']
  const best=rates16(a.t.open,organic).best
  return [best.net>0?'При спросе '+organic+'% лучший вариант — скидка '+best.rate+'%. Прогноз '+rub(best.net)+'. Текущий план не изменён.':'При спросе '+organic+'% скидка не окупается. Оставил бы прямой тариф.','offer']
 }
 if(pc&&/скид|тариф/.test(t)){
  const row=a.rates.grid.find(r=>r.rate===Number(pc[1]))
  return [row?'При скидке '+row.rate+'% прогноз '+rub(row.net)+'. '+(row.rate>15?'Превышен лимит 15%.':('Разница с текущим прогнозом '+rub(row.net-a.offer.net)+'.')):'Можно сравнить 0, 5, 10, 15 и 20%.','offer']
 }
 const missing=t.match(/(\d{1,3})\s*комплект/)
 if(missing&&/не хват|дефицит|нехват/.test(t)){
  const n=Number(missing[1])
  if(!n||n>m.linen.need-m.linen.obtained)return ['Уточните дефицит в пределах потребности смены.','Наблюдение']
  const l=linen19({...z,signals:{...m.linen.sig,ready:m.linen.need-m.linen.obtained-n}},v)
  return [l.best.title+' за '+rub(l.cost)+' · '+l.best.eta+' мин. '+(l.cost>a.balance?'Недостаточно бюджета.':l.cost>z.limit?'Нужно согласование.':'В пределах лимита.')+' Только расчёт, заказ не создан.','Наблюдение']
 }
 if(/накоп|автоном|самостоятел/.test(t)){
  const amount=(z.ledger19||[]).filter(r=>r.actor==='agent').reduce((n,r)=>n+r.delta,0)
  return ['Автономные операции до возвратов — '+rub(amount)+'. Вклад всех решений после корректировок — '+rub(m.net)+'.','Эффект']
 }
 if(/пересмотр|изменил|передумал|поменял/.test(t))return [z.reads||z.fault||z.refund?z.reason19?.[0]?.text||'Проверил условия. Изменений не требуется.':'Пока пересмотров нет. Слежу за запасами, спросом и доставкой сообщений.','Наблюдение']
 if(/бель[еёя]|прачеч|комплект/.test(t))return [m.linen.missing?why19(m,z,'linen'):'Достаточно комплектов. Экономия от закупок '+rub(m.linen.saved)+'.','linen']
 if(/почему|альтернатив|сравни/.test(t)){
  const id=/канал|гост|пригла/.test(t)?'reach':/скид|цен|акци/.test(t)?'offer':m.pending[0]?.id
  if(id)return [why19(m,z,id),id]
 }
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
