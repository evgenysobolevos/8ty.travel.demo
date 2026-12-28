import {threads} from './cowork.mjs'
import {evidence} from './evidence.mjs'
import {plus,short,rub,start} from './control.mjs'
import {shiftLoad} from './decisions.mjs'
export const standard={mins:20,people:2,meal:65,staff:480}
export const defaultPolicy={level:2,cap:1200,hour:600}
export function runShift(shift,o={},role='owner'){
 const cfg={...defaultPolicy,...o.guard},work=o.workload||standard
 const startDay=shift.observed||start
 const scenario=o.situation||'base'
 const expected=Array.from({length:7},(_,i)=>plus(startDay,i))
 const items=expected.map(date=>shift.cohorts?.filter(x=>x.date===date)||[])
 const valid=items.every(xs=>xs.length===1&&['count','paid','bot'].every(k=>Number.isSafeInteger(xs[0][k])&&xs[0][k]>=0&&xs[0][k]<=xs[0].count))
 const invalid=!valid||scenario==='offline'||!work.mins||!work.people||!cfg.hour
 const peak=valid?items.map(xs=>xs[0]).reduce((a,r)=>r.count>a.count?r:a):null
 const days=invalid?[]:items.map(([r])=>{
  const delta=r.date!==peak.date?0:scenario==='rush'?6:scenario==='cancel'?-Math.min(6,r.count):0
  const count=r.count+delta
  const before=shiftLoad(count,work),extra=before.deficit
  const after=shiftLoad(count,{...work,staff:work.staff+extra,flex:true})
  const previous=shift.prior?.find(x=>x.date===r.date)
  return {date:r.date,count,base:r.count,paid:r.paid,bot:r.bot,delta,change:previous?r.count-previous.count:null,extra,minutes:work.mins*count,cost:Math.ceil(extra*cfg.hour/60),portions:Math.round(count*work.people*work.meal/100),before,after}
 })
 const sum=k=>days.reduce((a,x)=>a+x[k],0)
 const focus=days.reduce((a,x)=>!a||x.count>a.count?x:a,null)
 const cost=sum('cost'),extra=sum('extra')
 const key=JSON.stringify([startDay,scenario,days.map(r=>[r.date,r.count,r.bot,r.paid]),work,cfg.hour,cfg.cap,cfg.level])
 const current=o.rota?.key===key?o.rota:null
 const over=cost>cfg.cap
 const state=invalid?'blocked':o.hold?'paused':current?.status==='declined'?'declined':current?.status==='applied'?'applied':cfg.level===1?'advice':role!=='owner'?'owner':over?'limit':cfg.level===3?'automatic':'review'
 return {cfg,days,focus,startDay,scenario,work,state,cost,extra,key,over,invalid,arrivals:sum('count'),bot:sum('bot'),portions:sum('portions'),current}
}
export function settleShift(s,shift,event,expected,now){
 const o=s.operations||{},r=runShift(shift,o,s.growth?.role)
 if(expected!==r.key)return s
 const auto=event==='auto'&&r.state==='automatic'
 const approve=event==='approve'&&r.state==='review'
 const undo=event==='undo'&&r.state==='applied'&&s.growth?.role!=='staff'
 const decline=event==='decline'&&['review','limit','advice'].includes(r.state)&&s.growth?.role!=='staff'
 const resume=event==='resume'&&r.state==='declined'&&s.growth?.role!=='staff'
 if(!(auto||approve||undo||decline||resume))return s
 const status=auto||approve?'applied':resume?'review':'declined'
 const text=auto?'Агент составил график по правилу':approve?'График согласован':undo?'График отозван':resume?'Возвращено на рассмотрение':'Предложение отклонено'
 const entry={key:r.key,event,time:now,status,text,cost:status==='applied'?r.cost:0,scenario:r.scenario,extra:r.extra,focus:r.focus.date,arrivals:r.arrivals,portions:r.portions}
 return {...s,operations:{...o,rota:entry,diary:[entry,...(o.diary||[])]},log:[{ref:'Смена',time:new Date(now).toISOString(),text:text+' · демо · '+short(entry.focus)+' · резерв '+rub(entry.cost)},...s.log]}
}
// Supersede stale reservations even when a temporary source failure is later reversed.
export function syncShift(s,shift,now,reports={}){
 if(!shift?.cohorts)return s
 let state=s
 const o=s.operations||{},r=runShift(shift,o,s.growth?.role)
 if(o.rota&&o.rota.key!==r.key){
  const was=o.rota.status==='applied'
  const note={...o.rota,status:'superseded',time:now,cost:0,text:was?'Изменились условия · резерв снят':'Условия обновлены',event:'expire'}
  state={...s,operations:{...o,rota:null,diary:[note,...(o.diary||[])]},log:[{ref:'Смена',text:note.text+' · демо',time:new Date(now).toISOString()},...s.log]}
 }
 const next=settleShift(state,shift,'auto',r.key,now)
 return next.operations?.patrol&&!o.hold&&!r.invalid&&s.growth?.role!=='staff'?assignChecks(next,shift,reports,now):next
}
export function estimateWeek(shift,stats){
 const rows=shift.cohorts||[],week=stats.arrival.find(r=>r.fromDate===shift.observed)
 const first=rows.filter(r=>r.date>=shift.observed&&r.date<=plus(shift.observed,6))
 const prior=shift.prior?.filter(r=>r.date>=shift.observed&&r.date<=plus(shift.observed,6))
 const total=(xs,key)=>xs.reduce((a,x)=>a+x[key],0)
 return {week,change:prior?.length===7&&first.length===7?total(first,'count')-total(prior,'count'):null,bookings:total(first,'count'),bot:total(first,'bot'),paid:total(first,'paid')}
}
export function reconcileBenefits(o,g){
 const settled=Object.entries(o.outcomes||{}).filter(([id])=>o.ledger?.some(x=>x.id===id))
 const promos=g.events.filter(x=>x.stay&&x.status==='closed')
 const activated=o.ledger||[]
 return {n:settled.length,hotel:settled.reduce((a,[,x])=>a+x.amount,0),minutes:settled.reduce((a,[,x])=>a+x.minutes,0),
  campaigns:promos.length,stay:promos.reduce((a,x)=>a+x.stay.net,0),orders:activated.reduce((a,x)=>a+x.orders,0),
  fresh:activated.reduce((a,x)=>a+x.fresh,0),platform:activated.reduce((a,x)=>a+x.platform,0),cost:activated.reduce((a,x)=>a+x.cost,0)}
}

export function checks(s,shift,reports){
 const v=evidence(reports?.quotes||[],s.quoteRecords),items=[]
 const conflict=shift.categories?.find(row=>row.check)
 if(conflict)items.push({slug:'capacity',title:'Проверить вместимость · '+conflict.name,owner:'Ресепшен',body:'В карточке до '+conflict.capacity+' гостей, в описании до трёх. Уточнить дополнительное место и приложить подтверждение до предложения гостю.',tab:1})
 if(v.open)items.push({slug:'payments',title:'Сверить продажи из диалогов',owner:'Бухгалтер',body:'Открыто позиций — '+v.open+' на '+rub(v.pending/100)+'. Сопоставьте с чеками, возвратами и оказанными услугами. Не засчитывайте согласие как оплату.',tab:0})
 return items.map(x=>({...x,id:'ops-'+shift.observed+'-'+x.slug}))
}
export function assignChecks(s,shift,reports,now){
 const all=threads(s),added=checks(s,shift,reports).filter(x=>!all.some(c=>c.id===x.id)).map(x=>({
  id:x.id,title:x.title,kind:x.slug==='payments'?'sales':'general',opsTab:x.tab,opsReport:x.body,
  time:now,done:false,turns:[[x.title,x.body,11,'Вернуться в операции',null,now]],
  task:{title:x.title,owner:x.owner,stage:0,closed:false,deadline:now+7200000,due:'Через 2 часа',history:[{time:now,label:'Назначено агентом',note:x.owner+' · без отправки'}]}
 }))
 if(!added.length)return s
 return {...s,currentCase:s.currentCase===undefined?all[0]?.id??null:s.currentCase,cases:[...added,...all],
  log:[...added.map(x=>({ref:'Операции',time:new Date(now).toISOString(),text:'Поручение агента · '+x.title})),...s.log]}
}
