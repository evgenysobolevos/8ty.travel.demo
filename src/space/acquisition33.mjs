// Campaign engine. Inventory, permission checks, operating costs and spending belong to the hotel twin.
export function makeAcquisition({day,cash,rate,total,seq,clamp,noise,calendar,names,resources,ledger,forecast,attribution,inputOK,note}){
 const channels=[
  {id:'club',title:'Своя база',who:'Бывшие гости с согласием',reach:120,fee:0,cost:900,p:.62,organic:.36,limit:2,newGuest:false},
  {id:'travel',title:'8ty Travel',who:'Планируют поездку на Алтай',reach:460,fee:4,cost:2100,p:.63,organic:.16,limit:6,newGuest:true},
  {id:'premium',title:'Сбер Премьер',who:'Новые гости с премиальным статусом',reach:900,fee:0,cost:3400,p:.57,organic:.12,limit:5,newGuest:true},
  {id:'partner',title:'Партнёры',who:'Клиенты местных гидов',reach:180,fee:8,cost:1400,p:.46,organic:.19,limit:4,newGuest:true},
  {id:'ota',title:'Отелло',who:'Ищут отели в регионе',reach:670,fee:18,cost:1100,p:.56,organic:.34,limit:5,newGuest:true}
 ]
 const defaults=s=>({from:Math.max(21,s.day+4),length:28,budget:30000,target:250000,discount:5,channels:channels.map(x=>x.id)})
 const check=(s,f)=>{
  if(!f||![f.from,f.length,f.budget,f.target,f.discount].every(Number.isSafeInteger)||f.from<s.day+2||f.from+f.length>s.day+91||![7,14,28].includes(f.length)||f.budget<0||f.budget>1000000||f.target<1||f.target>10000000||![0,5,10,15].includes(f.discount)||!Array.isArray(f.channels)||!f.channels.length||f.channels.some(k=>!channels.some(c=>c.id===k)))throw Error('Проверьте даты, сумму и каналы. Начало минимум через два дня, конец в пределах 90 ночей.')
 }
 function result(s,c=s.acquisition){
  const waves=c?.waves||[],orders=s.orders.filter(o=>c&&o.campaign===c.id)
  const valid=orders.filter(o=>!o.cancelled),spent=total(waves,w=>w.cost)
  const closed=valid.filter(o=>o.out<=s.day)
  const a=attribution(s)
  const shared=total(a.closed.filter(x=>c&&x.o.campaign===c.id),x=>x.ops)
  const settled=total(closed,o=>o.value)-shared
  const baseline=total(closed,o=>o.without)
  const realized=settled-baseline-spent
  const pending=total(valid.filter(o=>o.out>s.day),o=>o.value-o.without-o.extraOps)
  const fresh=closed.filter(o=>o.isNew).length
  const newCost=total(waves.filter(w=>w.isNew),w=>w.cost)
  return {spent,orders,closed,valid,shared,baseline,settled,realized,pending,fresh,newCost,net:realized+pending,cac:fresh?Math.round(newCost/fresh):null,romi:spent&&closed.length?Math.round(100*realized/spent):null}
 }
 function periods(s,f){
  const a=forecast(s,Math.max(1,f.from+f.length-s.day))
  return seq(f.length,i=>{
   const d=f.from+i,x=a[d-s.day]||{cap:0,count:0,projected:[0,0,0]}
   const held=s.active?.slots.filter(o=>o.in<=d&&o.out>d).length||0
   const gap=d<s.day+2?0:Math.max(0,x.cap-x.projected[1]-held)
   return {...x,d,gap}
  })
 }
 function windows(s,days,quota){
  const chosen=[],busy=new Set(),left=days.map(x=>x.gap)
  const base=total(resources(s),x=>x.cost)
  let running=base
  for(const [i,d] of Array.from(days.entries()).sort(([i,a],[j,b])=>b.gap-a.gap||a.d-b.d)){
   if(chosen.length>=quota)break
   if(!left[i]||!left[i+1])continue
   const room=names.findIndex((_,r)=>[d.d,d.d+1].every(z=>calendar(s,z)[r].kind==='free'&&!busy.has(r+'/'+z)&&!s.active?.slots.some(o=>o.room===r&&o.in<=z&&o.out>z)))
   if(room<0)continue
   const o={room,in:d.d,out:d.d+2,people:2,extras:[],variable:2*s.cost,rack:rate(d.d)+rate(d.d+1)}
   const work=resources(s,[...chosen,o])
   if(work.some(x=>x.d===o.out&&x.extra>90))continue
   const next=total(work,x=>x.cost)
   o.extraOps=next-running;running=next
   chosen.push(o);left[i]--;left[i+1]--
   busy.add(room+'/'+d.d);busy.add(room+'/'+(d.d+1))
  }
  return chosen
 }
 function inspect(s,f,c=null){
  const days=periods(s,f),totals=result(s,c),funds=ledger(s)
  let remaining=Math.max(0,Math.min(f.budget-totals.spent,funds.available+(c?.reserve||0)))
  const waves=c?.waves||[],rules=s.mandate&&s.mandate.end>=s.day?s.mandate.filters:{}
  if(rules.budget!=null)remaining=Math.max(0,Math.min(remaining,rules.budget-(funds.spend-s.mandate.initial)))
  const capacity=windows(s,days,4)
  const options=channels.map(ch=>{
   const hist=waves.filter(w=>w.channel===ch.id)
   const attempts=total(hist,w=>w.quota)
   const booked=totals.valid.filter(o=>o.channel===ch.id).length
   const variants=[0,5,10,15].filter(z=>z<=Math.min(s.cap,f.discount,rules.cap??20)&&(!z||!rules.fixed&&ch.id!=='ota')).map(discount=>{
    const p=clamp(.05,(ch.p*6+booked)/(6+attempts)+discount*(ch.id==='premium'?.022:ch.id==='club'?.014:.006),.94)
    const slots=capacity.map(x=>{
     const roomPrice=Math.round(x.rack*(1-discount/100)),commission=Math.round(roomPrice*ch.fee/100)
     const value=roomPrice-commission-x.variable
     const without=Math.round((x.rack-x.variable)*ch.organic)
     return {...x,roomPrice,gross:roomPrice,commission,value,without}
    }).filter(o=>o.value>o.without+o.extraOps)
    const margin=total(slots,o=>o.value-o.without-o.extraOps)
    const gain=Math.round(margin*p)-ch.cost,low=Math.round(margin*Math.max(0,p-.22))-ch.cost
    return {...ch,p,slots,discount,gain,low,attempts,booked}
   })
   const best=variants.sort((a,b)=>b.gain-a.gain)[0]
   const stop=!f.channels.includes(ch.id)?'Исключён':rules.direct&&ch.fee?'Только прямые':hist.length>=ch.limit?'Аудитория исчерпана':hist.at(-1)?.d===s.day-1?'Пауза между показами':ch.cost>remaining?'Выше остатка':!best?.slots.length?'Нет доступных пар ночей':best.low<=0?'Риск убытка':null
   return {...ch,...best,stop}
  })
  const eligible=options.filter(x=>!x.stop).sort((a,b)=>b.gain-a.gain||a.cost-b.cost)
  const best=eligible[0]
  const trouble=!inputOK(s)?'Нужна сверка PMS':s.paused?'Продвижение на паузе':s.level<2?'L1 · только анализ':s.active?'Сначала завершите кампанию тарифов':!capacity.length?'Нет свободных пар ночей сверх обычного спроса':!best?'Нет доступного канала в заданных пределах':null
  return {days,totals,remaining,options,best,trouble,gap:total(days,x=>x.gap),sold:total(days,x=>x.count),cap:total(days,x=>x.cap)}
 }
 function record(s,c,text){
  c.log.unshift({d:s.day,text});note(s,'Привлечение · '+text)
 }
 function halt(s,reason,status='paused'){
  const c=s.acquisition
  if(!c||['done','stopped'].includes(c.status))return
  c.status=status;c.reserve=0;record(s,c,reason)
 }
 function run(s,manual=false){
  const c=s.acquisition
  if(!c||!['running','watch'].includes(c.status))return
  if(c.status==='watch'){
   if(s.day>=c.f.from+c.f.length-3)return halt(s,'Период привлечения закрыт. Продолжаю сверку заездов.','done')
   const delta=c.f.target-result(s,c).net
   if(delta<=0)return
   if(s.level!==3||s.paused||!inputOK(s))return halt(s,'Повторный запуск требует проверки доступа.')
   c.status='running';record(s,c,'До цели снова не хватает '+cash(delta)+'. Пересчитываю канал и свободные даты.')
  }
  if(s.day>=c.f.from+c.f.length-3)return halt(s,'Период продаж завершён','done')
  if(c.waves.at(-1)?.d===s.day)return
  const p=inspect(s,c.f,c)
  if(p.totals.net>=c.f.target)return halt(s,'Цель по броням достигнута.','review')
  if(p.trouble){
   if(!p.best&&p.options.some(x=>x.stop==='Пауза между показами')&&inputOK(s)&&!s.paused){record(s,c,'День без показов. Не повторяю канал два дня подряд.');return}
   return halt(s,p.trouble)
  }
  if(!manual&&s.level!==3)return halt(s,'Следующий запуск требует согласования','review')
  const a=p.best,n=c.waves.length
  const id=c.id+'-'+n
  const accepted=a.slots.filter((o,i)=>(i+noise(23+s.day,channels.findIndex(x=>x.id===a.id)*7))/a.slots.length<clamp(.05,({travel:.66,club:.51,premium:.41,partner:.49,ota:.55}[a.id])+a.discount*.013,.92))
  for(const x of accepted)s.orders.push({...x,id:a.id==='ota'?'ota':a.discount?'closed'+a.discount:'direct',created:s.day,campaign:c.id,wave:id,channel:a.id,isNew:a.newGuest})
  s.debits.push({wave:id,d:s.day,value:a.cost})
  c.reserve=Math.max(0,c.reserve-a.cost)
  const clicks=Math.round(a.reach*(.045+noise(9,s.day)*.05))
  const w={id,clicks,d:s.day,channel:a.id,title:a.title,cost:a.cost,quota:a.slots.length,reach:a.reach,isNew:a.newGuest,discount:a.discount,estimate:a.gain,booked:accepted.length}
  c.waves.push(w)
  const t=result(s,c)
  record(s,c,(manual?'Согласовано':'L3')+' · '+a.title+' · '+accepted.length+' из '+a.slots.length+' броней · '+cash(a.cost)+' расходов')
  if(t.net>=c.f.target){
   if(s.level===3){c.status='watch';record(s,c,'Цель по броням достигнута. Расходы остановлены. Сохраняю резерв на случай отмен.');return}
   return halt(s,'Цель достигнута. Проверяю выезды.','review')
  }
  if(!accepted.length||t.net<0)return halt(s,'Недостаточно продаж. Снял резерв, нужна проверка.')
  if(!c.reserve&&s.level===3)return halt(s,'Бюджет исчерпан','done')
  if(s.level===2)return halt(s,'L2 · подтвердите следующую волну','review')
 }
 function act(s,e){
  let c=s.acquisition
  if(e.type==='acqStop')return halt(s,'Управляющий завершил привлечение. Брони сохранены.','stopped')
  if(e.type==='acqPause')return halt(s,'Расходы приостановлены управляющим.')
  if(e.type==='acqStart'){
   if(c&&!['done','stopped'].includes(c.status))throw Error('Сначала завершите текущее поручение.')
   check(s,e.f)
   if(c)(s.archive33??=[]).unshift(c)
   c=s.acquisition={id:'acq'+s.v,f:structuredClone(e.f),started:s.day,waves:[],log:[],reserve:0,status:'draft'}
  }else if(!c||!['review','paused'].includes(c.status))throw Error('Проверьте статус кампании.')
  if(s.archive33?.some(x=>x.waves.at(-1)?.d===s.day))throw Error('Следующий запуск доступен завтра.')
  if(c.waves.at(-1)?.d===s.day)throw Error('Одна волна в день. Перейдите к следующему дню.')
  const p=inspect(s,c.f,c)
  if(p.trouble)throw Error(p.trouble)
  if(p.totals.net>=c.f.target)throw Error('Цель уже достигнута.')
  if(p.best.id!==e.pick)throw Error('Условия изменились. Проверьте предложение ещё раз.')
  c.reserve=s.level===3?p.remaining:p.best.cost;c.status='running'
  run(s,true)
 }
 return {check,defaults,inspect,result,act,run,halt,channels}
}

