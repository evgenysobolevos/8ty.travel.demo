import {weekly} from './morning.mjs'
import {evidence} from './evidence.mjs'
import {estimate} from './growth.mjs'
import {threads} from './cowork.mjs'
export const rub=x=>x.toLocaleString('ru-RU')+' ₽'
export const steps=['Назначено','В работе','На проверке','Принято']
export const stage=t=>t.closed?3:t.stage??0
export const late=(t,now)=>stage(t)<3&&!!t.deadline&&now>=t.deadline
export function transition(t,event,note,now){
 const key=stage(t)+'/'+event
 const next={'0/start':1,'1/submit':2,'2/accept':3,'2/return':1,'3/reopen':0}[key]
 if(next==null||(['submit','return'].includes(event)&&!note?.trim()))return t
 return {...t,stage:next,closed:next===3,history:[...(t.history||[]),{time:now,label:event==='return'?'На доработку':steps[next],note:note?.trim()||''}]}
}
export function priority({s,stats,shift,reports,g,queue},now){
 const r=weekly(stats,shift),p=evidence(reports?.quotes||[],s.quoteRecords),a=estimate(g)
 const tasks=threads(s).filter(c=>c.task&&!c.task.closed)
 const decisions=[]
 const add=(id,title,reason,amount,question)=>decisions.push({id,title,reason,amount,question})
 if(queue.length)add('guest',queue.some(j=>j.status==='unknown')?'Проверить статус заказа':'Ответить гостям','Демо · сначала сверьте статус',String(queue.length),'Кто ждёт ответа?')
 for(const c of tasks.filter(c=>stage(c.task)===2||late(c.task,now)).sort((a,b)=>(a.task.deadline||Infinity)-(b.task.deadline||Infinity))){
  add('case',stage(c.task)===2?'Проверить результат':'Проверить срок',c.task.owner+' · '+c.task.title,late(c.task,now)?'Просрочено':'К приёмке',c.id)
 }
 if(g.status==='unknown')add('channel','Сверить запуск','Повторный показ заблокирован','Демо','')
 if(r&&r.gap>0&&s.review?.key!==r.key)add('payments',s.inReview?.key===r.key?'Продолжить сверку':'Проверить оплаты','Разница по PMS · сроки неизвестны',rub(r.gap),'Сверь оплаты по заездам')
 if(p.open)add('sales',p.priority?'Сверить апгрейды с чеками':'Сверить продажи с чеками',p.priority?'Согласованные цены · оплата не проверена':'Осталось позиций · '+p.open,rub((p.priority||p.pending)/100),'Проверь продажи из диалогов')
 if(s.menuDraft?.length)add('menu','Проверить новый прайс','Публикация ждёт решения',String(s.menuDraft.length),'')
 if(shift?.arrivals>shift?.arrivalsInBot&&s.frontDesk?.date!==shift.observed)add('welcome','Подготовить встречу гостей','Заезды в 8ty · рассылка на паузе',shift.arrivalsInBot+' из '+shift.arrivals,'Подготовь приветствие для стойки')
 if(g.status==='draft'&&g.connected&&a.gap)add('growth','Проверить ресурс уборки','Январская акция · модель',a.gap+' мин','Хватит ли смены?')
 const hidden=[]
 const visible=decisions.filter(d=>{
  if(['guest','case','channel'].includes(d.id))return true
  const version=d.id==='payments'?r?.key:d.id==='welcome'?shift?.observed:d.id==='growth'?g.version:d.id==='menu'?JSON.stringify(s.menuDraft):p.open
  d.key=[d.id,d.amount,version].join('/')
  if(s.snooze?.[d.key]?.until>now){hidden.push(d);return false}
  return true
 })
 return {decisions:visible,hidden,tasks,p,r,lateCount:tasks.filter(c=>late(c.task,now)).length}
}
export function policy(kind,ctx,rate){
 const {s,g}=ctx
 const a=estimate(g,rate??g.rate)
 const map={
  sales:['L2 · подтверждает сотрудник','Установить сумму после возвратов'],
  payments:['L2 · подтверждает сотрудник','Отделить просрочку от будущих платежей'],
  growth:['L2 · решение владельца','Модель маржи · '+rub(a.net)],
  welcome:['L1 · без рассылки','Сохранить текст для стойки'],
  handover:['L1 · передача вручную','Подготовить текст для смены'],
  requests:['L2 · проверка статуса','Разобрать очередь без повторных заказов'],
  rules:['L1 · просмотр правил','Проверить права и лимиты'],
  guests:['L1 · без рассылки','Подготовить приглашение'],
  catalog:['L2 · подтверждение цен','Проверить изменения до публикации']}
 const [access,benefit]=map[kind]||['L1 · просмотр','Подготовить рабочую запись']
 return {access,benefit,cost:'0 ₽ · локальный расчёт',limit:s.limit,spend:kind==='growth'?a.spend:0}
}
