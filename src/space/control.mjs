import {estimate,lines as rooms,rack} from './growth.mjs'
export const start='2026-12-28'
export const plus=(date,n)=>new Date(Date.parse(date)+n*86400000).toISOString().slice(0,10)
export const last=plus(start,89)
export const short=d=>new Date(d+'T00:00:00Z').toLocaleDateString('ru-RU',{month:'short',day:'numeric',timeZone:'UTC'}).replace('.','')
export const rub=n=>Math.round(n).toLocaleString('ru-RU')+' ₽'
export const percent=(n,d)=>d?(n*100/d).toLocaleString('ru-RU',{maximumFractionDigits:1})+'%':'—'
export const demoRows=()=>[5,4,7,9,2,8,6].map((count,i)=>({date:plus(start,i),count,bot:i===2?1:0,paid:count-1}))
export function period(rows,from,to){
 if(from<start||to>last||from>to||!Number.isFinite(Date.parse(from)+Date.parse(to)))throw Error('Недопустимый период')
 const days=Array.from({length:1+(Date.parse(to)-Date.parse(from))/86400000},(_,i)=>plus(from,i))
 const list=days.map(date=>rows.find(r=>r.date===date)||{date,missing:true})
 const sum=k=>list.reduce((v,r)=>v+(r[k]??0),0)
 const missing=list.filter(r=>r.missing).length
 const max=list.reduce((a,r)=>r.missing?a:!a||a.count<r.count?r:a,null)
 return {list,days,from,to,max,missing,count:sum('count'),paid:sum('paid'),bot:sum('bot'),candidates:sum('count')-sum('bot'),scope:short(from)+(to===from?'':' — '+short(to))}
}
export const channels=[
 ['Подтверждение брони','Открыть план поездки и проверить даты',2,27],
 ['До заезда','Подобрать трансфер и подготовить номер',3,49],
 ['День заезда','Получить маршрут и время заселения',4,28],
 ['Ресепшен','Открыть личного консьержа на стойке',1,38],
 ['QR в номере','Заказать завтрак в номер',1,20],
 ['Телевизор','Выбрать услуги на экране номера',2,18],
 ['Во время отдыха','Выбрать SPA и экскурсии',3,24],
 ['После выезда','Сохранить маршрут следующей поездки',3,12]
]
export const initialReach=()=>({channel:1,pass:81,delivery:95,click:65,activate:49,value:80,use:75,buy:50,retention:33,fresh:70,share:44,margin:4800,rate:1500,reward:500,saving:0,fee:2000,ai:40,limit:2500,level:2})
const part=(n,p)=>Math.round(n*Math.max(0,Math.min(p,100))/100)
export function simulate(n,c){
 const sent=part(n,c.pass),delivered=part(sent,c.delivery),click=part(delivered,c.click),activated=part(click,c.activate),value=part(activated,c.value),usage=part(value,c.use),orders=part(usage,c.buy),repeat=part(orders,c.retention),fresh=part(activated,c.fresh)
 const partner=part(orders,c.share),attributed=Math.min(part(partner,c.fresh),fresh),own=orders-partner
 const margin=own*c.margin,commission=partner*c.rate,reward=attributed*Math.min(c.reward,c.rate),saved=value*c.saving,fee=sent?c.fee:0
 const cost=sent*channels[c.channel][2]+activated*c.ai
 const hotel=margin+reward+saved-fee,platform=commission+fee-reward-cost
 const stages=[n,sent,sent,delivered,click,activated,value,usage,orders,repeat]
 return {stages,sent,delivered,click,activated,value,usage,orders,repeat,fresh,partner,own,attributed,commission,margin,reward,saved,fee,cost,hotel,platform,cac:fresh?(cost+reward)/fresh:null}
}
export function batchKey(p,c){return JSON.stringify([p.from,p.to,p.count,p.bot,c])}
export function processBatch(o,p,event,time){
 const c=o.reach||initialReach(),m=simulate(p.candidates,c),id=batchKey(p,c)
 const old=o.batch?.id===id?o.batch:null
 if(event==='cancel'&&old&&old.phase!=='complete')return {...o,batch:null}
 if(!m.sent||p.missing||c.level===1||c.fee>c.limit||c.reward>c.rate)return o
 const phase=old?.phase
 if(event==='review'&&!phase)return {...o,batch:{id,phase:'review',time}}
 if(event==='approve'&&phase==='review'&&c.level===2)return {...o,batch:{id,phase:'approved',time}}
 if((event==='run'&&phase==='approved'&&c.level===2)||(event==='auto'&&phase==='review'&&c.level===3)){
  if((o.ledger||[]).some(e=>e.from<=p.to&&e.to>=p.from))return o
  const entry={terms:{...c},id,from:p.from,to:p.to,time,channel:c.channel,level:c.level,...m}
  return {...o,batch:{id,phase:'complete',time},ledger:[entry,...(o.ledger||[])]}
 }
 return o
}
export function cell(room,day){
 const type=rooms[room][day-11]
 let i=day-11
 while(i>0&&rooms[room][i-1]===type)i--
 const key=Number(room)*21+i
 const rate=rack[room]
 return {type,key,rate,activated:key%3===0,paid:key%4!==0,service:['Завтрак','SPA','Трансфер','Без услуг'][key%4],clean:day===11||rooms[room][day-12]!=='B'}
}
export function scenario(g,kind){
 const a=estimate({...g,quota:undefined,extra:0,labour:0,lease:0,robot:false})
 const minutes=Math.max(0,a.work-g.staff)
 const choices=[{name:'Доп. смена',extra:minutes,labour:600,robot:false},{name:'Подрядчик',extra:minutes,labour:950,robot:false},{name:'Робот',extra:Math.max(0,minutes-Math.floor(a.visits/6)*45),labour:600,robot:true,lease:1800},{name:'Сократить квоту',extra:0,labour:0,robot:false,quota:2*Math.floor(g.staff/40)},{name:'Без продвижения',rate:0,extra:0,labour:0,robot:false}]
 const choice=choices[kind]
 const model={...g,lease:0,quota:undefined,...choice}
 return {name:choice.name,model,result:estimate(model)}
}
