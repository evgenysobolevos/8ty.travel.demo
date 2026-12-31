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
  const portions=2*all.filter(o=>o.in<d&&o.out>=d).length
  const minutes=Math.max(0,40*checkouts-(s.robot?Math.min(checkouts,2)*10:0))
  const extra=Math.max(0,minutes-s.staff)
  const packs=Math.ceil(Math.max(0,portions-6)/6)
  return {d,minutes,extra,packs,portions,checkouts,cost:packs*740+extra*10}
 })
}
const note=(s,text)=>s.events.unshift({d:s.day,text})
function inputOK(s){
 return ['budget','cap','up','cost','staff','spa','level'].every(k=>Number.isSafeInteger(s[k])&&s[k]>=0)&&s.level>=1&&s.level<=3&&s.cap<=20&&s.up<=15&&s.verified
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
export function plan(s){
 const m=market(s),budget=ledger(s).available+(s.active?.reserve||0)
 const baseDays=resources(s)
 const baseCost=total(baseDays.filter(x=>x.d>s.day),x=>x.cost)
 const from=s.day+3
 const stock=seq(9,i=>calendar(s,from+i))
 const free=total(stock.slice(0,7),a=>a.filter(x=>x.kind==='free').length)
 const pressure=clamp(.24,.62+(m.gap/100)*1.6+(1-free/56)*.32+[.02,-.25,.25,.13,-.1,.18,-.07][dow(s.day)],1.25)
 const slow=pressure<.75
 const organic=Math.round(pressure*3)
 const plans=[]
 const offers=[['hold',0,0,0],['spa',0,0,2400],['closed',-10,0,1900],['ota',0,18,0],['raise',5,0,0],['direct',0,0,1200]]
 for(const [id,delta,fee,spend] of offers){
  const hist=prior(s,id)
  const spa=id==='spa'
  const extra=({hold:0,spa:slow?3:2,closed:slow?3:1,ota:2,raise:0,direct:1})[id]
  const conversion=clamp(.05,hist.p+(pressure-.7)*.4-delta*(m.gap>8&&pressure>.95?.002:.009),.97)
  const limit=Math.min(6,organic+extra)
  const slots=[],used=new Set()
  let spaLeft=(s.spaOpen===false?0:s.spa)-total(s.orders.filter(o=>alive(o)&&o.in>=from&&o.in<from+7&&o.id==='spa'),()=>1)
  // Deterministic requests, identical arrival windows on every strategy.
  for(let j=0;j<limit;j++){
   const len=[2,1,3,2,1,2][j]
   const offset=[0,2,1,0,4,3][j]
   const start=from+offset
   const rack=total(seq(len,i=>rate(start+i)))
   const gross=Math.round(rack*(100+delta)/100)
   const variable=len*s.cost,commission=Math.round(gross*fee/100),gift=spa?1700:0
   const value=gross-variable-commission-gift
   if(value<=0||spa&&spaLeft<=0)continue
   const room=names.findIndex((_,r)=>seq(len,i=>i+offset).every(i=>stock[i][r].kind==='free'&&!used.has(key(r,i))))
   if(room<0)continue
   const o={room,in:start,out:start+len,gross,variable,commission,gift,value,id}
   const trial=resources(s,[...slots,o])
   if(trial.some(x=>x.d===o.out&&x.extra>90))continue
   const add=total(trial,x=>x.cost)-total(resources(s,slots),x=>x.cost)
   if(value<=add)continue
   slots.push(o)
   if(spa)spaLeft--
   for(let i=0;i<len;i++)used.add(key(room,offset+i))
  }
  const impact=resources(s,slots).filter(x=>x.d>s.day)
  const costs=total(impact,x=>x.cost)-baseCost
  const net=total(slots,x=>x.value)-costs
  const scenario=[-.16,0,.12].map(z=>Math.round(net*clamp(0,conversion+z,1)-spend))
  const base=plans[0]
  const diff=scenario.map((v,i)=>base?v-base.scenario[i]:0)
  const gain=diff[1]
  const reserve=spend+costs
  const blocked=id==='hold'?'':!slots.length?'Нет подходящих окон':-delta>s.cap?'Лимит скидки':delta>s.up?'Лимит повышения':reserve>budget?'Превышен бюджет':Math.min(...diff)<-2000?'Риск выше лимита':gain<1000?'Прирост меньше 1 000 ₽':''
  plans.push({id,title:titles[id],delta,fee,spend,costs,reserve,slots,impact,gain,scenario,diff,blocked,conversion,n:hist.n})
 }
 const ranked=plans.filter(x=>!x.blocked).sort((a,b)=>b.gain-a.gain||a.reserve-b.reserve)
 const reason=!inputOK(s)?'Нужна сверка фонда и лимитов':s.paused?'Действует пауза':free===0?'Нет свободных ночей':null
 const best=reason?plans[0]:ranked[0]
 const auto=!reason&&s.level===3&&['raise','direct','closed'].includes(best.id)&&best.reserve<=5000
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
  const pickup=observed*(1-Math.exp(-i/5))*(dow(d)===5?1.45:1)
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
 s.active=null
}
function automate(s){
 if(s.active||s.paused||s.skipped===s.day)return
 const p=plan(s)
 if(p.auto)launch(s,p,false)
 else if(p.reason)note(s,p.reason)
 else if(p.best.id==='hold')note(s,'Сохраняю тариф. У альтернатив недостаточная маржа или нет полномочий.')
 else note(s,'Нужно решение · '+p.best.title+' · прогноз '+signed(p.best.gain))
}
function settle(s){
 const a=s.active
 if(!a){
  if(!inputOK(s))return
  const base=plan(s).plans[0]
  const organic=base.slots.filter((o,i)=>noise(s.day+24,i+3)<base.conversion)
  s.orders.push(...organic.map(o=>({...o,created:s.day})))
  if(organic.length)note(s,'Без продвижения · обычных броней '+organic.length)
  return
 }
 if(!inputOK(s)||s.level<2||s.paused||a.reserve>ledger(s).available+a.reserve||a.slots.some(o=>seq(o.out-o.in,i=>calendar(s,o.in+i)[o.room]).some(c=>c.kind!=='free'))){
  stop(s,'Не прошла повторная проверка');return
 }
 const accepted=a.slots.filter((o,i)=>noise(s.day+24,i+3)<a.conversion)
 const baseline=a.control.slots.filter((o,i)=>noise(s.day+24,i+3)<a.control.conversion)
 const change=orders=>total(orders,x=>x.value)-total(resources(s,orders),x=>x.cost)+total(resources(s),x=>x.cost)
 const delta=change(accepted)-a.spend-change(baseline)
 s.trials.push({d:s.day,id:a.id,count:a.slots.length,bought:accepted.length,estimate:a.gain,delta})
 s.debits.push({d:s.day,value:a.spend})
 s.orders.push(...accepted.map(o=>({...o,created:s.day})))
 s.active=null
 note(s,'Канал · '+accepted.length+' из '+a.slots.length+' броней. Прогноз '+signed(a.gain)+', по броням к базе '+signed(delta))
 if(delta<0){s.paused=true;note(s,'Поставил продвижение на паузу после отрицательного результата. Нужна проверка.')}
}
function tick(s){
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
   if(trial){trial.bought--;trial.delta+=released-o.value;if(trial.delta<0&&s.day>0){s.paused=true;note(s,'После отмены оценка эффекта отрицательная. Новые показы на паузе.')}}
   note(s,'Отмена · '+names[o.room]+' · освобождены ночи и сняты завтраки. '+cash(o.gross)+' исключено из продаж.')
  }
 }
 const shift=resources(s).find(x=>x.d===s.day)
 if(shift){s.actual.push(shift);note(s,'Смена · выезды '+shift.checkouts+' · '+shift.minutes+' мин уборки, '+shift.portions+' завтраков · расходы '+cash(shift.cost))}
 automate(s)
}
export function start(){
 const s={day:-10,v:1,orders:[],events:[],trials:[],debits:[],actual:[],blocks:[],level:3,verified:true,robot:true,staff:60,spa:4,cost:4500,budget:55000,cap:10,up:5,paused:false,active:null}
 // Historical pilot had no SPA package. All days use the same event pipeline.
 s.spa=0
 for(let d=-10;d<0;d++){
  automate(s)
  if(d===-1)s.level=2
  tick(s)
 }
 s.spa=5;s.level=3;s.paused=false;s.active=null;s.events=s.events.filter(e=>e.d!==0||e.text.startsWith('Смена'))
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
  if(Object.keys(patch).some(k=>!['cap','up','cost','staff','budget','level','robot','verified','spa'].includes(k)))throw Error('Недоступная настройка')
  if(Object.keys(patch).every(k=>patch[k]===s[k]))return t
  if(patch.budget<ledger(s).spend)throw Error('Часть бюджета уже потрачена')
  stop(s,'Изменение условий')
  Object.assign(s,patch)
  note(s,'Обновлены полномочия и условия. Проверил тарифы заново.')
  automate(s);break
 }
 default:throw Error('Неизвестная команда')
 }
 s.v++
 return s
}
export function ask(s,q){
 const text=q.toLowerCase(),p=plan(s),a=s.active||p.best,l=ledger(s)
 const n=Number(text.match(/(\d{1,2})\s*%/)?.[1])
 const alternative=p.plans.filter(x=>x.id!==a.id&&!x.blocked).sort((a,b)=>b.gain-a.gain)[0]
 const comparison=alternative?' «'+alternative.title+'» даёт '+signed(alternative.gain)+'. Разница '+cash(a.gain-alternative.gain)+'.':''
 const why='Медиана рынка '+cash(p.m.median)+', наш тариф '+cash(p.m.rack)+' за ночь. '+(p.m.gap>0?'Другие отели дороже. Не вижу оснований для общей скидки.':'Проверяю ценность пакета и стоимость привлечения.')+' '+a.title+' · эффект к обычным продажам '+signed(a.gain)+'.'+comparison
 if(/рын|конкур|дороже|почему|аналог/.test(text))return why
 if(/останов|пауз|отключ|запуст|разреш/.test(text))return 'В чате я только рассчитываю и объясняю. Для изменения кампании используйте кнопки управления. Сейчас в резерве '+cash(l.reserve)+'.'
 if(/робот|смен|уборк|завтрак/.test(text)){
  const x=plan({...s,robot:false,active:null}).best
  return 'Без робота лучший вариант — '+x.title+' с эффектом '+signed(x.gain)+'. Доплата за смену 10 ₽ за каждую минуту сверх лимита. План не менял.'
 }
 if(/бюджет|расход|резерв|потрат/.test(text))return 'На продвижение ушло '+cash(l.spend)+', на смены и продукты '+cash(l.ops)+'. Зарезервировано '+cash(l.reserve)+'. Доступно для кампаний '+cash(l.available)+'.'
 if(/скид|тариф|цена/.test(text)){
  const x=plan({...s,active:null,cap:Number.isFinite(n)?Math.min(20,n):0}).best
  return 'При лимите скидки '+(Number.isFinite(n)?Math.min(20,n):0)+'% предлагаю «'+x.title+'». Расчётный эффект '+signed(x.gain)+'. Условия не изменены.'
 }
 if(/спа|spa|пакет/.test(text))return 'Доступно до '+(s.spaOpen===false?0:s.spa)+' пакетов за неделю. Каждый стоит отелю 1 700 ₽. По текущему фонду прогноз эффекта SPA '+signed(p.plans[1].gain)+'.'
 if(/риск|худш/.test(text))return 'При слабом спросе '+signed(a.diff[0])+', при сильном '+signed(a.diff[2])+'. Если ожидаемая потеря больше 2 000 ₽, запуск блокируется.'
 if(/доход|заработ|итог|марж/.test(text))return 'По завершённым заездам после расходов '+cash(l.realized)+'. По будущим броням до общих затрат '+cash(l.open)+'. Отдельный эффект оцениваю относительно модельной базы.'
 return 'Могу объяснить цены конкурентов, SPA, риск, бюджет, доход и нагрузку без робота. Другие запросы в этой демонстрации пока не разбираю.'
}
