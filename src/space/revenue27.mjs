// Standalone design reference. All money in this fixture is in whole RUB.
// Real PMS and CMS aggregates are deliberately outside the supply model.
export const rooms = {101:'BBBBFFF',102:'FFFBBBB',103:'BBFFBBF',104:'FFBBBHF',105:'XXFFBBB',106:'HBBFFFF'}
export const rack={101:12000,102:13000,103:16000,104:17000,105:14000,106:17000}
export const initial={version:1,rooms,rack,cost:4500,staff:60,robot:true,budget:20000,cap:15,level:2,verified:true,paused:false}
const sum=a=>a.reduce((n,x)=>n+x,0)
export function inventory(s){
 const slots=[],counts={F:0,B:0,H:0,X:0,U:0}
 for(const [id,line] of Object.entries(s.rooms)){
  if(!/^[FBHXU]{7}$/.test(line)||!(s.rack[id]>0))throw Error('invalid inventory')
  for(const key of line)counts[key]++
  for(const m of line.matchAll(/FF/g))slots.push({id,start:m.index+11,out:m.index+13,price:2*s.rack[id]})
 }
 return {...counts,slots,capacity:counts.F+counts.B+counts.H}
}
// Fixed 2-night enquiries, arrivals flexible within the week. No room switches.

export function replay(old,current){
 const rows=old.dailyBookings.map((x,i)=>{
  const day=new Date(old.from+'T00:00:00Z')
  day.setUTCDate(day.getUTCDate()+i)
  const date=day.toISOString().slice(0,10)
  const y=current.cohorts.find(r=>r.date===date)?.bookings
  return {date,x,y,d:x==null||y==null?null:y-x}
 })
 return [0,7,14].map(i=>{
  const a=rows.slice(i,i+7).filter(r=>r.d!==null)
  const total=f=>a.reduce((n,r)=>n+f(r),0)
  return {n:a.length,x:total(r=>r.x),y:total(r=>r.y),mae:a.length?total(r=>Math.abs(r.d))/a.length:null}
 })
}
// Synthetic guests accept price as a percentage of the specific house rack.
// Early arrivals choose flexibly. Late arrivals cannot displace confirmed stays.
export const setup={...initial,pace:0,maxUp:15,late:1,cap:15}
const subsets=(a,k)=>k===0?[[]]:a.length<k?[]:[
 ...subsets(a.slice(1),k-1).map(b=>[a[0],...b]),...subsets(a.slice(1),k)]
function quote(s,early,late,offer){
 const stays=[...early,...late], days={}
 let gross=0,fee=0
 for(const t of stays){
  const sale=Math.round(t.price*(early.includes(t)?offer.rate:100)/100)
  gross+=sale
  if(early.includes(t))fee+=Math.round(sale*offer.fee/100)
  days[t.out]=(days[t.out]||0)+1
 }
 const portions=4*stays.length,packs=Math.ceil(Math.max(0,portions-8)/6)
 const shifts=Object.entries(days).map(([date,n])=>{
  const minutes=40*n-(s.robot?10:0)
  return {date,minutes,extra:Math.max(0,minutes-s.staff)}
 })
 const extra=shifts.reduce((z,d)=>z+d.extra,0)
 const reserve=extra*10+packs*740+offer.spend
 const variable=s.cost*stays.reduce((n,t)=>n+t.out-t.start,0)
 return {early,late,shifts,portions,packs,reserve,fee,gross,variable,extra,
  margin:gross-fee-variable-reserve,ok:shifts.every(d=>d.extra<=60)}
}
function plan(s,pool,o){
 const wtp=[112,103,98,94,90,85,80].slice(Math.max(0,-s.pace))
 if(s.pace>0)wtp.unshift(...Array(s.pace).fill(118))
 if(o.fee)wtp.push(101)
 if(s.noDemand)wtp.length=0
 const n=Math.min(o.limit,pool.length,wtp.filter(x=>x>=o.rate).length)
 const scenarios=s.noDemand?[0,0,0]:[Math.max(0,s.late-1),s.late,s.late+1]
 let best
 for(const early of subsets(pool,n)){
  const rest=pool.filter(x=>!early.includes(x))
  const cases=scenarios.map(m=>subsets(rest,Math.min(m,rest.length))
   .map(l=>quote(s,early,l,o)).filter(t=>t.ok)
   .sort((a,b)=>b.margin-a.margin)[0])
  if(cases.some(x=>!x))continue
  const score=cases[0].margin+2*cases[1].margin+cases[2].margin
  if(!best||score>best.score)best={score,cases}
 }
 if(!best)return null
 return {...o,...best,mid:best.cases[1],reserve:Math.max(...best.cases.map(x=>x.reserve))}
}
export function director(s=setup){
 const stock=inventory(s),pool=stock.slots
 if(!Number.isSafeInteger(s.cost)||s.cost<0)return {hold:true,reason:'Сверить себестоимость',stock,list:[]}
 if(![s.cap,s.budget,s.staff,s.level,s.late,s.pace].every(Number.isSafeInteger)||s.cap<0||s.cap>100||s.budget<0||s.staff<0||![1,2,3].includes(s.level)||s.late<0||s.late>7||Math.abs(s.pace)>2||!Number.isInteger(s.maxUp)||s.maxUp<0)return {hold:true,reason:'Сверить лимиты',stock,list:[]}
 const offers=[{rate:100,fee:0,spend:0,limit:7}]
 for(const rate of [85,90,95,100,105,110,115]){
  for(const limit of [1,2,3,4,5,6,7]){
   if(rate!==100)offers.push({rate,limit,fee:0,spend:rate<100?1800:0})
   offers.push({rate,limit,fee:18,spend:0})
  }
 }
 const list=offers.map(o=>plan(s,pool,o)).filter(Boolean)
 const base=list.find(x=>x.rate===100&&!x.fee)
 if(!base)return {hold:true,reason:'Сверить ресурсы',stock,list:[]}
 for(const a of list){
  a.delta=a.cases.map((c,i)=>c.margin-base.cases[i].margin)
  a.gain=(a.score-base.score)/4
  a.risk=Math.min(...a.delta)
  a.block=a===base?'':a.rate-100>s.maxUp?'Лимит повышения':100-a.rate>s.cap?'Лимит скидки':a.cases.some(c=>c.margin<0||c.early.some(t=>t.price*a.rate/100*(1-a.fee/100)<2*s.cost)||c.late.some(t=>t.price<2*s.cost))?'Убыток':a.reserve>s.budget?'Бюджет':
   a.risk< -2000?'Риск потерь':a.gain<1000?'Прирост меньше порога':''
 }
 list.sort((a,b)=>b.gain-a.gain||b.risk-a.risk||a.reserve-b.reserve||a.limit-b.limit)
 const best=list.find(a=>!a.block)
 const reason=stock.U||!s.verified?'Сверить фонд':s.paused?'Пауза':base.reserve>s.budget?'Проверить бюджет базы':best===base&&base.cases.some(c=>c.margin<0)?'Проверить убыточный тариф':best===base?'Сохранить тариф':''
 return {stock,best:reason?base:best,base,list,reason,hold:!!reason}
}

// One demo Task. An event log, no external messages.
export function step(t,event){
 const {type,key,revision}=event
 if(t.seen.includes(key))return t
 if(!key||revision!==t.revision)throw Error('revision')
 const target={
  draft:{approve:'approved',auto:'approved'},
  approved:{send:'pending'}, pending:{unknown:'checking',ack:'active',reject:'closed'},
  checking:{ack:'active',reject:'closed'}, active:{stop:'stopping'},
  stopping:{closed:'reconciling'},reconciling:{settle:'closed'}
 }[t.state]?.[type]
 if(!target)throw Error('transition')
 if(['approve','auto','send'].includes(type)){
  if(!t.scope||!t.policy||t.hold||![2,3].includes(t.level)||!Number.isSafeInteger(t.reserve)||t.reserve<0||
    !Number.isSafeInteger(t.available)||t.reserve>t.available||
    (type==='send'&&(!t.grant||t.grant.level!==t.level||t.grant.revision!==revision||
    t.grant.policy!==t.policy||t.grant.reserve!==t.reserve||t.grant.scope!==t.scope))||
    (type==='auto'&&t.level!==3)||(type==='approve'&&!event.manager))throw Error('permission')
 }
 if(type==='settle'&&(!Number.isInteger(event.paid)||event.paid<0||event.paid>t.locked))throw Error('amount')
 const locked=type==='send'?t.reserve:target==='closed'?0:t.locked
 const paid=type==='settle'?event.paid:0
 const grant=target==="approved"?{level:t.level,revision,policy:t.policy,scope:t.scope,reserve:t.reserve}:null
 return {...t,grant,state:target,locked,available:t.available+t.locked-locked-paid,
  seen:[...t.seen,key],log:[...t.log,{type,key,revision,locked,paid}]}
}
export function quality(rows){
 const valid=rows.filter(r=>r.closed&&r.asOf<r.start&&r.start<=r.end&&
  [r.actual,r.pred,r.base,r.low,r.high].every(Number.isFinite)&&r.low<=r.high)
 const mean=f=>valid.length?valid.reduce((a,r)=>a+f(r),0)/valid.length:null
 const mae=mean(r=>Math.abs(r.pred-r.actual)),baseline=mean(r=>Math.abs(r.base-r.actual))
 const bias=mean(r=>r.pred-r.actual),coverage=mean(r=>+(r.low<=r.actual&&r.actual<=r.high))
 return {mae,baseline,bias,coverage,n:valid.length,
  promote:new Set(valid.map(r=>r.start)).size===valid.length&&valid.length>=30&&mae<baseline*.95&&Math.abs(bias)<=.5&&coverage>=.7&&coverage<=.9}
}
export function comparable(a,b,now){
 return ['date','nights','guests','meal','refund','currency','classId','taxIncluded','region'].every(k=>a[k]!=null&&a[k]===b[k])&&
 b.taxIncluded===true&&b.verified===true&&b.available===true&&b.total>0&&b.at<=now&&now-b.at<=3600000
}

// Paired, randomized blocks of equal available nights. Synthetic, whole RUB.
export function assess(pairs,required=30){
 if(!Number.isInteger(required)||required<2||pairs.length<required||
  new Set(pairs.map(p=>p.id)).size!==pairs.length||pairs.some(p=>!p.id||!p.closed||!p.randomized||
  !p.clean||![p.sales,p.refund,p.expense,p.control,p.nights].every(Number.isSafeInteger)||
  p.nights<=0||Math.min(p.sales,p.refund,p.expense)<0||p.refund>p.sales))
 return {decision:'wait'}
 const diffs=pairs.map(p=>(p.sales-p.refund-p.expense-p.control)/p.nights)
 const avg=a=>a.reduce((n,x)=>n+x,0)/a.length
 let seed=127
 const pick=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return diffs[Math.floor(seed/4294967296*diffs.length)]}
 const draws=Array.from({length:4000},()=>avg(diffs.map(pick))).sort((a,b)=>a-b)
 const low=draws[99],high=draws[3899]
 return {mean:avg(diffs),low,high,decision:low>0?'extend':high<0?'stop':'wait'}
}
export function batch(kind){
 return Array.from({length:30},(_,i)=>({id:i+1,closed:kind!=='open'||i!==0,randomized:true,clean:true,
  sales:135000+(i%5-2)*5000,refund:kind==='loss'?24000:kind==='mixed'?15000:4000,
  expense:30000,control:90000,nights:10}))
}
export function diagnose(x){
 if(!x.complete)return ['Сверить PMS','Восстановить пропуски до любых изменений цены']
 if(!x.open)return ['Восстановить продажи','Проверить закрытие канала и ограничения на даты']
 if(!x.capacity)return ['Согласовать смену','Сравнить доплату и маржу до открытия квоты']
 if(x.pace>1.15)return ['Защитить остаток','Снять собственную акцию и проверить повышение']
 if(x.views<0.8&&x.conversion>=0.95)return ['Вернуть показы','Проверить видимость и стоимость привлечения']
 if(x.views>=0.8&&x.conversion<0.8)return ['Проверить условия','Сверить доплаты и отмену до теста цены']
 return ['Наблюдать','Проверить темп на следующем срезе']
}
export function market(quotes,ref,now){
 const accepted=new Map()
 for(const q of quotes){
  if(!q.hotel||q.hotel===ref.hotel||!comparable(ref,q,now)||q.payment!==ref.payment||!q.payment||!Number.isSafeInteger(q.total))continue
  if(!accepted.has(q.hotel)||accepted.get(q.hotel).total>q.total)accepted.set(q.hotel,q)
 }
 const rates=[...accepted.values()].map(q=>q.total).sort((a,b)=>a-b)
 return {count:rates.length,median:rates.length<3?null:(rates[Math.floor(rates.length/2)]+rates[Math.floor((rates.length-1)/2)])/2}
}


export const start27=()=>({v:1,config:{...setup,scope:'promo',policy:1},phase:'draft',history:[],results:[],used:0,run:1,seen:[]})
export const sum27=a=>a.reduce((n,x)=>n+x,0)
const cash=n=>Math.round(n).toLocaleString('ru-RU')+' ₽'
const signed=n=>(n>0?'+':'')+cash(n)
const title27=a=>!a?'Нет плана':a.rate===100?(a.fee?'Открыть OTA':'Сохранить цену'):(a.rate>100?'Повысить цену на ':'Снизить цену на ')+Math.abs(100-a.rate)+'%'
export function calculate(t){
 const s=t.config
 return director({...s,budget:Number.isSafeInteger(s.budget)?s.budget-t.used+(t.phase==='closed'?t.results[0].spent:0):null})
}
export function move27(t,event){
 if(event.v!==t.v)throw Error('План изменился. Обновите расчёт.')
 const {type}=event
 const r=calculate(t),a=r.best,s=t.config
 const commit=(fields,message)=>({...t,...fields,v:t.v+1,history:[{v:t.v+1,message},...t.history].slice(0,100)})
 if(type==='edit'){
  if(t.phase==='closed')throw Error('Сначала создайте следующий план')
  const config={...s,...event.patch,policy:s.policy+1}
  if(config.budget<t.used)throw Error('Уже потрачено '+cash(t.used)+'. Укажите больший бюджет.')
  const next=calculate({...t,config})
  const prior=t.phase==='active'?'Показы остановлены в демо. Резерв снят. ':t.phase==='approved'?'Прежнее согласование отменено. ':''
  return commit({config,phase:'draft',task:null},prior+(event.note||'Пересчёт')+' · '+(r.reason||title27(a))+' → '+(next.reason||title27(next.best))+' · '+signed(next.best?.gain??0))
 }
 if(type==='next'&&t.phase==='closed'){
  const last=t.results[0], late=Math.round(t.results.slice(0,3).reduce((n,x)=>n+x.requests,0)/Math.min(3,t.results.length))
  return commit({phase:'draft',run:t.run+1,task:null,config:{...s,late:Math.min(6,late),policy:s.policy+1,paused:last.delta<0}},'Новый учебный прогон · поздний спрос '+late+' по завершённым прогонам'+(last.delta<0?' · пауза после потери':''))
 }
 if(type==='stop'&&['active','approved'].includes(t.phase))return commit({phase:'draft',task:null,config:{...s,paused:true}},'План остановлен до продаж. Резерв освобождён.')
 if(r.hold||s.level===1)throw Error(r.reason||'Доступен только просмотр')
 const scope=JSON.stringify([t.run,s,a.rate,a.limit,a.fee,a.mid.early])
 const call=(task,k,fields={})=>step(task,{key:t.run+':'+t.v+':'+k,revision:task.revision,type:k,...fields})
 if(type==='approve'&&t.phase==='draft'){
  let task={revision:t.v,state:'draft',scope,policy:s.policy,level:s.level,available:s.budget-t.used,locked:0,reserve:a.reserve,seen:[],log:[]}
  task=call(task,s.level===3?'auto':'approve',{manager:s.level===2})
  const approved=commit({task,phase:'approved'},(s.level===3?'По правилу L3':'Согласовано управляющим')+' · '+title27(a))
  return s.level===3?move27(approved,{v:approved.v,type:'send'}):approved
 }
 if(type==='send'&&t.phase==='approved'){
  const pending=call({...t.task,policy:s.policy,scope,level:s.level,reserve:a.reserve,available:s.budget-t.used},'send')
  return commit({phase:'active',task:call(pending,'ack')},'Канал подтвердил показ в демо · резерв '+cash(a.reserve))
 }
 if(type==='close'&&t.phase==='active'&&[0,1,2].includes(event.index)){
  const i=event.index,c=a.cases[i]
  let task=call(call(t.task,'stop'),'closed')
  task=call(task,'settle',{paid:c.reserve})
  const entry={run:t.run,requests:Math.max(0,s.late+i-1),index:i,margin:c.margin,delta:a.delta[i],estimate:a.gain,spent:c.reserve,orders:c.early.length+c.late.length,shifts:c.shifts,portions:c.portions}
  return commit({phase:'closed',task,used:t.used+c.reserve,results:[entry,...t.results]},'Период закрыт · эффект в модели '+signed(entry.delta)+' · остаток резерва возвращён')
 }
 throw Error('Действие недоступно')
}
export function horizon27(t,r,n){
 const a=r.best
 
 return Array.from({length:n},(_,i)=>{
 const j=i%7,cap=Object.values(t.config.rooms).filter(x=>x[j]!=='X'&&x[j]!=='H').length
 const seed=Object.values(t.config.rooms).filter(x=>x[j]==='B').length
 // Future weeks are illustrative, never sold by this weekly plan.
 const week=Math.floor(i/7)
 const busy=Math.round(seed*Math.exp(-week/6))
 if(week){
  const weekend=j===4||j===5
  const projected=t.config.noDemand?0:Math.max(0,1.3+(weekend?1.4:0)+t.config.pace*.45+t.config.late*.23+Math.sin(week*1.6)*.6)
  return {busy,cap,values:[-.8,0,.8].map(x=>Math.max(busy,Math.min(cap,Math.round(busy+projected*(1+x*Math.min(.9,.25+week/15))))))}
 }
 const values=[0,1,2].map(k=>{
 const c=a?.cases[t.phase==='closed'?t.results[0].index:k]
 const stays=c?[...c.early,...c.late]:[]
 return busy+stays.filter(x=>x.start<=11+j&&x.out>11+j).length
 })
 return {busy,cap,values}
 })
}

const css27=":host{box-sizing:border-box;display:block;min-width:0;width:100%;font:16px/1.48 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;color:#191a26;container-type:inline-size;--blue:#3126e7;--line:#e6e8f0;--muted:#60677a}*{box-sizing:border-box}button,input,select{font:inherit;color:inherit}button,select{cursor:pointer;background:#f1f3f8;border:none;border-radius:13px;padding:11px 15px;font-weight:550;font-size:15px}button:hover{box-shadow:inset 0 0 0 2px #a5a6eb}button:focus-visible,select:focus-visible,input:focus-visible{outline:3px solid #6761f9;outline-offset:2px}.primary{background:var(--blue);color:white}.link{background:transparent;color:var(--blue);padding:8px}.row,nav,header,footer,.line{display:flex;align-items:center;gap:10px;flex-wrap:wrap}header,footer,.line{justify-content:space-between}nav{gap:4px}nav button{background:transparent;color:var(--muted);font-size:15px}nav .on,.tag{background:#e8e7ff;color:var(--blue)}.tag{font-size:13px;border-radius:20px;padding:6px 11px;font-weight:600}h1,h2,h3,p{margin:0}h1{font-size:clamp(28px,4cqw,42px);letter-spacing:-.05em;line-height:1.13;font-weight:600}h2{font-size:25px;line-height:1.19;letter-spacing:-.035em;font-weight:600}h3{font-size:18px}small,label{font-size:14px;color:var(--muted)}p{max-width:70ch;color:#50566b}section,article,details{padding:24px;background:white;border-radius:24px;border:1px solid var(--line);min-width:0}article,section,.stack{display:flex;flex-direction:column;gap:16px}.pair{display:grid;grid-template-columns:1.25fr 1fr;gap:16px}.hero{background:linear-gradient(125deg,#eeedff,#f9f9ff);border-color:#dcdafe}.hero h2{font-size:clamp(25px,3.2cqw,35px)}.hero .amount{margin-top:8px}.amount{font-size:clamp(32px,5cqw,52px);font-weight:600;letter-spacing:-.05em;line-height:1.1;color:var(--blue)}.stamp{font-size:14px;font-weight:600;color:var(--blue)}.line{border-top:1px solid var(--line);padding:11px 0;gap:6px}.line b{font-variant-numeric:tabular-nums}.chart{display:flex;gap:clamp(2px,1cqw,12px);align-items:end;height:130px}.chart i{flex:1;background:#d7d4ff;border-radius:6px 6px 0 0;display:flex;align-items:end;overflow:hidden}.hero svg{max-width:100%;height:48px}.chart b{width:100%;background:#4940ef}.chart.dense{gap:2px}.cells{display:grid;grid-template-columns:48px repeat(7,1fr);gap:5px;align-items:center;text-align:center}.cells button{min-width:0;border-radius:10px;padding:12px 0;font-size:15px}.cells .E{background:#493ff0;color:white}.cells .L{background:#dcd9ff;color:#3126a8}.cells .F{background:#def7ee;color:#176947}.cells .X,.cells .H{background:#fff0d9;color:#895412}.cells .B{background:#f1f2f7;color:#686c79}.filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:14px}select{display:block;width:100%;margin-top:5px;color:#1c2335}summary{cursor:pointer;font-weight:600}details[open] summary{margin-bottom:18px}.scroll{overflow:auto}table{border-collapse:collapse;min-width:100%;font-size:15px}td,th{white-space:nowrap;text-align:left;padding:11px 14px 11px 0;border-bottom:1px solid var(--line)}.alert{background:#fff5e3;color:#7b4812;padding:14px;border-radius:12px}form{display:flex;gap:8px}input{min-width:0;flex:1;border:1px solid #cccfe0;border-radius:12px;padding:12px}.badge{background:white;border:1px solid var(--line);color:#322ed0}button[disabled]{cursor:default;box-shadow:none}.tiny{padding:14px 18px;margin:0 0 14px;border-radius:18px;background:#efefff}.tiny b{color:#2e27ba}.tiny small{display:block}.tiny button{background:white;color:#3027b9}\n@container(max-width:740px){.pair{grid-template-columns:1fr}section,article,details{padding:17px;border-radius:19px}.cells{grid-template-columns:32px repeat(7,1fr);gap:3px}.cells button{font-size:13px}nav button{padding:9px 10px;font-size:14px}.filters{grid-template-columns:1fr 1fr}select{padding:10px 6px;font-size:14px}.line{font-size:14px}h2{font-size:22px}.row button{flex-grow:1}.tiny{margin:8px 0}form{flex-wrap:wrap}}\n"
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(k,label,c='')=>'<button type="button" class="'+c+'" data-do="'+k+'">'+label+'</button>'
const line=(key,val)=>'<div class="line"><span>'+key+'</span><b>'+val+'</b></div>'
const select=(key,label,val,items)=>'<label>'+label+'<select data-config="'+key+'">'+(items.some(x=>(Array.isArray(x)?x[0]:x)===val)?items:[val,...items]).map(x=>{const [v,l]=Array.isArray(x)?x:[x,x];return '<option value="'+v+'" '+(v===val?'selected':'')+'>'+l+'</option>'}).join('')+'</select></label>'
const date27=n=>new Date(Date.UTC(2027,0,10+n)).toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'})
export function mount27(host,opts={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 let t=opts.state||start27(),view=opts.view||'sales',err='',days=7,answer='',focus='',r
 const facts=opts.facts
 const events=new AbortController()
 const on=(k,f)=>root.addEventListener(k,f,{signal:events.signal})
 function change(type,fields={}){
  try{
   const next=move27(t,{type,...fields,v:t.v})
   if(opts.persist?.(next,t.v)===false)throw Error('Есть более новая версия. Откройте план заново.')
   t=next;err=''
  }catch(e){err=e.message}
 }
 function draw(){
  r=calculate(t)
  const {base,best:a,reason,stock}=r,s=t.config,closed=t.phase==='closed',active=t.phase==='active',approved=t.phase==='approved'
  const idx=closed?t.results[0].index:1,c=a?.cases[idx],delta=closed?t.results[0].delta:a?.gain||0
  const label=closed?'Период закрыт':active?'Кампания запущена':approved?'Ожидает запуска':reason||title27(a)
  const amount=signed(delta)
  const state=closed?'Эффект в симуляции':reason?'Изменение не запущено':'Ожидаемый прирост маржи'
  const log=t.history.map(x=>line('№ '+x.v,esc(x.message))).join('')
  let h='<style>'+css27+'</style>'
  if(opts.compact){
   root.innerHTML=h+'<header class="tiny"><div><b>Спрос и тарифы · '+label+'</b><small>Демо · '+state+' '+amount+' · версия '+t.v+'</small></div>'+btn('full','Спрос и тарифы →')+'</header>';return
  }
  h+='<div class="stack"><header><span class="stamp">8ty　/　Чепош Парк</span><span class="tag">Демо · без отправок</span></header><header><h1>Спрос и тарифы</h1>'+(opts.exit?btn('exit','← К разделу','link'):btn('reset','Сбросить демо','link'))+'</header>'
  if(facts?.series){
   const series=facts.series
   h+='<details><summary>Чепош · 31 декабря 2026　/　Сначала сверить фонд</summary><p>За 16 января нет строки. Оставляю цены без изменений до сверки доступных ночей с PMS. Изменение числа броней с 29 по 31 декабря показано ниже.</p>'+[0,7,14].map((j,i)=>{const a=series.slice(j+4,j+11).filter(x=>x!=null);return line((4+j)+'–'+(10+j)+' января · '+a.length+' дат',facts.weeks[i]+' → '+sum27(a))}).join('')+'<small>Срезы админки. Это число броней по датам заезда. Модель ниже использует отдельный учебный фонд.</small></details>'
  }
  h+='<nav>'+[['sales','Решение'],['ops','Операции'],['agent','Агент'],['log','История']].map(([k,l])=>btn('tab:'+k,l,view===k?'on':'')).join('')+'</nav>'
  if(err)h+='<div class="alert" role="alert">'+esc(err)+'</div>'
  const actions=closed?btn('next','Следующий прогон','primary'):active?btn('tab:log','Сверить итог','primary')+btn('stop','Остановить'):approved?btn('send','Запустить в демо','primary')+btn('stop','Отменить'):s.paused?btn('resume','Снять паузу','primary'):reason||s.level===1?btn('settings','Проверить условия','primary'):btn('approve',s.level===3?'Выполнить по правилу':'Согласовать план','primary')
  const description=!c?'Уточните ограничения до запуска.':closed?'Маржа '+cash(c.margin)+' против '+cash(base.cases[idx].margin)+' без изменений.':reason==='Сохранить тариф'?'Среди допустимых вариантов нет достаточного прироста.':reason?'План приостановлен. '+(s.paused?'Возобновите расчёт после проверки.':'Проверьте условия и себестоимость.'):(a.fee?'OTA':'Прямые продажи')+' · до '+a.limit+' заездов на две ночи. '+(a.rate<100?'Скидка увеличивает ранние продажи.':a.rate>100?'Поздний спрос позволяет удержать более высокую цену.':'Дополнительный спрос покрывает комиссию.')+' Диапазон эффекта от '+cash(a.risk)+' до '+cash(Math.max(...a.delta))+'.'
  const ref={hotel:'Свой',date:'2027-01-11',nights:2,guests:2,meal:0,refund:true,currency:'RUB',classId:1,taxIncluded:true,region:1,verified:true,available:true,at:0,payment:'card'}
  const quotes=[28600,31900,33400,24400,30100].map((total,i)=>({...ref,total,hotel:'Аналог '+(i+1),refund:i!==3,at:i===4?-4000000:0}))
  const marketIndex=market(quotes,ref,1)
  const controls='<details id="settings"><summary>Условия и полномочия · L'+s.level+'　/　'+cash(s.cost)+' за ночь</summary><div class="stack"><div class="row">'+btn('case:low','Слабый спрос')+btn('case:wait','Поздний спрос')+btn('case:peak','Пик')+btn('case:none','Нет заявок')+'</div><div class="filters">'+[
   select('pace','Ранний спрос',s.pace,[[-2,'Слабый'],[0,'Обычный'],[2,'Высокий']]),
   select('late','Поздние запросы',s.late,[0,1,2,3,4,5,6]),
   select('cost','Затраты за ночь, ₽',s.cost,[4500,7500,12000,20000]),
   select('budget','Бюджет, ₽',s.budget,[0,2000,5000,20000,50000]),
   select('cap','Макс. скидка, %',s.cap,[0,5,10,15]),
   select('maxUp','Рост цены до, %',s.maxUp,[0,5,10,15]),
   select('staff','Минут в смене',s.staff,[0,15,30,60]),
   select('robot','Робот',+s.robot,[[1,'Доступен'],[0,'Ремонт']]),
   select('verified','Фонд',+s.verified,[[1,'Сверен'],[0,'Нужна сверка']]),
   select('level','Доступ агента',s.level,[[1,'L1 · Просмотр'],[2,'L2 · Согласование'],[3,'L3 · Авто']])
   ].join('')+'</div><small>Изменение условий отменяет согласование и останавливает учебную кампанию до продаж. L3 действует только в симуляции. '+(s.noDemand?'Спрос отключён. Измените поток запросов.':'')+'</small></div></details>'
  if(view==='sales'||view==='ops'){
   h+='<div class="pair"><article class="hero"><span class="stamp">✦　Агент отеля · 11–17 января 2027</span><h2>'+label+'</h2><p>'+description+'</p><div><div class="amount">'+amount+'</div><small>'+state+' · прогон '+t.run+'</small></div>'+(c&&!reason&&!closed?'<div class="row"><small>Без изменений '+cash(base.mid.margin)+' → по плану '+cash(c.margin)+'</small></div>':'')+'<div class="row">'+actions+btn('tab:agent','Обсудить','badge')+'</div></article>'
   h+='<article><header><h3>'+(view==='ops'?'Нагрузка смены':'Экономика недели')+'</h3><span class="tag">№ '+t.v+'</span></header>'
   if(c)h+='<div>'+(view==='ops'?line('Заезды',c.early.length+c.late.length)+line('Завтраки',c.portions+' порц.')+line('Докупить',c.packs+' уп.')+line('Сверх смены',c.extra+' мин'):line('Продажи',cash(c.gross))+line('Переменные расходы',cash(c.variable))+line('Комиссия',cash(c.fee))+line('Продвижение и ресурсы',cash(c.reserve))+line('Маржа',cash(c.margin)))+'</div><small>'+(closed?'Итог симуляции':'Средний сценарий · прирост '+signed(a.delta[idx])+'. На главной показан взвешенный эффект трёх сценариев.')+'</small>'
   h+='</article></div>'+(closed?'':controls)
   if(c){
    if(view==='ops')h+='<article><h2>План уборки</h2><p>'+(closed?'Учебные заезды подтверждены.':'Прогноз до подтверждения заездов.')+'</p><div>'+c.shifts.map(x=>line(x.date+' января',x.minutes+' мин · дополнительно '+x.extra+' мин')).join('')+'</div><small>Робот снимает 10 минут в день работы. Сверхурочные '+cash(c.extra*10)+', закупка '+cash(c.packs*740)+'.</small></article>'
    const bars=horizon27(t,r,days)
    h+='<article><header><h2>Занятость по ночам</h2><nav>'+[7,30,90].map(n=>btn('days:'+n,n+' дн.',n===days?'on':'')).join('')+'</nav></header><p>11 января – '+date27(days)+' · '+sum27(bars.map(x=>x.busy))+' занято, ещё '+sum27(bars.map(x=>x.values[1]-x.busy))+' по плану</p><small>Сценарии · '+[0,1,2].map(k=>sum27(bars.map(x=>x.values[k]))).join(' / ')+' занятых ночей</small><div class="chart '+(days>7?'dense':'')+'">'+bars.map((x,i)=>'<i title="'+date27(i+1)+' · '+x.values[1]+' из 6" style="height:'+100*x.values[1]/6+'%"><b style="height:'+100*x.busy/Math.max(1,x.values[1])+'%"></b></i>').join('')+'</div><small>Синий — занято · сиреневый — план. '+(days===7?'Учебная неделя.':'После 17 января — модель по дням недели и глубине продаж, без данных PMS. Кампания действует только в первую неделю.')+'</small></article>'
    h+='<article><header><h2>Шахматка</h2><small>11–17 января · '+stock.slots.length+' окон по две ночи</small></header><div class="cells"><span></span>'+Array.from({length:7},(_,i)=>'<small>'+(11+i)+'</small>').join('')+Object.entries(s.rooms).map(([id,l])=>'<b>'+id+'</b>'+[...l].map((k,i)=>{
     const hit=x=>x.id===id&&x.start<=11+i&&x.out>11+i
     const st=c.early.some(hit)?'E':c.late.some(hit)?'L':k
     const name={E:'Ранняя',L:'Поздняя',B:'Занято',F:'Свободно',X:'Ремонт',H:'Удержание'}[st]
     return '<button aria-label="Дом '+id+', '+(11+i)+' января · '+name+'" class="'+st+'" '+(closed||!['X','F'].includes(k)?'disabled':'data-do="cell:'+id+':'+i+'"')+'>'+name[0]+(st==='X'?'м':'')+'</button>'
    }).join('')).join('')+'</div><small>З — занято · С — свободно · Р / П — ранняя и поздняя продажи · У — удержание · Рм — ремонт. Нажмите доступную ночь, чтобы добавить или снять ремонт.</small></article>'
    h+='<details><summary>Цены и доходность каждого заезда</summary>'+[...c.early,...c.late].map(x=>{
     const early=c.early.includes(x),sale=Math.round(x.price*(early?a.rate:100)/100)
     return line('Дом '+x.id+' · '+x.start+'–'+x.out+' янв',cash(sale)+' · остаток '+cash(sale-s.cost*2-(early?Math.round(sale*a.fee/100):0)))
    }).join('')+'<small>Остаток после затрат на ночи и комиссии. Общие расходы недели вычитаются один раз.</small></details>'
    h+='<details><summary>Рынок · '+cash(marketIndex.median)+' за две ночи</summary><p>Учебные аналоги · 11–13 января, двое взрослых, без питания, со сборами и возвратом. Медиана трёх сопоставимых цен. Цены не получены из внешних каналов.</p>'+quotes.map(q=>line(q.hotel+' · '+(!q.refund?'без возврата':q.at<0?'старше часа':'в сравнении'),cash(q.total))).join('')+'<small>Ориентир для проверки. Изменение цены определяется экономикой продаж.</small></details>'
    h+='<details><summary>Сравнить стратегии · '+r.list.length+' расчётов</summary><div class="scroll"><table><tr><th>Тариф</th><th>Квота</th><th>Прирост</th><th>Риск</th><th>Условие</th></tr>'+r.list.map(x=>'<tr><td>'+(x.fee?'OTA':'Прямой')+' '+(x.rate-100)+'%</td><td>'+x.limit+'</td><td>'+signed(x.gain)+'</td><td>'+signed(x.risk)+'</td><td>'+(x===base?'База':x.block||'Допустимо')+'</td></tr>').join('')+'</table></div><small>Спрос задан на трёх траекториях с весами 25, 50 и 25%. Квоты и ставки сравниваются с обычными продажами.</small></details>'
   }
  }
  if(view==='agent'){
   const diag=diagnose({complete:s.verified,open:true,capacity:!!c,pace:s.pace===2&&!s.noDemand?1.32:1,views:s.noDemand?0:1,conversion:s.pace===-2?.7:1})
   h+='<article><h3>'+diag[0]+'</h3><p>'+diag[1]+'.</p><small>Сигналы учебного сценария · повторная проверка при смене условий</small></article>'
   h+='<article class="hero"><span class="stamp">✦　Рабочая сессия · план № '+t.v+'</span><h2>'+label+'</h2><p>'+description+'</p><div>'+line(state,amount)+line('Остаток бюджета',cash(s.budget-t.used-(t.task?.locked||0)))+'</div></article>'
   h+='<article><h2>Обсудить план</h2><div class="row">'+['Почему?','Без скидок','Без робота','Бюджет 5000','Риск'].map((l,i)=>btn('ask:'+i,l)).join('')+'</div><form><input aria-label="Поручение" required maxlength="160" placeholder="Например, скидка до 5%"><button class="primary">Спросить</button></form><small>Локальный деморежим. Изменения условий сразу пересчитывают план и сбрасывают согласование.</small><p role="status">'+esc(answer)+'</p>'+btn('tab:sales','Вернуться к решению','primary')+'</article>'
  }
  if(view==='log'){
   h+='<article class="hero"><h2>Результаты симуляции</h2><div class="amount">'+signed(sum27(t.results.map(x=>x.delta)))+'</div><p>Сумма эффектов независимых учебных прогонов · '+t.results.length+'. Реальные поступления сюда не включены.</p><div>'+line('Потрачено',cash(t.used))+line('В резерве',cash(t.task?.locked||0))+line('Свободно',cash(s.budget-t.used-(t.task?.locked||0)))+'</div>'
   if(closed)h+='<p>Сравнение с расчётной базой. Без контрольной группы дополнительный доход реального отеля не установлен.</p>'
   if(active)h+='<h3>Сколько поступило поздних заявок?</h3><div class="row">'+[0,1,2].map(i=>btn('close:'+i,Math.max(0,s.late+i-1)+' · '+signed(a.delta[i]),i===1?'primary':'')).join('')+'</div><small>Выбор закрывает учебную неделю и списывает расходы по сценарию.</small>'
   else h+='<div class="row">'+(closed?actions:btn('tab:sales','Открыть решение'))+'</div>'
   h+='</article>'
   for(const x of t.results)h+='<details><summary>Прогон '+x.run+' · '+signed(x.delta)+'</summary>'+line('Ожидалось',signed(x.estimate))+line('Отклонение',signed(x.delta-x.estimate))+line('Заезды',x.orders)+line('Расходы из бюджета',cash(x.spent))+'<p>Следующий прогон использует среднее число поздних заявок за три последних периода. При потере применяется пауза.</p></details>'
   h+='<article><h3>Действия агента и управляющего</h3><div>'+ (log||'Изменений ещё не было.')+'</div></article>'
  }
  h+='<footer><small>Демо · цены, спрос и доступность смоделированы</small>'+ (opts.exit?btn('reset','Сбросить демо','link'):'')+'</footer></div>'
  root.innerHTML=h
 }
 function edit(patch,note){change('edit',{patch,note})}
 function ask(q){
  const key=q.toLowerCase().replace(/(\d)\s+(?=\d)/g,'$1'),n=Number(key.match(/\d+/)?.[0])
  if(/без скид/.test(key))edit({cap:0},'Без скидок')
  else if(/без робот/.test(key))edit({robot:false},'Робот недоступен')
  else if(/бюджет/.test(key)&&Number.isSafeInteger(n)&&n>=t.used)edit({budget:n},'Бюджет '+cash(n))
  else if(/скид/.test(key)&&Number.isInteger(n)&&n<=15)edit({cap:n},'Скидка до '+n+'%')
  else if(/почему|риск|марж/.test(key)){
   const a=r.best
   answer=a?'Сравнил '+r.list.length+' вариантов. Эффект при разном позднем спросе — '+a.delta.map(signed).join(' / ')+'. '+(r.reason||'Учитываю комиссию, переменные затраты, закупки и доплату смене. При потере более 2 000 ₽ вариант исключается.') :r.reason;return
  }else{answer='Уточните предел скидки от 0 до 15%, бюджет в рублях или спросите о риске.';return}
  const next=calculate(t)
  answer=err||'Пересчитал. '+(next.reason||title27(next.best))+' · '+signed(next.best?.gain||0)+'.'
 }
 on('submit',e=>{e.preventDefault();ask(e.target.querySelector('input').value);draw()})
 on('change',e=>{
  const k=e.target.dataset.config
  if(!k)return
  const val=+e.target.value
  edit({[k]:['robot','verified'].includes(k)?!!val:val,...(['pace','late'].includes(k)?{noDemand:false}:{})},e.target.parentElement.firstChild.textContent+' · '+e.target.selectedOptions[0].textContent)
  draw();root.querySelector('#settings').open=true;root.querySelector('[data-config="'+k+'"]').focus({preventScroll:true})
 })
 on('click',e=>{
  const act=e.target.closest('button')?.dataset.do
  if(!act)return
  const [k,v,i]=act.split(':')
  if(k==='exit')return opts.exit()
  if(k==='full')return opts.open()
  if(k==='settings'){const el=root.querySelector('#settings');el.open=true;el.scrollIntoView({block:'center'});return}
  if(k==='tab'){view=v;answer='';err=''}
  else if(k==='days')days=+v
  else if(k==='case'){
   const [pace,late]={low:[-2,0],wait:[0,6],peak:[2,6],none:[0,0]}[v]
   edit({pace,late,noDemand:v==='none'},'Изменение спроса')
  }else if(k==='cell'){
   const l=t.config.rooms[v]
   edit({rooms:{...t.config.rooms,[v]:l.slice(0,+i)+(l[i]==='X'?'F':'X')+l.slice(+i+1)}},'Дом '+v+' · '+(11+Number(i))+' января')
  }else if(k==='ask')ask(['Почему?','Без скидок','Без робота','Бюджет 5000','Риск'][v])
  else if(k==='resume')edit({paused:false},'Снята пауза')
  else if(k==='reset'){
   if(!confirm('Сбросить все учебные прогоны, бюджет и историю?'))return
   const next={...start27(),v:t.v+1}
   if(opts.persist?.(next,t.v)!==false)t=next
   view='sales';err=''
  }else change(k,{index:+v})
  draw()
  if(k==='days'||k==='case')root.querySelector('[data-do="'+act+'"]')?.focus({preventScroll:true})
  if(['tab','next','approve','send','close','case'].includes(k))host.scrollIntoView({block:'start'})
 })
 draw()
 return ()=>{events.abort();root.replaceChildren()}
}
