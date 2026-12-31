// Campaign engine. Inventory, permission checks, operating costs and spending belong to the hotel twin.
export function makeAcquisition({day,cash,rate,total,seq,clamp,noise,calendar,names,resources,ledger,forecast,attribution,inputOK,note,eligible,orderId,services,supply}){
 const channels=[
  {id:'club',title:'Своя база',who:'Бывшие гости с согласием',reach:120,fee:0,cost:900,p:.62,organic:.36,limit:2,newGuest:false},
  {id:'travel',title:'8ty Travel',who:'Планируют поездку на Алтай',reach:460,fee:4,cost:2100,p:.63,organic:.16,limit:6,newGuest:true},
  {id:'premium',title:'Сбер Премьер',who:'Новые гости с премиальным статусом',reach:900,fee:0,cost:3400,p:.57,organic:.12,limit:5,newGuest:true},
  {id:'partner',title:'Партнёры',who:'Клиенты местных гидов',reach:180,fee:8,cost:1400,p:.46,organic:.19,limit:4,newGuest:true},
  {id:'ota',title:'Отелло',who:'Ищут отели в регионе',reach:670,fee:18,cost:1100,p:.56,organic:.34,limit:5,newGuest:true}
 ]
 const defaults=s=>({from:Math.max(21,s.day+4),length:28,budget:30000,target:250000,discount:5,invites:false,channels:channels.map(x=>x.id)})
 const check=(s,f)=>{
  if(!f||f.audience!=null&&!['all','new','repeat','weekend','weekday'].includes(f.audience)||f.priority!=null&&!['efficient','margin','risk'].includes(f.priority)||f.invites!=null&&typeof f.invites!=='boolean'||f.guided!=null&&typeof f.guided!=='boolean'||![f.from,f.length,f.budget,f.target,f.discount].every(Number.isSafeInteger)||f.from<s.day+2||f.from+f.length>s.day+91||![7,14,28].includes(f.length)||f.budget<0||f.budget>1000000||f.target<1||f.target>10000000||![0,5,10,15].includes(f.discount)||!Array.isArray(f.channels)||!f.channels.length||f.channels.some(k=>!channels.some(c=>c.id===k)))throw Error('Проверьте даты, сумму и каналы. Начало минимум через два дня, конец в пределах 90 ночей.')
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
  return {app:split(valid,closed),spent,orders,closed,valid,shared,baseline,settled,realized,pending,fresh,newCost,net:realized+pending,cac:fresh?Math.round(newCost/fresh):null,romi:spent&&closed.length?Math.round(100*realized/spent):null}
 }
 function settleApp(s){
  const c=s.acquisition
  for(const o of s.orders){
   if(!o.wave||o.cancelled||o.in>s.day||o.app||o.out<=s.day)continue
   const owner=[c,...(s.archive33||[])].find(z=>z?.id===o.campaign)
   if(!owner)continue
   const acquisitionSource=o.channel==='travel'
   const allowed=eligible(o)&&!s.preferences?.[o.parent||orderId(o)]?.mute
   const sent=!acquisitionSource&&owner.f.invites===true&&allowed&&s.level===3&&!s.paused&&owner.status!=='stopped'&&owner.status!=='paused'&&inputOK(s)
   const joined=sent&&noise(o.room+37,o.in+4)<.62
   const app=o.app={sent,joined,existing:acquisitionSource,service:false,cost:sent?6:0}
   if(!joined&&!acquisitionSource)continue
   app.cost+=42
   const pref=s.preferences?.[o.parent||orderId(o)]
   if(owner.status==='stopped'||owner.status==='paused'||!allowed||(!s.auto.includes('guide')&&!owner.f.guided)||s.level!==3||s.paused||pref?.avoid==='guide'||pref?.limit!=null&&pref.limit<services.guide.price||o.extras.some(z=>z.k==='guide')||!supply(s,'guide',o.in+1,s.active?.slots||[])||noise(o.room+102,o.in+7)>.38)return
   const reward=joined?342:0
   o.extras.push({...services.guide,k:'guide',d:o.in+1,income:reward,fromApp:true})
   o.value+=reward;o.gross+=reward
   app.service=true;app.reward=reward
   note(s,'8ty Connect · экскурсия по выбору гостя. Отелю '+cash(reward)+' после завершения заезда.')
  }
 }
 function split(valid,closed){
  const apps=valid.filter(o=>o.app)
  const sent=apps.filter(o=>o.app.sent).length,joined=apps.filter(o=>o.app.joined).length
  const brought=closed.filter(o=>o.channel==='travel')
  const roomFee=total(brought,o=>o.commission)
  const service=closed.filter(o=>o.app?.service)
  const partner=service.length*1140
  const reward=total(service,o=>o.app.reward)
  const costs=total(apps,o=>o.app.cost)
  const rows=apps.map(o=>({room:o.room,d:o.in,sent:o.app.sent,joined:o.app.joined,existing:o.app.existing,closed:closed.includes(o),service:o.app.service,reward:closed.includes(o)?o.app.reward||0:0,fee:closed.includes(o)&&o.channel==='travel'?o.commission:0,cost:o.app.cost}))
  return {rows,sent,joined,existing:apps.filter(o=>o.app.existing).length,roomFee,partner,reward,costs,net:roomFee+partner-reward-costs}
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
  for(let pass=0;pass<4&&chosen.length<quota;pass++)for(const [i,d] of Array.from(days.entries()).sort(([i,a],[j,b])=>b.gap-a.gap||a.d-b.d)){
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
 // Compare distinct multi-wave schedules over the same non-overlapping inventory.
 const profiles={
  club:['Знакомые с отелем · будни','Вернуться среди недели','weekday'],
  premium:['Премиальный статус · отдых вдвоём','Закрытое предложение для двоих','weekend'],
  travel:['Алтай уже в плане · даты гибкие','Встроить две ночи в маршрут','flex'],
  partner:['Маршрут с гидом · до выходных','Остановиться перед экскурсией','weekday'],
  ota:['Точные даты · ищут выходные','Две ночи по открытому тарифу','weekend']
 }
 function score(s,f,c,stock,ch,history,valid,rules){
  const [who,offer,timing]=profiles[ch.id]
  const hist=history.filter(w=>w.channel===ch.id),attempts=total(hist,w=>w.quota)
  const booked=valid.filter(o=>o.channel===ch.id).length
  const recent=hist.slice(-3)
  const hits=total(recent,w=>valid.filter(o=>o.wave===w.id).length)
  const evidence=total(recent,w=>w.quota)
  const prior=(ch.p*5+hits)/(5+evidence)
  const affinity=x=>timing==='flex'?0:[4,5].includes(x.in%7)===(timing==='weekend')?.085:-.11
  const pool=stock.filter(o=>f.audience==='weekday'?![4,5].includes(o.in%7):f.audience==='weekend'?[4,5].includes(o.in%7):true)
  const priority=pool.slice().sort((x,y)=>affinity(y)-affinity(x)||x.in-y.in).slice(0,4)
  const fit=total(priority,affinity)/Math.max(1,priority.length)
  const variants=[0,5,10,15].filter(z=>z<=Math.min(s.cap,f.discount,rules.cap??20)&&(!z||!rules.fixed&&ch.id!=='ota')).map(discount=>{
   const p=clamp(.05,prior+fit+discount*(ch.id==='premium'?.022:ch.id==='club'?.014:.006)-hist.length*.018,.94)
   const slots=priority.map(x=>{
    const roomPrice=Math.round(x.rack*(1-discount/100)),commission=Math.round(roomPrice*ch.fee/100)
    const value=roomPrice-commission-x.variable
    const without=Math.round((x.rack-x.variable)*ch.organic)
    return {...x,roomPrice,gross:roomPrice,commission,value,without}
   }).filter(o=>o.value>o.without+o.extraOps)
   const margin=total(slots,o=>o.value-o.without-o.extraOps)
   const gain=Math.round(margin*p*.87)-ch.cost,low=Math.round(margin*Math.max(0,p-.22)*.80)-ch.cost
   return {...ch,who,offer,p,slots,discount,gain,low,attempts,booked,prior,fit}
  })
  const best=variants.sort((a,b)=>b.gain-a.gain)[0]
  return {...best,plain:variants.find(x=>!x.discount).gain}
 }
 function roadmap(s,f,c,remaining,capacity,totals,rules){
  const waves=c?.waves||[],need=Math.max(0,f.target-totals.net)
  const last=waves.at(-1),first=s.day+(last?.d===s.day?1:0)
  function pick(stock,used,balance,d,prev){
   return channels.map(ch=>{
    const x=score(s,f,c,stock,ch,waves,totals.valid,rules)
    const count=used.filter(k=>k===ch.id).length
    const stop=f.audience==='repeat'&&ch.newGuest||f.audience==='new'&&!ch.newGuest?'Другая аудитория':!f.channels.includes(ch.id)?'Исключён':rules.direct&&ch.fee?'Только прямые':count>=ch.limit?'Аудитория исчерпана':c?.blocked?.includes(ch.id)?'Слабый отклик':prev===ch.id?'Пауза между показами':ch.cost>balance?'Выше остатка':!x.slots.length?'Нет подходящих дат':x.low<=0?'Риск убытка':null
    return {...x,stop}
   })
  }
  const ids=waves.map(w=>w.channel)
  const initial=pick(capacity.filter(x=>x.in>=first+2),ids,remaining,first,last?.d===first-1?last.channel:null)
  const alternatives=[['economy','Минимум расходов'],['safe','Защита маржи'],['pace','Быстрые продажи']].map(([key,title])=>{
   const steps=[],used=ids.slice()
   let stock=capacity,spend=0,gain=0,low=0,prev=last
   for(let d=first;d<f.from+f.length-3&&stock.length&&steps.length<22;d++){
    stock=stock.filter(o=>o.in>=d+2)
    const options=d===first?initial:pick(stock,used,remaining-spend,d,prev?.d===d-1?prev.channel:null)
    const utility=x=>key==='economy'?x.gain/x.cost:key==='safe'?x.low-.25*x.cost-(x.discount?3000:0):x.gain
    const a=options.filter(x=>!x.stop).sort((a,b)=>utility(b)-utility(a))[0]
    if(!a){if(options.some(x=>x.stop==='Пауза между показами'))continue;break}
    if(!need)break
    steps.push({d,id:a.id,title:a.title,cost:a.cost,gain:a.gain,low:a.low,discount:a.discount,quota:a.slots.length})
    prev={channel:a.id,d};used.push(a.id)
    stock=stock.filter(o=>!a.slots.some(x=>x.room===o.room&&x.in===o.in))
    spend+=a.cost;gain+=a.gain;low+=a.low
    if(gain>=need)break
   }
   return {title,key,steps,spend,gain,low,hit:gain>=need}
  })
  const value=x=>f.priority==='margin'?x.gain:f.priority==='risk'?x.low:x.hit?Math.min(x.low,need)*.15-x.spend:Math.min(x.gain,need)+x.low*.12
  const chosen=alternatives.slice().sort((a,b)=>Number(b.hit)-Number(a.hit)||value(b)-value(a)||a.steps.length-b.steps.length)[0]
  const next=chosen.steps[0]
  const best=initial.find(x=>!x.stop&&x.id===next?.id&&next.d===first)
  const fallback=initial.filter(x=>!x.stop).sort((x,y)=>y.gain-x.gain)[0]
  return {options:initial,best:best||fallback,alternatives,chosen,first,need}
 }
 function inspect(s,f,c=null){
  const days=periods(s,f),totals=result(s,c),funds=ledger(s)
  let remaining=Math.max(0,Math.min(f.budget-totals.spent,funds.available+(c?.reserve||0)))
  const waves=c?.waves||[],rules=s.mandate&&s.mandate.end>=s.day?s.mandate.filters:{}
  if(rules.budget!=null)remaining=Math.max(0,Math.min(remaining,rules.budget-(funds.spend-s.mandate.initial)))
  const capacity=windows(s,days,64)
  const route=roadmap(s,f,c,remaining,capacity,totals,rules)
  const {options,best}=route
  const trouble=!inputOK(s)?'Нужна сверка PMS':s.paused?'Продвижение на паузе':s.level<2?'L1 · только анализ':s.active?'Сначала завершите кампанию тарифов':!capacity.length?'Нет свободных пар ночей сверх обычного спроса':!best?'Нет доступного канала в заданных пределах':null
  return {...route,days,totals,remaining,options,best,trouble,gap:total(days,x=>x.gap),sold:total(days,x=>x.count),cap:total(days,x=>x.cap)}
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
  const old=c.schedule||[]
  const next=p.chosen.steps
  const previous=old[0]
  if(previous&&previous.id!==a.id)record(s,c,'Изменил план. Вместо «'+previous.title+'» выбрал «'+a.title+'». Осталось '+cash(p.remaining)+', ожидаю '+cash(a.gain)+' за волну.')
  c.schedule=next.slice(1)
  c.strategy=p.chosen.title
  c.origin??=p.chosen
  const weak=c.stress==='weak'
  c.stress=null
  const accepted=weak?[]:a.slots.filter((o,i)=>(i+noise(23+s.day,channels.findIndex(x=>x.id===a.id)*7))/a.slots.length<clamp(.05,({travel:.66,club:.51,premium:.41,partner:.49,ota:.55}[a.id])+a.discount*.013,.92))
  for(const x of accepted)s.orders.push({...x,id:a.id==='ota'?'ota':a.discount?'closed'+a.discount:'direct',created:s.day,campaign:c.id,wave:id,channel:a.id,isNew:a.newGuest})
  s.debits.push({wave:id,d:s.day,value:a.cost})
  c.reserve=Math.max(0,c.reserve-a.cost)
  const clicks=Math.round(a.reach*(.045+noise(9,s.day)*.05))
  const w={id,who:a.who,offer:a.offer,probability:a.p,strategy:c.strategy,clicks,d:s.day,channel:a.id,title:a.title,cost:a.cost,quota:a.slots.length,reach:a.reach,isNew:a.newGuest,discount:a.discount,estimate:a.gain,booked:accepted.length}
  c.waves.push(w)
  const t=result(s,c)
  record(s,c,(manual?'Согласовано':'L3')+' · '+a.title+' · '+accepted.length+' из '+a.slots.length+' броней · '+cash(a.cost)+' расходов')
  if(t.net>=c.f.target){
   if(s.level===3){c.status='watch';record(s,c,'Цель по броням достигнута. Расходы остановлены. Сохраняю резерв на случай отмен.');return}
   return halt(s,'Цель достигнута. Проверяю выезды.','review')
  }
  if(!accepted.length){
   c.blocked??=[];c.blocked.push(a.id)
   const alt=inspect(s,c.f,c)
   if(s.level===3&&alt.best&&c.blocked.length<2&&t.spent<=c.f.budget*.35){
    record(s,c,'Нет броней. Отключил «'+a.title+'». Следующий тест — '+alt.best.title+' за '+cash(alt.best.cost)+'.')
    return
   }
  }
  if(!accepted.length||t.net<0)return halt(s,'Недостаточно продаж. Снял резерв, нужна проверка.')
  if(!c.reserve&&s.level===3)return halt(s,'Бюджет исчерпан','done')
  if(s.level===2)return halt(s,'L2 · подтвердите следующую волну','review')
 }
 function act(s,e){
  let c=s.acquisition
  if(e.type==='acqShock'||e.type==='acqCut'){
   if(!c||s.level!==3||c.status!=='running')throw Error('Нужна активная кампания L3.')
   if(e.type==='acqShock'){c.stress='weak';record(s,c,'Стресс-тест · следующая волна без отклика.')}
   else{
    const before=c.reserve
    c.reserve=Math.floor(before/2)
    c.f.budget=result(s,c).spent+c.reserve
    record(s,c,'Снизил остаток бюджета с '+cash(before)+' до '+cash(c.reserve)+'. Пересчитываю план.')
   }
   return
  }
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
 return {settleApp,check,defaults,inspect,result,act,run,halt,channels}
}


