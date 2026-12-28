import {plus,short,rub} from './control.mjs'
export const stages20=['Предложение','Кампания','Закупка','Обслуживание','Сверка']
export const channels20={none:'Без кампании',direct:'Прямой канал',premium:'СберПремьер'}
export const defaults20={discount:15,limit:60000,target:48,boost:0,stock:60,robot:true,channel:'auto',buyAuto:true,serviceAuto:true}
export const fresh20=()=>({week:0,seq:0,stage:0,config:{...defaults20},history:[],events:[],chat:[],hold:false})
const sum=a=>a.reduce((x,y)=>x+y,0)
const clamp=(x,lo,hi)=>Math.min(hi,Math.max(lo,x))
const round=Math.round
const pct=(x,y)=>round(100*x/y)
export function periods20(stats,shift){
 const rows=stats.arrival||[]
 return [14,21,28].map(offset=>{
  const date=plus(shift.observed,offset),row=rows.find(r=>r.fromDate===date)
  if(!row||!Number.isFinite(row.bookings))return null
  const days=Array.from({length:7},(_,i)=>plus(date,i))
  return {date,days,label:short(date)+' – '+short(days[6]),pms:row.bookings,total:row.totalRub,
   weights:days.map(d=>shift.cohorts.find(t=>t.date===d)?.count??null)}
 }).filter(Boolean)
}
// A posterior is carried only to later periods, never back into settled weeks.
export function prior20(history,channel,discount){
 const baseline=channel==='premium'?.064:.038
 const multiplier=d=>.45+d*.055
 const seen=history.filter(h=>h.channel===channel&&h.impressions>0)
 const exposure=sum(seen.map(h=>h.impressions*multiplier(h.discount)))
 const successes=sum(seen.map(h=>h.responses))
 const rate=(baseline*200+successes)/(200+exposure)
 return {rate:clamp(rate*multiplier(discount),0,.3),seen:seen.length,successes,exposure}
}
function spread(n,weights,limits){
 const list=weights.map(()=>0)
 for(let j=0;j<n;j++){
  const i=list.reduce((best,c,i)=>c>=limits[i]?best:best<0||weights[i]/(c+1)>weights[best]/(list[best]+1)?i:best,-1)
  if(i<0)break
  list[i]++
 }
 return list
}
export function base20(row,c){
 const planned=row.pms+c.boost
 const nights=Math.min(504,planned*2+Math.max(0,round((row.pms*.7)+36)))
 const usual=spread(nights,row.weights.map(w=>(w??2)+2),Array(7).fill(72))
 return {usual,nights,planned,eligible:row.weights.map(w=>w!=null),adr:round(row.total/Math.max(1,row.pms)/2)}
}
export function operations20(base,c,extra){
 const added=spread(extra*2,base.usual.map(v=>73-v),base.usual.map(v=>72-v))
 const daily=base.usual.map((v,i)=>v+added[i]),nights=sum(daily)
 const portions=Math.ceil(nights*1.25*1.08)
 const packs=Math.ceil(Math.max(0,portions-c.stock)/10)
 const goods=packs*740
 const cleaning=daily.map(n=>Math.ceil(n/2)*40)
 const day=cleaning.reduce((best,n,i)=>base.eligible[i]&&(best===-1||n<cleaning[best])?i:best,-1)
 // Nominal date is Wednesday. Servicing removes 180 min of capacity.
 const labor=(index)=>sum(cleaning.map((n,i)=>Math.max(0,n-(c.robot?720:540)+(i===index?180:0))))*10
 const original=c.robot?2:-1,service=c.robot&&c.serviceAuto&&day>=0?day:original
 const before=labor(original),after=labor(service)
 return {added,daily,nights,occ:pct(nights,504),portions,packs,goods,cleaning,day:service,ideal:day,original,before,after,serviceSaving:before-after,
  robot:c.robot,peak:Math.max(...cleaning)}
}
function score(base,c,channel,discount,history,actual){
 const open=Math.floor((504-base.nights)/2)
 const seats=Math.min(open,Math.max(0,Math.ceil((504*c.target/100-base.nights)/2)))
 const audience=channel==='premium'?400:channel==='direct'?260:0
 const impressions=Math.min(audience,seats*16)
 const ads=impressions*(channel==='premium'?25:12)
 const posterior=prior20(history,channel,discount)
 const expected=round(posterior.rate*impressions)
 const replies=actual??expected,extra=Math.min(seats,replies)
 const ops=operations20(base,c,extra),without=operations20(base,c,0)
 const sales=round(extra*2*base.adr*(1-discount/100))
 const displacement=round(Math.min(base.planned,extra)*.18*2*base.adr*discount/100)
 const variable=extra*2*3100
 const stockDelta=ops.goods-without.goods
 const labor=ops.after-without.after
 const net=sales-variable-ads-stockDelta-labor-displacement
 const cap=ads+ops.goods+ops.after
 const worst=operations20(base,{...c,serviceAuto:false},Math.min(seats,impressions))
 const risk=ads+worst.goods+worst.after
 const reason=c.robot&&c.serviceAuto&&ops.ideal<0?'Нет дневных данных для автоматического ТО. Переключите график на ручное согласование.':channel!=='none'&&!seats?'Цель уже достигнута':discount>c.discount?'Выше лимита скидки':risk>c.limit?'Превышен бюджет':channel!=='none'&&net<=0?'Нет прироста маржи':''
 return {channel,discount,impressions,posterior,ads,expected,replies,extra,ops,without,sales,variable,displacement,stockDelta,labor,net,cap,risk,reason,seats}
}
export function plan20(state,periods){
 const row=periods[state.week]
 if(!row)return null
 const c=state.config,base=base20(row,c)
 const history=state.history.filter(h=>h.date<row.date)
 const options=[['none',0],['direct',5],['direct',10],['premium',10],['premium',15],['premium',20]].map(([k,d])=>score(base,c,k,d,history))
 const ranked=options.filter(p=>!p.reason&&(c.channel==='auto'||c.channel===p.channel)).sort((a,b)=>b.net-a.net||a.cap-b.cap)
 const pick=ranked[0]||options[0]
 const locked=state.locked
 const chosen=locked?options.find(o=>o.channel===locked.channel&&o.discount===locked.discount):pick
 const actual=state.responses==null?null:score(base,c,chosen.channel,chosen.discount,history,state.responses)
 const current=actual||chosen
 const why=chosen.reason||(!ranked.length?'Выбранный канал недоступен. Проверьте вариант без кампании.':chosen.channel==='none'?base.nights>=504*c.target/100?'Цель по загрузке уже выполнена.':'Сохраняю прямой тариф.':'Выбран лучший вклад при заданных ограничениях.')
 const spent=(state.stage>=2?chosen.ads:0)+(state.stage>=3?current.ops.goods:0)+(state.stage>=4?current.ops.after:0)
 const reserve=locked&&state.stage<4?Math.max(0,chosen.risk-spent):0
 return {row,base,options,ranked,chosen,current,actual,spent,reserve,why,blocked:!!chosen.reason||(!ranked.length&&c.channel!=='auto'),c}
}
export function validate20(c){
 return ['auto','none','direct','premium'].includes(c.channel)&&[0,5,10,15,20].includes(c.discount)&&['buyAuto','serviceAuto','robot'].every(k=>typeof c[k]==='boolean')&&Object.entries({target:[20,90],limit:[0,300000],stock:[0,600],boost:[0,150]}).every(([k,[lo,hi]])=>Number.isInteger(c[k])&&c[k]>=lo&&c[k]<=hi)
}
export function advance20(state,periods,action,now=Date.now()){
 if(action.seq!==state.seq||action.auto&& !['respond','service','purchase'].includes(action.type))return state
 const p=plan20(state,periods)
 if(!p)return state
 const {type}=action,{chosen:t,current:r,c}=p
 const n={...state,seq:state.seq+1,at:now,events:[...state.events]}
 const add=(text,amount=0)=>n.events.unshift({text,amount,stage:n.stage,week:n.week,now,seq:n.seq})
 if(type==='hold'&&state.stage>0&&state.stage<4){n.hold=!state.hold;add(n.hold?'План приостановлен':'Исполнение возобновлено');return n}
 if(type==='withdraw'&&state.stage===1){
  n.stage=0;n.locked=null;n.hold=false;add('Остановил кампанию до отправки. Резерв снят.');return n
 }
 if(state.hold)return state
 if(type==='configure'&&!state.stage&&validate20(action.value)){
  n.config={...action.value}
  const choice=plan20(n,periods).chosen
  add('Пересчёт · '+channels20[choice.channel]+' · '+t.ops.occ+'% → '+choice.ops.occ+'% · закупка '+t.ops.packs+' → '+choice.ops.packs+' уп.')
 }else if(type==='approve'&&!state.stage&&!p.blocked&&!action.auto){
  n.stage=1;n.locked={channel:t.channel,discount:t.discount}
  add('Согласовано · '+channels20[t.channel]+' · резерв до '+rub(t.risk))
 }else if(type==='respond'&&state.stage===1){
  // Synthetic outcomes are independent of the estimate used for selection.
  const rate=t.channel==='premium'?[.039,.044,.049][state.week]:[.053,.046,.048][state.week]
  const responses=action.value??round(rate*t.impressions*(.45+.055*t.discount))
  if(!Number.isInteger(responses)||responses<0||responses>t.impressions)return state
  n.responses=responses;n.stage=2
  const next=plan20(n,periods).current
  add('Отклики '+responses+' · брони '+next.extra+' вместо '+t.extra+' · закупка '+t.ops.packs+' → '+next.ops.packs+' уп.',-t.ads)
 }else if(type==='purchase'&&state.stage===2&&(!action.auto||c.buyAuto)&&r.cap<=c.limit){
  n.stage=3;add((action.auto?'L3':'Управляющий')+' · закуплено '+r.ops.packs+' уп. на '+r.ops.portions+' порций',-r.ops.goods)
 }else if(type==='service'&&state.stage===3&&(!action.auto||c.serviceAuto)){
  n.stage=4
  add((!c.robot?'Ручная уборка':'ТО · '+short(p.row.days[r.ops.day]))+' · смены пересчитаны',-r.ops.after)
  n.history=[...state.history,{date:p.row.date,label:p.row.label,channel:t.channel,discount:t.discount,impressions:t.impressions,responses:state.responses,extra:r.extra,expected:t.extra,expectedGoods:t.ops.goods,net:r.net,forecast:t.net,spent:r.cap,ops:r.ops,forecastRate:t.posterior.rate,config:{...c},summary:r}]
  add('Сверено · вклад кампании '+rub(r.net))
 }else if(type==='next'&&state.stage===4&&state.week+1<periods.length){
  n.week++;n.stage=0;n.locked=null;n.responses=null
  n.config={...c,boost:0,stock:Math.max(0,c.stock+r.ops.packs*10-r.ops.portions)}
  add('Учёл остаток кухни и обновил прогноз отклика')
 }else return state
 return n
}
