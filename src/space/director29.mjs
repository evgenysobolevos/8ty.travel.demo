// Offline hotel twin. Day 0 is 11 Jan 2027, all amounts in whole RUB.
export const day=d=>new Date(Date.UTC(2027,0,11+d)).toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'})
export const cash=n=>Math.round(n).toLocaleString('ru-RU')+' ₽'
export const signed=n=>(n>0?'+':'')+cash(n)
const total=(a,f=x=>x)=>a.reduce((v,x)=>v+f(x),0)
const seq=(n,f)=>Array.from({length:n},(_,i)=>f(i))
const clamp=(lo,x,hi)=>Math.max(lo,Math.min(x,hi))
const noise=(a,b)=>{const v=Math.sin(119*a+37*b+11)*4321;return v-Math.floor(v)}
const dow=d=>(d%7+7)%7
const rate=d=>[4,5].includes(dow(d))?16900:14500
const alive=o=>!o.cancelled
const key=(room,d)=>room+'/'+d
export const names=['Типи','Барнхаус','Модом','Модом +','Дубль','Панорамик','Скай','Бунгало']
export function calendar(s,d){
 return names.map((_,room)=>{
  const o=s.orders.find(x=>alive(x)&&x.room===room&&x.in<=d&&x.out>d)
  if(o)return {kind:'order',o}
  if(s.blocks.includes(key(room,d)))return {kind:'repair'}
  if(noise(room,d)<(dow(d)===5?.57:.28)*Math.exp(-Math.max(0,d)/110))return {kind:'base'}
  return {kind:'free'}
 })
}
export function market(s){
 const rack=rate(s.day+3)
 const factor=[1.06,.92,.99,1.14,1.02,.87,1.09][dow(s.day)]
 const quotes=[.89,.94,.98,1,1.03,1.14,.81,.76].map((x,i)=>({name:'Отель '+(i+1),price:Math.round(rack*x*factor/100)*100,reason:i===6?'Без возврата':i===7?'Старше часа':''}))
 const valid=quotes.filter(q=>!q.reason)
 const median=(valid[2].price+valid[3].price)/2
 return {quotes,median,rack,gap:Math.round(100*(median/rack-1))}
}
function prior(s,k){
 const a=s.trials.filter(t=>t.id===k&&t.count>0).slice(-12)
 return {n:a.length,p:(total(a,x=>x.bought)+3)/(total(a,x=>x.count)+5)}
}
export function resources(s,more=[]){
 const all=s.orders.filter(alive).concat(more)
 const days=[...new Set(all.flatMap(o=>seq(o.out-o.in,i=>o.in+i+1)))].sort((a,b)=>a-b)
 return days.map(d=>{
  const checkouts=all.filter(o=>o.out===d).length
  const portions=total(all.filter(o=>o.in<d&&o.out>=d),o=>o.people)
  const minutes=Math.max(0,40*checkouts-(s.robot?Math.min(checkouts,2)*10:0))
  const extra=Math.max(0,minutes-s.staff)
  const packs=Math.ceil(Math.max(0,portions-6)/6)
  return {d,minutes,extra,packs,portions,checkouts,cost:packs*740+extra*10}
 })
}
const note=(s,text)=>s.events.unshift({d:s.day,text})
function inputOK(s){
 return ['budget','cap','up','cost','staff','spa','level'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.level>=1&&s.level<=3&&s.cap<=20&&s.up<=15&&s.verified===true&&typeof s.robot==='boolean'&&Array.isArray(s.auto)&&Array.isArray(s.enabled)
}
export function ledger(s){
 const done=s.orders.filter(o=>alive(o)&&o.out<=s.day)
 const spend=total(s.debits,x=>x.value)
 const ops=total(s.actual,x=>x.cost)
 const realized=total(done,x=>x.value)-spend-ops
 const reserve=s.active?.reserve||0
 return {done,spend,ops,reserve,available:s.budget-spend-reserve,realized,open:total(s.orders.filter(o=>alive(o)&&o.out>s.day),o=>o.value)}
}
const titles={spa:'Добавить SPA без скидки',closed:'Дать скидку 10% по промокоду',ota:'Открыть продажи через OTA',raise:'Поднять цену на 5%',direct:'Предложить прямой тариф',hold:'Оставить всё как есть'}
// Prices are per party. For external services only commission accrues to the hotel.
export const services={
 dinner:{label:'Ужин',source:'Ресторан',price:3800,income:3800,cost:1450,capacity:4},
 spa:{label:'SPA',source:'Служба SPA',price:4200,income:4200,cost:1700,capacity:3},
 ride:{label:'Трансфер',source:'8ty Connect · перевозчик',price:4900,income:735,cost:0,capacity:3},
 guide:{label:'Экскурсия',source:'8ty Connect · гид',price:7600,income:1140,cost:0,capacity:2}
}
const serviceKeys=Object.keys(services)
export function account(orders){
 const valid=orders.filter(alive)
 const items=valid.flatMap(o=>o.extras)
 const people=total(valid,o=>o.people)
 const rows=serviceKeys.map(k=>{
  const subset=items.filter(x=>x.k===k)
  const income=total(subset,x=>x.income),cost=total(subset,x=>x.cost)
  return {k,label:services[k].label,n:subset.length,income,cost,margin:income-cost,guest:total(subset,x=>x.price)}
 })
 const rooms=total(valid,o=>o.roomPrice),guest=rooms+total(rows,x=>x.guest)
 const extras=total(rows,x=>x.income),revenue=rooms+extras
 const serviceCost=total(rows,x=>x.cost),roomCost=total(valid,o=>o.variable+o.commission)
 const margin=revenue-roomCost-serviceCost
 return {rows,rooms,guest,extras,revenue,roomCost,serviceCost,margin,people,per:people?Math.round(margin/people):null}
}
export function supply(s,k,d,placed=[]){
 const spec=services[k]
 const cap=k==='spa'?s.spaOpen===false?0:Math.min(spec.capacity,s.spa):spec.capacity
 if(!s.enabled.includes(k))return 0
 return Math.max(0,cap-s.orders.concat(placed).filter(o=>alive(o)&&o.extras.some(x=>x.k===k&&x.d===d)).length)
}
const packageName=keys=>keys.map(k=>services[k].label).join(' + ')
function combinations(s){
 const open=s.enabled.filter(k=>k!=='spa'||(s.spaOpen!==false&&s.spa>0))
 return open.flatMap((k,i)=>[[k],...open.slice(i+1).map(j=>[k,j])])
}
function serviceLines(s,j,start,len,keys,slots){
 const result=[]
 for(const k of serviceKeys){
  const target=keys.includes(k),spec=services[k]
  // Base purchases also occur without promotion, once per stay.
  const dayOf=start+(k==='guide'&&len>1?1:0)
  const organic=noise(s.day*8+j+12,serviceKeys.indexOf(k)+1)<[.27,.14,.12,.08][serviceKeys.indexOf(k)]
  if(!target&&!organic)continue
  if(k==='guide'&&len===1||!supply(s,k,dayOf,slots)){if(target)return null;continue}
  result.push({k,d:dayOf,...spec})
 }
 return result
}
function response(s,keys){
 const hist=s.trials.filter(t=>t.keys?.some(k=>keys.includes(k))).slice(-10)
 const rate=(total(hist,x=>x.bought)+4)/(total(hist,x=>x.count)+7)
 return (rate-.57)*.32
}
export function plan(s,filters={}){
 const m=market(s),budget=Math.min(ledger(s).available+(s.active?.reserve||0),filters.limit??Infinity)
 const baseDays=resources(s),baseCost=total(baseDays.filter(x=>x.d>s.day),x=>x.cost)
 const from=s.day+3,stock=seq(9,i=>calendar(s,from+i))
 const free=total(stock.slice(0,7),a=>a.filter(x=>x.kind==='free').length)
 const pressure=clamp(.24,.62+(m.gap/100)*1.6+(1-free/56)*.32+[.02,-.25,.25,.13,-.1,.18,-.07][dow(s.day)],1.25)
 const slow=pressure<.75,organic=Math.round(pressure*3)
 const plans=[]
 const offers=[['hold',0,0,0,[]],['ota',0,18,0,[]],['direct',0,0,1200,[]],
  ...[5,10,15].flatMap(d=>[['closed'+d,-d,0,1900,[]],['raise'+d,d,0,0,[]]]),
  ...combinations(s).flatMap(keys=>[0,-5,5].map(d=>['pkg.'+keys.join('.')+'.'+d,d,0,1800+keys.length*300,keys]))]
 const requests=seq(6,j=>({people:[2,2,1,2,2,1][j],len:[2,1,3,2,1,2][j],offset:[0,2,1,0,4,3][j]}))
 for(const [id,delta,fee,spend,keys] of offers){
  const hist=prior(s,id)
  const fit=total(keys,k=>({dinner:.055,spa:slow?.115:.065,ride:.025,guide:.035}[k]))
  const extra=keys.length?(slow?3:2):id==='ota'?2:id==='direct'?1:delta<0?(slow?2:1):0
  const sensitivity=(m.gap>8&&pressure>.95?.003:.012)
  const conversion=clamp(.05,(.6*hist.p+.4*.6)+(pressure-.7)*.32-delta*sensitivity+fit-(keys.length===2?.065:0)+response(s,keys),.96)
  const limit=Math.min(6,organic+extra)
  const slots=[],used=new Set()
  let running=baseCost
  for(let j=0;j<limit;j++){
   const {people,len,offset}=requests[j],start=from+offset
   const rack=total(seq(len,i=>rate(start+i)))
   const roomPrice=Math.round(rack*(100+delta)/100)
   const variable=len*s.cost,commission=Math.round(roomPrice*fee/100)
   if(roomPrice<=variable+commission)continue
   const candidates=names.map((_,room)=>room).filter(r=>seq(len,i=>i+offset).every(i=>stock[i][r].kind==='free'&&!used.has(key(r,i))))
   if(!candidates.length)continue
   // Prefer exact fits and preserve longer contiguous blocks.
   const penalty=r=>[offset-1,offset+len].filter(i=>stock[i]?.[r].kind==='free'&&!used.has(key(r,i))).length
   const room=candidates.sort((a,b)=>penalty(a)-penalty(b))[0]
   const extras=serviceLines(s,j,start,len,keys,slots)
   if(!extras)continue
   const gross=roomPrice+total(extras,x=>x.income)
   const value=gross-variable-commission-total(extras,x=>x.cost)
   const o={room,in:start,out:start+len,roomPrice,gross,variable,commission,extras,people,value,id,request:j}
   const trial=resources(s,[...slots,o]).filter(x=>x.d>s.day)
   if(trial.some(x=>x.d===o.out&&x.extra>90))continue
   const next=total(trial,x=>x.cost)
   if(value<=next-running)continue
   running=next;slots.push(o)
   for(let i=0;i<len;i++)used.add(key(room,offset+i))
  }
  const impact=resources(s,slots).filter(x=>x.d>s.day),costs=running-baseCost
  const info=account(slots)
  const net=info.margin-costs
  const scenario=[-.16,0,.12].map(z=>Math.round(net*clamp(0,conversion+z,1)-spend))
  const base=plans[0]
  const diff=scenario.map((v,i)=>base?v-base.scenario[i]:0)
  const gain=diff[1],reserve=spend+costs
  const title=keys.length?packageName(keys)+(delta?' · номер '+(delta>0?'+':'−')+Math.abs(delta)+'%':' без скидки'):delta?(delta<0?'Промокод −':'Повышение +')+Math.abs(delta)+'%':titles[id]
  const blocked=id==='hold'?'':!slots.length?'Нет подходящих окон':
   keys.some(k=>filters.omit?.includes(k))||filters.include?.some(k=>!keys.includes(k))||filters.direct&&fee?'Условия поручения':
   -delta>Math.min(s.cap,filters.cap??s.cap)?'Лимит скидки':delta>s.up?'Лимит повышения':reserve>budget?'Превышен бюджет':
   Math.min(...diff)<-2000?'Риск выше лимита':gain<1000?'Прирост меньше 1 000 ₽':''
  plans.push({id,title,keys,delta,fee,spend,costs,reserve,slots,impact,gain,scenario,diff,blocked,conversion,n:hist.n,info})
 }
 const ranked=plans.filter(x=>!x.blocked).sort((a,b)=>b.gain-a.gain||b.diff[0]-a.diff[0]||a.reserve-b.reserve)
 const reason=!inputOK(s)?'Нужна сверка фонда и лимитов':s.paused?'Действует пауза':free===0?'Нет свободных ночей':null
 const best=reason?plans[0]:ranked[0]
 const auto=!reason&&(s.day<0||dow(s.day)!==0)&&s.level===3&&best.id!=='hold'&&!best.fee&&best.keys.every(k=>s.auto.includes(k))&&best.reserve<=5000&&best.delta>=-10&&best.delta<=5&&best.diff[0]>0
 return {m,free,pressure,from,best,plans,reason,auto}
}
export function forecast(s,n){
 const outcomes=s.trials.slice(-14)
 const pace=(total(outcomes,x=>x.bought)+4)/(outcomes.length+3)
 return seq(n,i=>{
  const d=s.day+i,c=calendar(s,d)
  const count=c.filter(x=>['base','order'].includes(x.kind)).length,cap=8-c.filter(x=>x.kind==='repair').length
  const weekdays=outcomes.filter(x=>dow(x.d)===dow(d))
  const observed=(total(weekdays,x=>x.bought)+pace*3)/(weekdays.length+3)
  const pickup=observed*(1-Math.exp(-Math.max(0,i-2)/5))*(dow(d)===5?1.45:1)
  const projected=[.55,1,1.45].map(k=>Math.min(cap,count+Math.round(k*pickup)))
  return {d,count,cap,projected}
 })
}
function launch(s,p,approved){
 const a=p.best
 if(p.reason||s.skipped===s.day||s.active||s.level<2||a.id==='hold'||(!approved&&!p.auto))throw Error('Для запуска нужны полномочия и актуальная квота')
 s.active={...a,d:s.day,control:p.plans[0],source:approved?'Управляющий':'L3'}
 note(s,(approved?'Согласовано':'Самостоятельно')+' · '+a.title+' · резерв '+cash(a.reserve))
}
function stop(s,why){
 if(s.active)note(s,why+' · новые показы остановлены, снят резерв '+cash(s.active.reserve))
 for(const j of s.jobs.filter(j=>j.status==='active')){j.status='stopped';j.note=why}
 s.active=null
}
function automate(s){
 if(s.active||s.paused||s.skipped===s.day||s.jobs.some(x=>x.status==='ready'))return
 const p=plan(s)
 if(p.auto)launch(s,p,false)
 else if(p.reason)note(s,p.reason)
 else if(p.best.id==='hold')note(s,'Сохраняю тариф. У альтернатив недостаточная маржа или нет полномочий.')
 else note(s,'Нужно решение · '+p.best.title+' · прогноз '+signed(p.best.gain))
}
// The guest simulator has an independent response curve.
export function accepts(s,a,o){
 const intent=noise(s.day+24,o.request+3)
 const interest=total(a.keys,k=>noise(o.request+13,serviceKeys.indexOf(k)*3+s.day)>.46?.095:-.045)
 const peak=dow(o.in)>=4&&dow(o.in)<6?.06:0
 const limit=clamp(.15,.64+peak+interest+market(s).gap*.005-a.delta*.011+(o.people===2?.025:0),.94)
 return intent<limit
}
function settle(s){
 const a=s.active
 if(!a){
  if(!inputOK(s))return
  const base=plan(s).plans[0]
  const organic=base.slots.filter((o,i)=>accepts(s,base,o))
  s.orders.push(...organic.map(o=>({...o,created:s.day})))
  if(organic.length)note(s,'Без продвижения · обычных броней '+organic.length)
  return
 }
 if(!inputOK(s)||s.level<2||s.paused||a.reserve>ledger(s).available+a.reserve||a.slots.some(o=>seq(o.out-o.in,i=>calendar(s,o.in+i)[o.room]).some(c=>c.kind!=='free'))){
  stop(s,'Не прошла повторная проверка');return
 }
 const accepted=a.slots.filter((o,i)=>accepts(s,a,o))
 const baseline=a.control.slots.filter((o,i)=>accepts(s,a.control,o))
 const change=orders=>total(orders,x=>x.value)-total(resources(s,orders),x=>x.cost)+total(resources(s),x=>x.cost)
 const booked=change(accepted),usual=change(baseline),delta=booked-a.spend-usual
 s.trials.push({d:s.day,id:a.id,title:a.title,keys:a.keys,count:a.slots.length,bought:accepted.length,estimate:a.gain,delta,booked,usual,spend:a.spend,expected:a.conversion,baseline:baseline.length})
 const job=s.jobs.find(x=>x.status==='active')
 if(job){job.status='done';job.note='Принято '+accepted.length+' из '+a.slots.length+' · '+signed(delta)+' к базе';job.closed=s.day}
 s.debits.push({d:s.day,value:a.spend})
 s.orders.push(...accepted.map(o=>({...o,created:s.day})))
 s.active=null
 note(s,'Канал · '+accepted.length+' из '+a.slots.length+' броней. Прогноз '+signed(a.gain)+', по броням к базе '+signed(delta))
 if(delta<0){s.paused=true;note(s,'Поставил продвижение на паузу после отрицательного результата. Нужна проверка.')}
}
function tick(s){
 const pred=forecast(s,5)[4]
 s.forecastLog.push({d:pred.d,pred:pred.projected[1],before:pred.count})
 settle(s)
 s.day++
 const event=dow(s.day)
 if(s.day>0&&(event===2||event===6)){
  s.spaOpen=event===6
  note(s,s.spaOpen?'SPA снова принимает заявки. Сравнил пакеты с тарифами.':'SPA закрыл новые слоты. Убрал пакет из рекомендаций, сохранил записи гостей.')
 }
 if(event===1||event===4){
  s.robot=event===4
  note(s,s.robot?'Робот вернулся в смену. Пересчитал часы.':'Робот недоступен. Перевёл уборку на персонал.')
 }
 if(event===2){
  const o=s.orders.find(x=>alive(x)&&x.in>s.day&&x.created!=null)
  if(o){
   const before=total(resources(s),x=>x.cost);o.cancelled=true
   const released=before-total(resources(s),x=>x.cost)
   const trial=s.trials.find(x=>x.d===o.created&&x.id===o.id)
   if(trial){trial.bought--;trial.delta+=released-o.value;trial.booked+=released-o.value;const task=s.jobs.find(x=>x.closed===o.created);if(task)task.note='После отмены · '+trial.bought+' броней · '+signed(trial.delta);if(trial.delta<0&&s.day>0){s.paused=true;note(s,'После отмены оценка эффекта отрицательная. Новые показы на паузе.')}}
   note(s,'Отмена · '+names[o.room]+' · освобождены ночи и сняты завтраки. '+cash(o.gross)+' исключено из продаж.')
  }
 }
 const shift=resources(s).find(x=>x.d===s.day)
 if(shift){s.actual.push(shift);note(s,'Смена · выезды '+shift.checkouts+' · '+shift.minutes+' мин уборки, '+shift.portions+' завтраков · расходы '+cash(shift.cost))}
 follow(s)
 const due=s.forecastLog.find(x=>x.d===s.day);if(due)due.actual=forecast(s,1)[0].count
 automate(s)
}
export function start(){
 const s={forecastLog:[],enabled:['dinner','ride','guide'],auto:['dinner','ride','guide'],jobs:[],day:-10,v:1,orders:[],events:[],trials:[],debits:[],actual:[],blocks:[],level:3,verified:true,robot:true,staff:60,spa:4,cost:4500,budget:55000,cap:10,up:5,paused:false,active:null}
 // Historical pilot had no SPA package. All days use the same event pipeline.
 s.spa=0
 for(let d=-10;d<0;d++){
  automate(s)
  if(d===-1)s.level=2
  tick(s)
 }
 s.enabled=[...serviceKeys];s.auto=['dinner'];s.spa=5;s.level=3;s.paused=false;s.active=null;s.events=s.events.filter(e=>e.d!==0||e.text.startsWith('Смена'))
 note(s,'SPA открыл пять мест для пакетов. Включил их в сравнение.')
 automate(s)
 return s
}
export function advance(t){return command(t,{type:'day',v:t.v})}
export function command(t,e){
 if(e.v!==t.v)throw Error('План изменился. Откройте свежий расчёт.')
 const s=structuredClone(t)
 switch(e.type){
 case 'day':tick(s);break
 case 'approve':launch(s,plan(s),true);break
 case 'delegate':{
  if(s.jobs.filter(j=>j.status==='watch'||j.status==='ready').length>=5)throw Error('Закройте одно из действующих поручений')
  if(e.draft.v!==s.v||!Number.isSafeInteger(e.target)||e.target<0)throw Error('Обновите расчёт')
  s.jobs.unshift({id:s.v,filters:structuredClone(e.draft.filters),target:e.target,until:s.day+3,status:'watch',note:'Проверяю каждый день',created:s.day})
  follow(s);note(s,'Cowork · проверяю предложения до '+day(s.day+3)+' включительно');break
 }
 case 'apply':{
  const job=s.jobs.find(j=>j.id===e.job)
  if(e.job!=null&&!job)throw Error('Поручение не найдено')
  if(job&&job.status!=='ready')throw Error('Пересмотрите поручение')
  if(e.draft.v!==s.v)throw Error('Обновите расчёт')
  const p=plan(s,job?.filters||e.draft.filters)
  if(p.best.id!==e.draft.offer.id||job&&p.best.gain<job.target)throw Error('Предложение изменилось')
  launch(s,p,true)
  if(job){job.status='active';job.note='Канал подтвердил показ'}
  else s.jobs.unshift({id:s.v,filters:e.draft.filters,target:0,created:s.day,until:s.day,status:'active',note:p.best.title})
  break
 }
 case 'discard':{
  const job=s.jobs.find(j=>j.id===e.job&&['watch','ready'].includes(j.status))
  if(!job)throw Error('Задача уже закрыта')
  job.status='stopped';job.note='Снято управляющим';break
 }
 case 'decline':if(s.active)throw Error('Уже запущено');s.skipped=s.day;note(s,'Отклонено до следующего дня');break
 case 'pause':stop(s,'Решение управляющего');s.paused=true;note(s,'Все новые кампании на паузе');break
 case 'resume':s.paused=false;s.skipped=null;automate(s);break
 case 'repair':{
  if(!Number.isInteger(e.room)||!names[e.room]||!Number.isInteger(e.d)||e.d<s.day||e.d>=s.day+90)throw Error('Дата вне плана')
  const k=key(e.room,e.d),kind=calendar(s,e.d)[e.room].kind
  if(!['free','repair'].includes(kind))throw Error('Ночь занята. Бронь сохранена.')
  if(kind==='free')s.blocks.push(k);else s.blocks=s.blocks.filter(x=>x!==k)
  if(s.active?.slots.some(o=>o.room===e.room&&o.in<=e.d&&o.out>e.d))stop(s,'Изменился доступный фонд')
  note(s,names[e.room]+' · '+day(e.d)+' · '+(kind==='free'?'ремонт':'в продаже'))
  automate(s);break
 }
 case 'policy':{
  const {patch}=e
  if(Object.keys(patch).some(k=>!['cap','up','cost','staff','budget','level','robot','verified','spa','enabled','auto'].includes(k)))throw Error('Недоступная настройка')
  for(const k of ['enabled','auto'])if(k in patch&&(!Array.isArray(patch[k])||new Set(patch[k]).size!==patch[k].length||patch[k].some(x=>!serviceKeys.includes(x))))throw Error('Проверьте услуги')
  if(Object.keys(patch).every(k=>JSON.stringify(patch[k])===JSON.stringify(s[k])))return t
  if(patch.budget<ledger(s).spend)throw Error('Часть бюджета уже потрачена')
  stop(s,'Изменение условий')
  Object.assign(s,patch)
  note(s,'Обновлены полномочия и условия. Проверил тарифы заново.')
  automate(s);break
 }
 default:throw Error('Неизвестная команда')
 }
 if(['repair','policy','resume'].includes(e.type))follow(s)
 s.v++
 return s
}
export function discuss(s,q,prev={}){
 const text=q.toLowerCase().replace(/ё/g,'е').replace(/(\d)\s+(?=\d)/g,'$1')
 const filters=/сначала|сброс|исходн/.test(text)?{}:structuredClone(prev)
 const question=/почему|объясни|откуда|разниц/.test(text)
 const cap=text.match(/скидк[а-я]*\s*(?:не более|до|в|не выше|максимум)?\s*(\d{1,2})\s*%/)
 const limit=text.match(/(?:бюджет[а-я]*|лимит[а-я]*|потрат[а-я]*)\s*(?:не больше|не более|до|в)?\s*(\d{1,7})\s*(тыс|к\b)?/)
 if(/^(?:а )?(?:если )?(?:до )?\d+\s*%\??$/.test(text))filters.cap=Math.min(20,Number(text.match(/\d+/)[0]))
 const words={dinner:'ужин|ресторан',spa:'спа|spa',guide:'гид|экскурси',ride:'трансфер|такси'}
 if(!question&&!/отмени|останов|пауз|запусти|соглас/.test(text)){
  if(cap)filters.cap=Math.min(20,+cap[1])
  if(/без скид|не снижа|сохрани цену/.test(text))filters.cap=0
  if(limit)filters.limit=+limit[1]*(limit[2]?1000:1)
  if(/без ota|только прям/.test(text))filters.direct=true
  for(const [k,re] of Object.entries(words)){
   if(new RegExp('(?:без|убери|исключи)\\s+(?:'+re+')').test(text)){
    filters.omit=[...new Set([...(filters.omit||[]),k])]
    filters.include=filters.include?.filter(x=>x!==k)||[]
   }else if(new RegExp('(?:включи|добавь|пакет с|вместе с|оставь|плюс|хочу)\\s+(?:'+re+')').test(text)){
    filters.include=[...new Set([...(filters.include||[]),k])]
    filters.omit=filters.omit?.filter(x=>x!==k)||[]
   }
  }
 }
 const p=plan({...s,paused:false},filters),a=p.best,l=ledger(s)
 const compare=p.plans.filter(x=>!x.blocked&&x.id!==a.id).sort((a,b)=>b.gain-a.gain)[0]
 const recap=(s.paused?'Расчёт без запуска. ':'')+a.title+' · '+signed(a.gain)+' к базе, резерв '+cash(a.reserve)+'.'
 const same=p.plans.find(x=>a.keys.length&&x.keys.join()===a.keys.join()&&!x.delta)
 const priceReason=same&&a.delta?' При неизменном тарифе для этого пакета ожидаю '+Math.round(same.conversion*100)+'% отклика, при выбранном — '+Math.round(a.conversion*100)+'%. Разница по марже '+signed(a.gain-same.gain)+'.':''
 let body=recap
 const last=s.trials.at(-1)
 if(last&&(/убыт|потер|паузе|провал|ошиб|не сработ|минус/.test(text)||s.paused&&question&&!/конкур|рын|скид/.test(text))){
  body='В последней кампании «'+last.title+'» купили '+last.bought+' из '+last.count+'. Мы ожидали отклик '+Math.round(last.expected*100)+'%. Маржа броней '+cash(last.booked)+' минус продвижение '+cash(last.spend)+' и обычные продажи '+cash(last.usual)+' дают '+signed(last.delta)+'. '+(last.delta<0?'Предлагаю проверить вариант без скидки на ограниченной квоте. Одного наблюдения недостаточно для вывода о цене.':'')
 }
 else if(question||/конкур|рын[ко]|дороже/.test(text))body='Медиана шести аналогов '+cash(p.m.median)+', наш тариф '+cash(p.m.rack)+'. '+recap+priceReason+' '+(compare?'Второй вариант «'+compare.title+'» уступает на '+cash(a.gain-compare.gain)+'. ':'')+'Это расчёт по сценарию, а не наблюдаемая эластичность.'
 else if(/на гост|чек|человек|сколько принес/.test(text))body='При продаже всей квоты '+a.info.people+' гостей потратят '+cash(a.info.guest)+'. Отель получит '+cash(a.info.revenue)+' выручки. После всех затрат останется '+cash(a.info.people?(a.info.margin-a.costs-a.spend)/a.info.people:0)+' на гостя.'
 else if(/отмен|пауз|останов|запусти|соглас/.test(text))body='В чате распоряжения не исполняются автоматически. В резерве '+cash(l.reserve)+'. Для запуска откройте проверку плана, для остановки — полномочия.'
 else if(/риск|худш|провал/.test(text))body='При слабом спросе '+signed(a.diff[0])+', при высоком '+signed(a.diff[2])+'. Не запускаю при риске потери более 2 000 ₽.'
 else if(/истор|итог|заработ|вчера/.test(text))body='Завершено '+l.done.length+' броней. Вклад после общих расходов '+cash(l.realized)+'. Последнее событие — '+s.events[0].text
 else if(/робот|смен|уборк/.test(text))body='Без робота прогноз для тех же ограничений '+signed(plan({...s,robot:false},filters).best.gain)+'. Сейчас '+signed(a.gain)+'. Нагрузка видна в «Операциях».'
 else if(/бюджет|резерв/.test(text)&&!limit)body='На продвижение потрачено '+cash(l.spend)+', зарезервировано '+cash(l.reserve)+', свободно '+cash(l.available)+'.'
 else if(!/сравн|скид|пакет|услов|план|рассчит|посчита|доход|предлож|прям|бюджет|лимит|добав|включ|спа|spa|трансфер|экскурс|ужин|без |потрат|сначала|сброс/.test(text))body=JSON.stringify(prev)!==JSON.stringify(filters)?recap:'Уточните, что сравнить. Я могу рассчитать пакет, разобрать выручку на гостя, стоимость смены, цену рынка или риск. Сценарий оставил прежним.'
 return {q,body,filters,offer:a,v:s.v,d:s.day}
}
function follow(s){
 for(const job of s.jobs.filter(j=>['watch','ready'].includes(j.status))){
  if(s.day>job.until){job.status='expired';job.note='Срок истёк без запуска';continue}
  const p=plan(s,job.filters)
  job.note=p.reason||p.best.title+' · '+signed(p.best.gain)
  job.checked=s.day;job.status='watch'
  if(!p.reason&&p.best.id!=='hold'&&p.best.gain>=job.target){
   job.status='ready';job.match=p.best.id;job.note+=' · требуется согласование'
   note(s,'Cowork · '+job.note)
  }
 }
}

