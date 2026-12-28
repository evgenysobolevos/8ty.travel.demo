import {plus,short} from './control.mjs'
export const stages16=['Утро','Заезды','Обслуживание','Сверка','Через 90 дней']
export const names16={desk:'График стойки',clean:'Подготовка номеров',reach:'Помощь до заезда',offer:'Продление проживания',catalog:'Вместимость дома'}
export const levels16={desk:2,clean:3,reach:2,offer:3,catalog:1}
export function fresh16(run=1){return {run,rev:0,stage:0,cap:6000,autoLimit:3500,levels:{...levels16},blocked:false,extra:0,failure:false,records:{},history:[],rate:null}}
const clamp=(v,n)=>Math.max(0,Math.min(v,n))
const tariffs=[16500,21400,12800,15900,17000,23500,18700,10800,24200,14800,11500,13800]
export function twin16(shift,x){
 const days=Array.from({length:7},(_,i)=>plus(shift.observed,i))
 const rooms=shift.categories.flatMap((cat,k)=>Array.from({length:6},(_,n)=>({cat,k,id:(k+1)*100+n+1,price:tariffs[k],cells:Array(7).fill(null)})))
 const guests=[]
 const add=(room,d,n,id,paid,bot)=>{
  const b={id,d,n,room:room.id,k:room.k,paid,bot,price:room.price,arrival:days[d]}
  for(let i=Math.max(0,d);i<Math.min(7,d+n);i++)room.cells[i]=b
  if(d>=0)guests.push(b)
 }
 // One synthetic room per arrival. No personal data is used.
 rooms.slice(0,Math.min(rooms.length,Math.max(0,shift.inhouse-shift.arrivals))).forEach((room,i)=>add(room,-1,2+i%3,'S'+(i+1),true,false))
 const rows=days.map((date,d)=>{
  const r=shift.cohorts.find(row=>row.date===date)
  if(!r)return {date,count:0,turns:0,missing:true}
  const count=Math.max(r.bot,r.count+(d===5?x.extra:0))
  const free=rooms.filter(room=>!room.cells[d]).sort((a,b)=>(a.id*73+d*17)%157-(b.id*73+d*17)%157)
  for(let k=0;k<Math.min(count,free.length);k++)add(free[k],d,1+(d+k)%3,'B'+(d+1)+'-'+String(k+1).padStart(2,'0'),k<r.paid,k<r.bot)
  return {date,count,excess:Math.max(0,count-free.length),turns:d?rooms.filter(z=>z.cells[d-1]&&z.cells[d-1]!==z.cells[d]).length:shift.departures}
 })
 const open=rooms.flatMap(room=>room.cells.flatMap((b,d)=>!b&&room.cells[d-1]&&room.cells[d-1].d>=0&&!room.cat.check?[{day:d,room:room.id,id:room.cells[d-1].id,price:room.price}]:[]))
 const peak=rows.reduce((a,b)=>a.count>b.count?a:b)
 const booked=rooms.flatMap(z=>z.cells.filter(Boolean))
 return {days,rooms,guests,rows,open,peak,sold:booked.length,nominal:booked.reduce((n,b)=>n+b.price,0),incomplete:rows.some(r=>r.excess||r.missing)}
}
// Fit on four synthetic cohorts per price, evaluate on a fifth unseen cohort.
export function rates16(open,organic=7){
 const grid=[0,5,10,15,20].map((rate,i)=>{
  const sample=[[6,7,8,7,9],[10,11,12,11,10],[16,18,19,19,17],[24,26,25,25,23],[26,28,27,27,30]][i]
  const historic=sample.slice(0,4).reduce((a,b)=>a+b)/400
  const share=organic===7?historic:organic/100+(historic-.07)*Math.max(0,(38-organic)/31)
  const nights=Math.round(open.length*share)
  const margin=(n,p)=>open.slice(0,n).reduce((v,o)=>v+Math.round(o.price*(1-p/100))-4500,0)
  const base=Math.round(open.length*organic/100)
  const net=rate?margin(nights,rate)-margin(base,0):0
  return {rate,share,nights,base,net,error:Math.abs(historic*100-sample[4]),sample,low:margin(Math.round(open.length*share*.7),rate)-margin(base,0),high:margin(Math.round(open.length*share*1.3),rate)-margin(base,0)}
 })
 return {grid,best:grid.filter(z=>z.rate<=15).reduce((a,b)=>a.net>=b.net?a:b),mae:grid.reduce((a,b)=>a+b.error,0)/grid.length}
}
export function audience16(twin,price){
 const candidates=twin.guests.filter(b=>!b.bot)
 return candidates.map((b,i)=>{
  const reason=i%9===0?'Нет согласия':i%13===0?'Повтор':i%17===0?'Нет канала':''
  const sent=!reason,active=sent&&((i*37+3)%100)<34
  const value=active&&i%5!==1,newUser=active&&i%4!==0
  const bought=value&&i%3===0,partner=bought&&i%2===0
  const pay=bought?(partner?10000:price):0
  const attribution=partner&&newUser
  return {...b,reason,sent,active,value,newUser,bought,partner,pay,attribution,fee:attribution?500:0,
   service:!value?'':partner?'Экскурсия':bought?'Завтрак':i%2?'Маршрут':'Время заезда',
   d7:newUser&&value&&i%7!==0,d30:newUser&&value&&i%7!==0&&i%5===0,d90:newUser&&value&&i%7!==0&&i%5===0&&i%3===0}
 })
}
const sum=(list,f)=>list.reduce((v,r)=>v+f(r),0)
export function inspect16(x,shift,price){
 const t=twin16(shift,x),audience=audience16(t,price),rates=rates16(t.open)
 const offer=rates.grid.find(z=>z.rate===x.rate)||rates.best
 const extra=sum(t.rows,r=>Math.max(0,r.count*20-480))
 const clean=sum(t.rows,r=>Math.max(0,r.turns*40-960))
 const vendor=clean>390||x.failure&&clean>300?'Подрядчик':!x.failure&&clean>60?'Робот и бригада':'Дежурная смена'
 const cleaning=vendor==='Подрядчик'?Math.ceil(clean*950/60):vendor==='Робот и бригада'?600+Math.max(0,clean-90)*10:clean*10
 const sent=audience.filter(b=>b.sent).length,active=audience.filter(b=>b.active).length
 const tasks=[
  {id:'desk',owner:'Ресепшен',priority:extra?90:44,tool:'PMS · планировщик смен',cost:extra*10,title:extra?'Усилить стойку на '+extra+' мин':'Перераспределить часы стойки',text:'Пик '+short(t.peak.date)+' · '+t.peak.count+' заездов. Заложено 20 мин на бронь и 480 мин в день. Резерв по 600 ₽/ч.',result:'Смена обновлена · '+extra+' дополнительных минут',tab:3},
  {id:'clean',owner:'Хаускипинг',priority:x.failure?98:85,tool:vendor,cost:cleaning,title:'Подготовить номера к заездам',text:sum(t.rows,r=>r.turns)+' выездов за неделю. Дефицит '+clean+' мин. '+(x.failure?'Робот недоступен. Выбран резервный подрядчик.':'Выбран вариант «'+vendor+'».'),result:'Закрыто '+clean+' мин дефицита · '+vendor,tab:3},
  {id:'catalog',owner:'Ресепшен',priority:74,tool:'CMS · проверка данных',cost:0,title:'Уточнить вместимость «Дубль Хаус»',text:'В описании три места, в поле вместимости четыре. Исключил категорию из предложений продления до проверки.',result:'В модели подтверждены три места. Правка CMS не публиковалась.',tab:1},
  {id:'reach',owner:'Консьерж',priority:65,tool:'8ty Connect · сообщения',cost:sent*5,title:'Предложить помощь до заезда',text:sent+' из '+audience.length+' кандидатов прошли тестовые проверки. Один контакт на бронь, 5 ₽ за сообщение. При конверсии 34% ожидаю '+Math.round(sent*.34)+' активаций. Реальная рассылка выключена.',result:active+' активаций · '+audience.filter(b=>b.value).length+' первых задач',tab:2},
  {id:'offer',owner:'Продажи',priority:55,tool:'PMS · прямой тариф',cost:0,title:offer.net>0?'Предложить продление со скидкой '+offer.rate+'%':'Оставить прямой тариф',text:t.open.length+' свободных ночей после выезда. Ожидается '+offer.nights+' продлений. Ограничение скидки 15%.',result:offer.rate?'Принято '+Math.max(0,offer.nights-1)+' продлений':'Сохранён базовый тариф',tab:1}
 ]
 const reserved=sum(Object.values(x.records).filter(r=>r.status==='reserved'),r=>r.cost)
 const spent=sum(Object.values(x.records).filter(r=>r.status==='done'),r=>r.cost)
 const balance=x.cap-reserved-spent
 for(const q of tasks){
  q.level=x.levels[q.id];q.status=x.records[q.id]?.status||'new'
  q.stop=x.blocked||t.incomplete?'Сверка PMS':q.cost>balance?'Недостаточно бюджета':q.id==='offer'&&offer.rate>15?'Лимит скидки 15%':q.id==='reach'&&!price?'Уточните цену завтрака':''
 }
 const pending=tasks.filter(q=>q.status==='new').sort((a,b)=>b.priority-a.priority)
 return {t,audience,rates,offer,extra,clean,cleaning,sent,active,tasks,pending,reserved,spent,balance}
}
export function event16(x,action,shift,price,rev=x.rev){
 if(x.rev!==rev)return x
 const a=inspect16(x,shift,price)
 const z={...x,rev:x.rev+1,records:{...x.records},history:[...x.history]}
 const log=(id,text,cost=0)=>z.history.unshift({id,text,cost,stage:z.stage,seq:z.history.length+1})
 const update=(q,status,label)=>{z.records[q.id]={status,cost:q.cost,tool:q.tool,level:q.level,actor:z.records[q.id]?.actor||(key==='auto'?'agent':key==='delegate'?'staff':'owner')};log(q.id,label,status==='done'?-q.cost:0)}
 const clear=(id)=>{if(z.records[id]){delete z.records[id];log(id,'Условия изменились · резерв освобождён')}}
 const q=a.tasks.find(y=>y.id===action.id)
 const key=action.type
 if(key==='accept'&&!x.blocked&&q?.id==='catalog'&&q.status==='team'){
  update(q,'done','Ресепшен · результат принят в Cowork')
 }else if(key==='next'){
  if(z.stage>=4||z.blocked||a.t.incomplete||z.stage===0&&a.pending.length)return x
  z.stage++
  for(const item of a.tasks)if(item.status==='reserved'&&z.stage>=(['desk','catalog','reach'].includes(item.id)?1:2))update(item,'done',item.result)
  log('day',stages16[z.stage])
 }else if(key==='pms'&&x.stage<3){
  z.blocked=!x.blocked;log('day',z.blocked?'PMS недоступна · исполнение остановлено':'PMS сверена · работа продолжена')
 }else if(x.stage||x.blocked)return x
 else if(key==='rush'){
  z.extra=x.extra?0:6
  for(const id of ['desk','clean','reach','offer'])clear(id)
  log('day',z.extra?'Добавлено шесть заездов':'Возврат к исходным заездам')
 }else if(key==='robot'){
  z.failure=!x.failure;clear('clean');log('clean',z.failure?'Робот не ответил':'Робот доступен')
 }else if(key==='rate'&&[0,5,10,15,20].includes(action.value)){
  z.rate=action.value;clear('offer');log('offer','Новая скидка '+action.value+'%')
 }else if(key==='budget'&&[1000,3000,6000,12000].includes(action.value)&&action.value>=a.reserved){
  z.cap=action.value;log('day','Бюджет на неделю '+z.cap+' ₽')
 }else if(key==='level'&&q&&q.status==='new'&&[1,2,3].includes(action.value)&&q.id!=='catalog'){
  z.levels={...x.levels,[q.id]:action.value};log(q.id,'Режим L'+action.value)
 }else if(key==='approve'&&q?.status==='new'&&!q.stop&&q.level!==1&&q.id!=='catalog')update(q,'reserved','Подтверждено · резерв '+q.cost+' ₽')
 else if(key==='skip'&&q?.status==='new')update(q,'skipped','Отклонено управляющим')
 else if(key==='delegate'&&q?.id==='catalog'&&q.status==='new'&&!q.stop)update(q,'team','Назначено в Cowork')
 else if(key==='reopen'&&q&&['skipped','reserved'].includes(q.status)){clear(q.id);z.levels={...x.levels,[q.id]:2}}
 else if(key==='batch'){
  const group=a.pending.filter(item=>item.id!=='catalog'&&item.level>1&&!item.stop)
  if(!group.length||sum(group,b=>b.cost)>a.balance)return x
  for(const item of group)update(item,'reserved','Подтверждено в плане · '+item.cost+' ₽')
 }
 else if(key==='auto'){
  let left=a.balance,changed=false
  for(const item of a.pending)if(!item.stop&&item.level===3&&item.cost<=Math.min(left,x.autoLimit)&&item.id!=='catalog'){
    update(item,'reserved','Правило L3 · резерв '+item.cost+' ₽');left-=item.cost;changed=true
  }
  if(!changed)return x
 }else return x
 return z
}
export function close16(x,a){
 const isDone=k=>x.records[k]?.status==='done'
 const sent=isDone('reach')?a.audience.filter(r=>r.sent):[]
 const active=sent.filter(r=>r.active),fresh=active.filter(r=>r.newUser)
 const orders=x.stage>=2?active.filter(r=>r.bought):[]
 const refunded=x.stage>=3?orders.find(r=>r.partner&&r.attribution):null
 const actual=orders.filter(r=>r.id!==refunded?.id)
 const money=actual.filter(r=>!r.partner)
 const partners=actual.filter(r=>r.partner)
 const sales=sum(money,r=>r.pay),foodCost=Math.round(sales*.4),reward=sum(partners,r=>r.fee)
 const tools=sent.length*2+active.length*40
 const channel=sent.length*5,commission=partners.length*1500
 const cost=a.spent-channel
 const n=isDone('offer')&&a.offer.rate>0?Math.max(0,a.offer.nights-1):0
 const stays=a.t.open.slice(0,n).map(r=>({...r,paid:Math.round(r.price*(100-a.offer.rate)/100)}))
 const rows=a.t.rows.map(r=>({...r}))
 for(const stay of stays){
  rows[stay.day].turns--
  if(rows[stay.day+1])rows[stay.day+1].turns++
 }
 const revised=sum(rows,r=>Math.max(0,r.turns*40-960))
 const newContribution=sum(partners.filter(r=>r.newUser),r=>1500-r.fee)+fresh.length*(5-2-40)
 const base=n?sum(a.t.open.slice(0,a.offer.base),r=>r.price-4500):0
 const receipts=sum(stays,r=>r.paid)
 const lift=receipts-n*4500-base
 const hotel=lift+sales-foodCost+reward-a.spent
 const platform=commission+channel-reward-tools
 const count=k=>fresh.filter(b=>b[k]).length
 const future=x.stage===4?(count('d7')+count('d30')+count('d90'))*160:0
 const lines=[
  ['offer','Оплаты продлений',receipts,0],['offer','Обслуживание продлений',-4500*n,0],['offer','Маржа без акции',-base,0],
  ['reach','Завтраки за вычетом возвратов',sales,0],['reach','Кухня · 40% продаж',-foodCost,0],
  ['reach','Комиссии за экскурсии',0,commission],['reach','Вознаграждение отелю',reward,-reward],
  ['reach','Плата за контакты',-channel,channel],['reach','ИИ и доставка',0,-tools],
  ...['desk','clean'].map(k=>[k,names16[k],isDone(k)?-x.records[k].cost:0,0])]
 return {rows,revised,newContribution,sent,active,fresh,orders,refunded,actual,partners,money,sales,foodCost,reward,tools,channel,commission,cost,stays,base,receipts,lift,hotel,platform,lines,future,
  first:active.filter(b=>b.value).length,d7:count('d7'),d30:count('d30'),d90:count('d90'),cac:fresh.length?(tools+reward)/fresh.length:null}
}
export const phase16={new:'Нужно решение',team:'В Cowork',reserved:'В плане',done:'Выполнено',skipped:'Пропущено'}
export function briefing16(x,a,v){
 if(x.blocked||a.t.incomplete)return ['Исполнение приостановлено','Не удалось подтвердить остатки. Резерв сохранён. После восстановления сверю статусы перед повтором.']
 if(x.stage===4&&!v.fresh.length)return ['Новых активаций нет','Удержание и стоимость привлечения на гостя рассчитать нельзя. Проверьте охват и условия отправки.']
 if(x.stage===4)return ['Повторная активность через 90 дней',v.d90+' из '+v.fresh.length+' новых гостей вернулись к 90-му дню. Выручка следующей поездки не включена в итог отеля.']
 if(x.stage===3)return ['Смена сверена',v.refunded?'Возврат по '+v.refunded.id+' учтён. Комиссия и доля отеля пересчитаны.':'Исполнение сопоставлено с журналом. Пропущенные решения исключены.']
 if(x.stage===2)return ['Заказы исполнены','Завтраков — '+v.money.length+', экскурсий — '+v.partners.length+', продлений — '+v.stays.length+'. Следующий шаг — сверка оплат и возвратов.']
 if(x.stage===1)return ['Заезды обработаны','Активировались '+v.active.length+' гостей, первые задачи решены у '+v.first+'. Проверю доступность и сопоставлю заказы с бронями.']
 if(!a.pending.length)return ['План готов к исполнению','Правила и лимиты проверены. Перейдите к заездам, чтобы увидеть результат работы агента.']
 const q=a.pending[0]
 if(q.stop)return [q.stop,q.title+'. Уточните условия или пропустите решение.']
 return [q.title,q.text]
}
