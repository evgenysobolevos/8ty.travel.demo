import {linen19,signals19,valid19,risk19,why19} from './monitor19.mjs'
import {fresh16,inspect16,close16,rates16} from './hotel16.mjs'
import {rub} from './control.mjs'
export const channels=['Telegram','Письмо','QR на стойке']
export const names={linen:'Бельё к заездам',offer:'Продление проживания',reach:'Приглашения в 8ty',catalog:'Вместимость дома',desk:'График стойки',clean:'Подготовка номеров',stock:'Закупка завтраков',support:'Замена робота'}
export const tools17={linen:'8ty Connect · прачечные',offer:'TravelLine · прямой тариф',reach:'8ty Connect · каналы',catalog:'CMS · проверка',desk:'PMS · смены',clean:'KEENON · уборка',stock:'8ty Connect · закупки',support:'Подрядчик · уборка'}
const staff={linen:'Хаускипинг',offer:'Продажи',reach:'Консьерж',catalog:'Ресепшен',desk:'Ресепшен',clean:'Хаускипинг',stock:'Кухня',support:'Хаускипинг'}
export const initial17=(run=1)=>({run,rev:0,cap:20000,limit:3500,channel:0,rate:15,blocked:false,fault:false,paused:false,levels:{linen:3,offer:2,reach:2,catalog:1,clean:3,stock:3,desk:3,support:2},records:{},history:[]})
const sum=(items,key)=>items.reduce((n,r)=>n+key(r),0)
const copy=(z)=>({...z,rev:z.rev+1,history:[...z.history],records:{...z.records}})
const log=(z,id,text,now)=>z.history.unshift({id,text,now,seq:z.history.length+1})
function audience(a,c,price,delivery){
 const rate=[34,24,16][c]
 return a.audience.map((b,i)=>{
  const reason=b.reason||(c===1&&i%6===1?'Нет email':c===2&&i%4===0?'Без визита на стойку':'')
  const sent=!reason,active=sent&&(c!==0||(i*53+7)%100<delivery)&&((i*37+3)%100)<rate
  const value=active&&i%5!==1,newUser=active&&i%4!==0
  const bought=value&&i%3===0,partner=bought&&i%2===0
  const attribution=partner&&newUser
  return {...b,reason,sent,active,value,newUser,bought,partner,attribution,fee:attribution?500:0,pay:bought?(partner?10000:price):0,
   service:!value?'':partner?'Экскурсия':bought?'Завтрак':i%2?'Маршрут':'Время заезда',
   d7:newUser&&value&&i%7!==0,d30:newUser&&value&&i%7!==0&&i%5===0,d90:newUser&&value&&i%7!==0&&i%5===0&&i%3===0}
 })
}
export function model17(z,shift,price){
 const x={...fresh16(),stage:4,rate:z.rate,records:z.records,levels:z.levels,cap:z.cap,blocked:z.blocked}
 const a=inspect16(x,shift,price)
 a.t.allOpen=a.t.open
 const organic=z.records.offer?.status==='done'?z.organicSold??7:signals19(z).organic
 if(Number.isInteger(z.day)||organic!==7){
  if(Number.isInteger(z.day))a.t.open=a.t.allOpen.filter(r=>r.day===z.day)
  a.rates=rates16(a.t.open,organic)
  a.offer=a.rates.grid.find(r=>r.rate===z.rate)||a.rates.best
 }
 const delivery=z.records.reach?.status==='done'?z.deliverySent??100:signals19(z).delivery
 const options=channels.map((name,i)=>{
  const list=audience(a,i,price,delivery),sent=list.filter(b=>b.sent).length,unit=[5,2,0][i],cost=unit*sent
  const expected=Math.round(sent*[.34,.24,.16][i]*(i===0?delivery/100:1))
  return {list,sent,name,unit,cost,expected,net:Math.round(expected*(.14*price*.6+.06*500))-cost}
 })
 const ch=options[z.channel]
 Object.assign(a,{audience:ch.list,sent:ch.sent,active:ch.list.filter(r=>r.active).length})
 const finished=id=>z.records[id]?.status==='done'
 const v=close16({...x,stage:finished('reach')&&!z.refund?2:4},a)
 const linen=linen19(z,v)
 a.spent+=linen.spent
 a.balance-=linen.spent
 const packs=Math.ceil(Math.max(0,Math.round(a.t.guests.length*1.3)+12-120)/6)
 const suppliers=[{name:'Локальный поставщик',cost:packs*312+300,time:'06:30'},{name:'Оптовый склад',cost:packs*290+850,time:'07:00'},{name:'Экспресс',cost:packs*380,time:'05:45'}].sort((a,b)=>a.cost-b.cost)
 const stock=suppliers[0].cost,stockSave=suppliers.find(r=>r.name==='Экспресс').cost-stock
 const robot=a.tasks.find(q=>q.id==='clean').tool.includes('Робот')
 const baseClean=Math.ceil(a.clean*950/60)
 const fallback=robot?Math.ceil(90*950/60):0
 const support=Math.max(0,v.revised-a.clean)*16+(z.fault?fallback:0)
 const fee=finished('reach')?ch.cost:0
 const saving=linen.saved+(finished('stock')?stockSave:0)+(finished('clean')?baseClean-a.cleaning:0)+(finished('desk')?a.extra*5:0)-(finished('support')?z.records.support.cost:0)
 const direct=v.sales-v.foodCost+v.reward-fee
 const net=v.lift+direct+saving
 const platform=v.commission+fee-v.reward-v.tools
 const value={linen:linen.gain,desk:a.extra*5,clean:baseClean-a.cleaning,stock:stockSave,offer:finished('offer')?v.lift:a.offer.net,reach:finished('reach')?direct:ch.net,support:-support,catalog:0}
 const base=a.tasks.map(q=>({...q}))
 const tasks=[...base,
 ...(linen.missing||z.records.linen?[{id:'linen',title:'Нужны комплекты белья · '+linen.missing,cost:linen.cost,tab:3,text:linen.best.title+' · '+linen.best.eta+' мин до поставки. Срок — '+linen.sig.deadline+' мин. Цена '+rub(linen.cost)+'.'}]:[]),{id:'stock',title:'Заказать '+packs+' упаковок',cost:stock,tab:3,text:suppliers[0].name+' · поставка к '+suppliers[0].time+'. В упаковке 6 порций.'},
 ...(support||z.records.support?[{id:'support',title:'Закрыть нехватку уборки',cost:support,tab:3,text:'Подрядчик подтвердил замену. Доплата '+rub(support)+'.'}]:[])]
 for(const q of tasks){
  const k=q.id,r=z.records[k]
  if(k==='offer')Object.assign(q,{title:'Продлить проживание со скидкой '+z.rate+'%',text:'Свободных ночей — '+a.t.open.length+'. Ожидаю продлений — '+a.offer.nights+'. Базовый спрос и затраты уже вычтены.'})
  if(k==='reach')Object.assign(q,{title:'Предложить помощь до заезда',text:ch.name+' · '+ch.sent+' контактов после проверки. Ожидаю '+ch.expected+' активаций. Рассылка Чепоша на паузе.',cost:ch.cost})
  q.tool=tools17[k];q.owner=staff[k];q.level=z.levels[k]??(k==='linen'?3:2);q.status=r?.status||'new';q.value=value[k]
  q.stop=z.off?.[k]?'Сервис отключён':z.blocked||a.t.incomplete?'Сверка PMS':z.paused?'Агент на паузе':q.cost>a.balance?'Недостаточно бюджета':k==='offer'&&!a.t.open.length?'Нет подходящих ночей':k==='offer'&&z.rate>15?'Лимит скидки 15%':k==='offer'&&a.offer.net<=0?'Скидка не окупается':k==='reach'&&ch.net<=0&&price?'Канал не окупается':k==='reach'&&!price?'Уточните цену завтрака':''
 }
 a.tasks=tasks
 
 const pending=tasks.filter(q=>q.status==='new').sort((a,b)=>risk19(b,z)-risk19(a,z))
 const waiting=tasks.filter(q=>q.status==='reserved')
 const done=tasks.filter(q=>q.status==='done')
 const channelCost=v.tools+v.reward,acquired=v.fresh.length
 const grossNew=sum(v.partners.filter(b=>b.newUser),r=>1500)+acquired*ch.unit+v.future
 return {organic,delivery,linen,x,a,v,options,ch,suppliers,packs,stockSave,baseClean,robot,fee,saving,direct,net,platform,tasks,pending,waiting,done,channelCost,acquired,grossNew}
}
function apply17(z,cmd,shift,price,now=Date.now()){
 if(cmd.rev!==undefined&&cmd.rev!==z.rev)return z
 const m=model17(z,shift,price),{id,type,value}=cmd
 const q=m.tasks.find(q=>q.id===id)
 const n=copy(z)
 const write=(status,actor)=>{n.records[id]={...n.records[id],status,actor,cost:q.cost,at:now}}
 if(type==='stream'){
  n.quiet=!z.quiet;log(n,'system',n.quiet?'Автообновление показаний выключено':'Наблюдение продолжено',now)
 }else if(type==='reading'&&!z.blocked&&!z.paused&&!m.a.t.incomplete&&value&&valid19(value)&&now>(z.readAt||0)){
  n.signals={...value};n.readAt=now;n.reads=(z.reads||0)+1
  const delta=['Базовый спрос '+value.organic+'%','Готово '+value.ready+' комплектов','поставка '+value.eta+' мин','доставка Telegram '+value.delivery+'%']
  log(n,'system',delta.join(' · '),now)
 }else if(type==='connect'&&q&&['new','reserved','skipped'].includes(q.status)&&id!=='catalog'){
  n.off={...z.off,[id]:!z.off?.[id]}
  if(q.status==='reserved'){delete n.records[id];n.levels={...z.levels,[id]:2};log(n,id,'Резерв снят · нужно новое согласование',now)}
  log(n,id,n.off[id]?'Сервис отключён':'Подключение проверено',now)
 }else if(type==='pms'||type==='pause'){
  const key=type==='pms'?'blocked':'paused'
  n[key]=!z[key];log(n,'system',type==='pms'?n.blocked?'PMS недоступна · исполнение остановлено':'PMS сверена · дубли исключены':n.paused?'Пауза по решению владельца':'Агент продолжил работу',now)
 }else if(type==='budget'&&[6000,10000,20000,40000].includes(value)&&value>=m.a.spent+m.a.reserved){
  n.cap=value;log(n,'system','Лимит '+rub(value),now)
 }else if(type==='level'&&(q?.status==='new'||(!q&&id==='linen'))&&id!=='catalog'&&[1,2,3].includes(value)){
  n.levels={...z.levels,[id]:value};log(n,id,'Правило L'+value,now)
 }else if(type==='cancel'&&q?.status==='reserved'){
  delete n.records[id];n.levels={...z.levels,[id]:2};log(n,id,'Резерв снят · нужно согласование',now)
 }else if(z.blocked||z.paused||m.a.t.incomplete)return z
 else if(type==='fault'&&m.robot&&!z.fault&&z.records.clean?.status==='done'){
  n.fault=true;log(n,'support','Робот не вышел на маршрут · найден подрядчик',now)
 }else if(type==='refund'&&z.records.reach?.status==='done'&&!z.refund&&m.v.partners.some(b=>b.attribution)){
  n.refund=true;log(n,'reach','Возврат экскурсии · обе комиссии сторнированы',now)
 }else if(!q)return z
 else if(type==='done'&&q.status==='reserved'&&!z.off?.[id]){
  if(id==='linen'){
   if(!m.linen.missing||m.linen.key!==z.records.linen.quote)return z
   const l=m.linen
   n.orders19=[...(z.orders19||[]),{now,units:l.missing,vendor:l.best.title,gain:l.gain,cost:l.cost,actor:z.records[id].actor,base:l.choices[2].cost}]
   delete n.records.linen
   n.review={...z.review,linen:false}
   log(n,id,'Принято '+l.missing+' компл. · '+l.best.title+' · списано '+rub(l.cost),now)
  }else{
   if(id==='offer')n.organicSold=signals19(z).organic
   if(id==='reach')n.deliverySent=signals19(z).delivery
   write('done',z.records[id].actor);log(n,id,'Исполнено · списано '+rub(q.cost),now)
  }
 }else if(type==='accept'&&q.status==='team'){
  if(id==='catalog'){write('done','staff');log(n,id,'Проверка принята · CMS без публикации',now)}
  else{delete n.records[id];n.levels={...z.levels,[id]:2};n.review={...z.review,[id]:true};log(n,id,'Сотрудник проверил · ожидается решение',now)}
 }else if(type==='return'&&q.status==='skipped'){delete n.records[id];log(n,id,'Снова на рассмотрении',now)}
 else if(q.status!=='new')return z
 else if(type==='target'&&id==='offer'&&(value===-1||m.a.t.allOpen.some(r=>r.day===value))){
  n.day=value===-1?null:value
  log(n,id,value===-1?'Вся неделя':'Выбрана ночь · '+m.a.t.days[value],now)
 }
 else if(type==='follow'&&['reach','offer'].includes(id)){
  n.manual={...z.manual,[id]:false};log(n,id,'Вернулся к выбору агента',now)
 }
 else if(type==='rate'&&id==='offer'&&[5,10,15,20].includes(value)){n.rate=value;log(n,id,'Скидка '+value+'%',now)}
 else if(type==='channel'&&id==='reach'&&[0,1,2].includes(value)){n.channel=value;log(n,id,channels[value],now)}
 else if(type==='team'&&!z.review?.[id]){write('team','staff');log(n,id,'На проверке · '+q.owner,now)}
 else if(type==='skip'){write('skipped','owner');log(n,id,'Отложено',now)}
 else if(type==='start'&&!q.stop&&q.level>1&&id!=='catalog'&&(!cmd.auto||q.level===3&&q.cost<=z.limit)){
  write('reserved',cmd.auto?'agent':'owner')
  if(id==='linen')n.records[id].quote=m.linen.key
  log(n,id,(cmd.auto?'L3':'Управляющий')+' · резерв '+rub(q.cost),now)
 }else return z
 return n
}
// Re-evaluate only uncommitted actions. Never rewrite a settled order.
export function transition17(z,cmd,shift,price,now=Date.now()){
 const n=apply17(z,cmd,shift,price,now)
 if(n===z)return z
 const before=model17(z,shift,price)
 const {type,id}=cmd
 if(type==='rate'||type==='channel')n.manual={...z.manual,[id]:true}

 let after=model17(n,shift,price)
 const reasons=[]
 const explain=(key,text)=>{
  log(n,key,text,now)
  reasons.push({key,text,now,rev:n.rev})
 }
 if(type==='follow'||type==='reading'||type==='done'||type==='target'||type==='budget'||type==='level'||type==='return'||type==='fault'){
  if(z.records.linen?.status==='reserved'&&n.records.linen&&n.records.linen.quote!==after.linen.key){
   delete n.records.linen
   explain('linen','Условия изменились. Снял резерв '+rub(z.records.linen.cost)+'. '+(after.linen.missing?'Пересчитал заказ.':'Поставка больше не нужна.'))
  }
  if(['team','skipped'].includes(n.records.linen?.status)&&!after.linen.missing){
   delete n.records.linen
   explain('linen','Дефицит закрыт. Покупка не нужна.')
  }
  if(after.linen.missing&&before.linen.key!==after.linen.key){
   explain('linen','Нехватка — '+after.linen.missing+' компл. '+why19(model17(n,shift,price),n,'linen'))
  }
  if(type==='reading'&&signals19(z).organic!==signals19(n).organic&&n.records.offer?.status!=='done'){
   if(n.records.offer?.status==='reserved'){
    delete n.records.offer
    explain('offer','Остановил публикацию до повторной проверки цены.')
   }
   explain('offer','Спрос без скидки '+signals19(z).organic+'% → '+signals19(n).organic+'%. '+(after.a.rates.best.net<=0?'Скидка не окупается. Оставляю прямую цену.':'Прогноз по текущему тарифу '+rub(before.a.offer.net)+' → '+rub(after.a.offer.net)+'.'))
  }
  if(type==='reading'&&n.records.reach?.status==='reserved'&&z.channel===0&&signals19(z).delivery!==signals19(n).delivery){
   delete n.records.reach
   explain('reach','Изменилась доставка Telegram. Снял резерв и пересчитал каналы.')
  }
  after=model17(n,shift,price)
  if(!n.records.reach&&!n.manual?.reach&&type!=='level'){
   const viable=after.options.filter(o=>o.cost<=after.a.balance&&o.net>0)
   const best=viable.sort((a,b)=>b.net-a.net)[0]
   if(best&&best.name!==after.ch.name){
    const was=after.ch
    n.channel=after.options.indexOf(best)
    explain('reach',was.name+' → '+best.name+'. '+(was.cost>after.a.balance?'Бюджета на прежний канал не хватает.':'Прогноз выше на '+rub(best.net-was.net)+'.')+' Рассылка не запущена.')
   }
  }
  if(!n.records.offer&&!n.manual?.offer&&after.a.rates.best.net>0&&n.rate!==after.a.rates.best.rate){
   const best=after.a.rates.best
   explain('offer','Изменил скидку с '+n.rate+'% до '+best.rate+'%. Прирост прогноза '+rub(best.net-after.a.offer.net)+'.')
   n.rate=best.rate
  }
  if(type==='fault')explain('support','Риск для уборки выше приоритета продаж. Передал замену на согласование.')
 }
 if(type==='reading'&&before.delivery!==after.delivery&&!n.records.reach&&!n.manual?.reach&&before.ch.name===after.ch.name)explain('reach','Доставка изменилась. Сохранил '+after.ch.name+' · прогноз '+rub(after.ch.net)+'.')
 if(type==='reading'&&n.manual?.reach&&!n.records.reach&&before.delivery!==after.delivery)explain('reach','Сохранил ваш выбор канала. '+why19(after,n,'reach'))
 if(type==='refund')explain('reach','После возврата вклад отеля снизился на 500 ₽, а 8ty — на 1 000 ₽.')
 if(type==='start'&&id!=='linen')reasons.push({key:id,text:why19(before,z,id),now,rev:n.rev})
 if(type==='done'&&id==='linen'){
  const last=n.orders19.at(-1)
  reasons.push({key:'linen',text:'Получено '+last.units+' компл. · '+last.vendor+'. Экономия '+rub(last.gain)+'.',rev:n.rev,now})
 }
 if(type==='done'&&id==='offer')explain(id,'Результат '+rub(after.v.lift)+' при прогнозе '+rub(before.a.offer.net)+'. '+(after.v.stays.length<before.a.offer.nights?'Спрос оказался ниже ожиданий.':'Спрос подтвердился.'))
 if(type==='done'&&id==='reach')explain(id,'Прогноз активаций — '+before.ch.expected+', получено — '+after.v.active.length+'. Повторная рассылка исключена.')
 n.reason19=[...reasons.reverse(),...(z.reason19||[])].slice(0,100)
 after=model17(n,shift,price)
 const prior=z.ledger19||[]
 const delta=after.net-before.net,share=after.platform-before.platform
 const rows=prior.length||(!before.net&&!before.platform)?prior:[{id:'start',now,delta:before.net,share:before.platform,actor:'opening',label:'Остаток на начало'}]
 const actor=type==='refund'?'refund':z.records[id]?.actor||'owner'
 if(delta||share||type==='done')n.ledger19=[...rows,{id,now,rev:n.rev,delta,share,actor,cost:after.a.spent-before.a.spent,label:type==='refund'?'Возврат экскурсии':names[id],why:type==='refund'?'Отмена комиссии и вознаграждения':why19(before,z,id)}]
 return n
}
export function seed17(shift,price,now,run=1){
 let z={...initial17(run),price,started:now}
 for(const [i,id] of ['desk','stock','clean'].entries()){
  z=transition17(z,{type:'start',id,auto:true},shift,price,now-(30-i*9)*60000)
  z=transition17(z,{type:'done',id},shift,price,now-(29-i*9)*60000)
 }
 return z
}
