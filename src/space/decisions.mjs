import {estimate,lines,weekDays,blocks} from './growth.mjs'
import {simulate,channels} from './control.mjs'
export function pricing(g){
 const options=[0,5,10,15,20].map(rate=>{
  const model={...g,rate}
  const a=estimate(model)
  const low=estimate({...model,demand:Math.floor(g.demand*.65)})
  const high=estimate({...model,demand:Math.ceil(g.demand*1.35)})
  const extraCost=Math.round(a.gap*(g.labour||600)/60)
  return {...a,rate,low:low.net-Math.round(low.gap*(g.labour||600)/60),high:high.net-Math.round(high.gap*(g.labour||600)/60),extraCost,adjusted:a.net-extraCost,eligible:!rate||g.connected&&rate<=g.cap&&a.spend<=g.limit&&a.nights>0}
 })
 const best=options.filter(a=>a.eligible).reduce((a,b)=>a.adjusted>=b.adjusted?a:b)
 const ids=g.units||Object.keys(lines)
 const gaps=ids.flatMap(id=>g.days.filter(day=>lines[id][day-11]==='F'&&lines[id][day-12]==='B'&&lines[id][day-10]==='B').map(day=>({id,day})))
 return {options,best,gaps}
}
export function roster(g){
 const days=weekDays(g.days[0])
 return days.filter(day=>g.days.includes(day)).map(day=>{
  const states=(g.units||Object.keys(lines)).map(id=>lines[id])
  const n=type=>states.filter(line=>line[day-11]===type).length
  const arrivals=states.filter(line=>line[day-11]==='B'&&line[day-12]!=='B').length
  const turns=states.filter(line=>line[day-12]==='B'&&line[day-11]!=='B').length
  return {day,arrivals,turns,repair:n('X'),sold:n('B'),free:n('F')}
 })
}
export function life(n,terms){
 const m=simulate(n,terms)
 const minutes=m.value*(terms.minutes??8)
 const first=Math.round(m.value*m.fresh/Math.max(1,m.activated))
 const d7=Math.round(first*(terms.d7??60)/100)
 const d30=Math.round(first*(terms.d30??30)/100)
 const d90=Math.round(first*(terms.d90??15)/100)
 const cross=Math.round(d90*(terms.cross??40)/100)
 const future=(d7+d30+d90)*(terms.future??100)
 return {first,d7,d30,d90,cross,minutes,future,unit:first?Math.round((m.cost+m.reward)/first):null,ltv:m.fresh?Math.round(future/m.fresh):null}
}
export function shiftLoad(peak,v){
 const mix=[.1,.2,.4,.2,.1]
 let left=peak,cap=v.staff,queue=0
 const hours=mix.map((pct,i)=>{
  const arrivals=Math.min(left,i<4?Math.round(peak*pct):left)
  const minutes=v.flex?Math.min(cap,arrivals*v.mins):i<4?Math.floor(v.staff/5):cap
  left-=arrivals;cap-=minutes
  queue=Math.max(0,queue+arrivals*v.mins-minutes)
  return {hour:13+i,arrivals,minutes,queue}
 })
 return {hours,deficit:Math.max(0,peak*v.mins-v.staff),maxQueue:Math.max(...hours.map(x=>x.queue))}
}
export function resolveAction(ctx,k,level){
 const {g,m,reach:c,p,o}=ctx
 const issues=[]
 if(k==='campaign')issues.push(...blocks(g),...(g.status!=='draft'?['Уже в работе']:[]))
 if(k==='invite'){
  if(!m.sent||p.missing)issues.push('Проверьте аудиторию и полноту дат')
  if(c.fee>c.limit||c.reward>c.rate)issues.push('Проверьте бюджет и комиссию')
  if(o.ledger?.some(e=>e.from<=p.to&&e.to>=p.from))issues.push('Есть запуск за эти даты')
 }
 if(['staff','food'].includes(k)&&(!p.max||p.missing))issues.push('Нужны полные даты')
 if(k==='service'&&!estimate(g).sold)issues.push('Нет занятых ночей')
 if(k==='robot'&&!estimate(g).visits)issues.push('Нет дополнительных уборок')
 if(level===3&&g.role!=='owner')issues.push('Правило утверждает владелец')
 return issues
}
export function channelsFor(n,c){
 return channels.map(([label,benefit,price,activate],i)=>({label,benefit,price,i,...simulate(n,{...c,channel:i,activate:i===c.channel?c.activate:activate})}))
}
export function reconcile(entry,values){
 const {own,partner,refunds,minutes}=values
 if([own,partner,refunds,minutes].some(v=>!Number.isSafeInteger(v)||v<0)||own+partner>entry.sent||refunds>own)return null
 const t=entry.terms
 const amount=(own-refunds)*t.margin+partner*t.reward-entry.fee
 return {...values,amount,delta:amount-(entry.hotel-entry.saved)}
}

export function evaluateStay(g,actual){
 const a=estimate(g)
 const {sold,baseline,returned,expense}=actual
 if(g.status!=='closed'||[sold,baseline,returned,expense].some(x=>!Number.isSafeInteger(x)||x<0)||sold>a.free||baseline>a.free||returned>sold||expense>1e8)return null
 const kept=sold-returned
 const net=kept*(a.price-4500)-baseline*(a.rackRate-4500)-a.spend-expense
 return {net,delta:net-a.net,kept,baseline,expense,returned,sold}
}

export function prepareOffer(g){
 if(g.status!=='draft'||!g.connected)return null
 const {best}=pricing(g)
 if(!best.rate||best.adjusted<=0)return null
 const rate=best.rate
 // Reprice the complete reserve, including any previously selected free minutes.
 const model={...g,rate,labour:g.labour||600,extra:0}
 const base=estimate(model)
 model.extra=base.gap
 const result=estimate(model)
 if(blocks(model).length)return null
 return {model,result}
}
