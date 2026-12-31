// Guest shift model. No real identifiers or property totals belong here.
const date21=i=>new Date(Date.UTC(2026,11,28+i)).toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'}).replace('.','')
const money21=n=>n.toLocaleString('ru-RU')+' ₽'
const names21='Анна Елена Михаил Андрей Ирина Лев Мария Пётр Олег Вера Никита Юлия Павел София Артём Алёна Антон Дарья Денис Виктория Глеб Татьяна Борис Инна Ярослав Лариса Роман Полина Алексей Ольга Иван Светлана'.split(' ')
const family21='С К М В П Р Б Д Н Ю А Л'.split(' ')
const types21=['Дубль хаус','Модом Лайт с террасой','Апартаменты с купелью','Модом Комфорт с террасой','Стандарт на двоих','Бунгало с террасой','Барнхаус с купелью','Панорамик Хаус','Типи Хаус','Скай дом']
export function roster21(data){
 const rows=[]
 function add(day,count,bot,kind){
  for(let k=0;k<count;k++){
   const id=rows.length,stay=2+id%5
   const start=kind==='past'?-35-k*4:kind==='in'?-1-k%3:day
   const end=kind==='in'?(k<data.leaving?0:1+k%4):start+stay
   const visits=id===0||id===2?3:1+(id*7%5>2?1+id%3:0)
   const cat=day===0&&kind==='arrival'&&data.mix?.[k]!=null?data.mix[k]:id*3%types21.length
   let unit=101+k
   if(kind==='arrival'&&k>=data.leaving)unit=101+data.inhouse+k-data.leaving
   if(kind==='future')while(rows.some(r=>r.unit===unit&&r.end>start))unit++
   const price=(end-start)*(9200+cat*1200)
   rows.push({id,start,end,unit,cat:types21[cat],code:'D'+(8101+id),name:names21[id%32]+' '+family21[(id+Math.floor(id/32))%12]+'.',
    bot:k<bot,kind,visits,price,previous:(visits-1)*(34000+id%15*3050),family:id%4===0,
    winter:visits>1&&id%3!==1,jan:start>3||end>4||id%7===1,marketing:id%6!==5,spa:id%4===0||id%7===3,
    breakfast:id%3===0,review:kind==='past'&&k%3!==0?4+(k%4?1:0):0})
  }
 }
 add(0,data.days[0][0],data.days[0][2],'arrival')
 add(-1,data.inhouse,Math.min(4,data.inhouse),'in')
 data.days.slice(1).forEach(([n,,b],i)=>add(i+1,n,b,'future'))
 add(-10,32,0,'past')
 return rows
}
export function initial21(){
 return {tick:0,pause:false,off:{},states:{},events:[],draft:[],stock:1,auto:true,version:0,offers:[]}
}
const incidents21=[
 // sequence, guest, reason, response, alternative, price, cost, kind, minutes saved
 [0,3,'Второе обращение об отоплении','Предложить тёплый дом с повышением категории','Вызвать инженера и дать обогреватель',0,1200,'move',18],
 [0,1,'Водитель не подтвердил встречу','Согласовать резервную машину по прежней цене','Поручить встречу администратору',0,450,'ride',12],
 [0,0,'Приезд в 10:30, дом уже готов','Предложить ранний заезд','Оставить вещи бесплатно до 15:00',2000,0,'early',8],
 [0,2,'Третий визит, завтра день рождения','Подготовить комплимент в номер','Передать поздравление без подарка',0,650,'gift',7],
 [0,6,'Гость уточнил часы завтрака','Передать часы работы из каталога','Уточнить у ресторана',0,0,'faq',4],
 [0,9,'Гость подтвердил завтрак на двоих','Заказать два завтрака','Передать ресторану',1600,0,'food',8],
 [1,0,'Рейс задержан на 90 минут','Перенести встречу на 12:00 без доплаты','Передать координатору',0,0,'delay',11],
 [2,8,'Гость отозвал согласие на предложения','Убрать из рекламной аудитории','',0,0,'privacy',3],
 [3,12,'Запрос на баню в 19:00, гость согласен на 20:00','Забронировать свободное время на 20:00','Поставить в лист ожидания',6000,0,'bath',10],
 [4,16,'Нет свободной бани в 20:00','Предложить другое время завтра','Записать в лист ожидания',0,0,'wait',6],
 [5,4,'Гость запросил ужин без дополнительных услуг','Передать меню ресторана','Подключить официанта',0,0,'faq',4]
]
export function tasks21(s,people,policy){
 return [...incidents21,...(s.offers||[])].flatMap(([tick,index,why,action,alt,price,cost,key,minutes],id)=>{
  let g=key==='move'?people.find(p=>p.kind==='in'&&p.end>0):people.filter(p=>p.kind==='arrival')[index]
  if(key==='proposal')g=people[index]
  if(!g||tick>s.tick)return []
  if(key==='wait'&&s.stock>0&&!s.states[id]){why='Время 20:00 доступно, требуется согласие';action='Предложить свободное время на 20:00'}
  if(key==='bath'&&s.stock===0&&!s.states[id]){action='Время занято · предложить лист ожидания';price=0}
  const item=key==='food'?policy.food:key==='delay'?policy.ride:null
  if(key==='food'&&item?.price>0)price=Math.round(item.price*2)
  const hidden=item?.hidden===true||key==='early'&&(context22(s).load>=90||s.tick>0)
  if(key==='delay'&&s.review){why='Рейс задержан, нужно проверить ранний заезд';action='Перенести встречу и проверить условия возврата с гостем'}
  if(key==='early'&&s.tick>0){why='Прилёт перенесён, ранний заезд нужно пересмотреть';action='Проверить время прибытия с гостем'}
  if(key==='early'&&context22(s).load>=90){why='Заезд в 10:30 · уборка ещё не подтверждена';action='Проверить готовность у службы размещения'}
  const hard=key==='proposal'||key==='delay'&&s.review||['early','gift','move','ride','wait'].includes(key)||hidden||(key==='bath'&&!s.stock)
  const level=key==='privacy'?3:key==='faq'?1:policy.rights[item?.ref]||policy.mode
  const auto=key==='privacy'||(!hard&&(key==='faq'||level===3&&price<=Math.min(policy.limit,context22(s).limit))&&s.auto&&!s.pause&&!policy.stop)
  const state=s.states[id]||{status:'open'}
  const reason=key==='proposal'?'Требуется выбор гостя':hidden&&key==='early'?'Сначала проверка уборки':hidden?'Услуга скрыта. Нужна проверка сотрудника.':hard?'Нужно решение управляющего':level<3&&key!=='faq'?'Нет права L3':price>Math.min(policy.limit,context22(s).limit)?'Выше лимита':auto?'По правилу':'Автоматизация приостановлена'
  return [{id,g,why,action,alt,price,cost,key,minutes,level,reason,auto,hidden,...state}]
 })
}
export function change21(source,people,policy,command){
 if(!policy.owner||command.version!==source.version)return source
 const s=structuredClone(source)
 const log=(t,text,kind='manual',value=0)=>s.events.unshift({id:t?.id,guest:t?.g?.id,text,kind,value,at:s.tick+(s.evening25||0)})
 const all=()=>tasks21(s,people,policy)
 function optOut(g){
  s.off[g.id]=true;s.draft=s.draft.filter(id=>id!==g.id)
  for(const a of all())if(a.g.id===g.id&&a.key==='proposal'&&a.status==='sent'){
   s.states[a.id].status='withdrawn';log(a,'Снял предложение после отзыва согласия','review')
  }
 }
 function apply(t,mode){
  const auto=mode==='auto'
  if(!t||t.status!=='open'||auto&&!t.auto||t.hidden&&mode!=='hand'||t.key==='privacy'&&!auto)return
  const second=mode==='alt',hand=mode==='hand'
  if(second&&!t.alt)return
  if(t.key==='privacy'){optOut(t.g)}
  const paid=!second&&!hand&&t.price>0
  const pending=!second&&!hand&&['proposal','early','ride','move','wait'].includes(t.key)
  const status=hand?'staff':pending?'sent':paid?'booked':'done'
  const title=hand?'Сотруднику · '+t.why:second?t.alt:t.action
  if(t.key==='bath'&&paid&&s.stock<1)return
  if(t.key==='bath'&&paid)s.stock--
  s.states[t.id]={status,title,price:paid?t.price:0,cost:hand||second?0:t.cost,by:auto?'8ty':'Управляющий',action:t.action}
  log(t,title,auto?'auto':'manual')
 }
 const t=all().find(x=>x.id===command.id)
 switch(command.type){
  case 'showPlan':case 'join':{
   const g=people[command.id]
   if(!g||invitation22(g,s,all())!==(command.type==='join'?'shown':'ready'))return source
   if(command.type==='join'){s.joined={...s.joined,[g.id]:true};log({g},'Гость открыл план по согласию','result')}
   else{s.invited={...s.invited,[g.id]:true};log({g},'На стойке показали пользу плана. Рассылки нет.')}
   break
  }
  case 'weather':case 'load':case 'ceiling':{
   if(command.type==='weather')s.snow=!s.snow
   if(command.type==='load')s.load=s.load===94?82:94
   if(command.type==='ceiling'){
    if(!Number.isInteger(command.value)||command.value<0||command.value>policy.limit)return source
    s.ceiling=command.value
   }
   log(null,command.type==='ceiling'?'Лимит смены '+money21(s.ceiling):command.type==='load'?'Загрузка модели '+s.load+'%':s.snow?'Снег · время пути увеличилось':'Дорога свободна','review')
   const early=all().find(t=>t.key==='early')
   if(early?.status==='sent'&&s.load===94){
    s.states[early.id]={status:'withdrawn',title:'Предложение приостановлено до проверки уборки',price:0,cost:0,by:'8ty'}
    log(early,'Предложение снято до проверки готовности дома','review')
   }
   break
  }
  case 'offer':{
   const g=people[command.id],offer=g&&compare22(g,s,policy,all())[command.index]
   if(!offer)return source
   const i=incidents21.length+(s.offers||[]).length
   s.offers=[...(s.offers||[]),[s.tick,g.id,offer.why,offer.name+' · '+offer.win.name,'',offer.win.price,0,'proposal',0]]
   apply(all().find(t=>t.id===i),'agree')
   Object.assign(s.states[i],{external:offer.win.external,service:offer.name,provider:offer.win.name})
   break
  }
  case 'input25':{
   const rule=signals25.find(a=>a[0]===command.key)
   if(!rule||!people[command.id])return source
   s.inputs25??={};const facts=s.inputs25[command.id]??={}
   if(facts[command.key]!=null)delete facts[command.key];else {facts[command.key]=rule[3];if(command.key==='consent'){const prior=s.off[command.id];optOut(people[command.id]);if(!prior)delete s.off[command.id]}}
   log({g:people[command.id]},'Условия теста · '+rule[1]+' · '+(facts[command.key]??'сброс'),'review');break
  }
  case 'init':break
  case 'next':if(s.tick>=5)return source;s.tick++
   if(s.tick===1){
    const early=all().find(x=>x.key==='early')
    if(early&&['sent','open'].includes(early.status)&&!s.pause&&!policy.stop&&s.auto){
     s.states[early.id]={status:'withdrawn',title:'Предложение снято · после переноса встречи осталось не более часа до заселения',price:0,cost:0,by:'8ty'}
     log(early,'Снял предложение раннего заезда после задержки рейса. Без списания.','review')
    }else if(early&&['booked','paid','sent','open'].includes(early.status)){
     s.review=true
     log(early,'Нужна сверка раннего заезда после задержки. Сохранил исходный статус.','review')
    }
   }
   break
  case 'pause':s.pause=!s.pause;log(null,s.pause?'Пауза агента':'Агент продолжил смену');break
  case 'toggle':s.auto=!s.auto;log(null,s.auto?'Правила включены':'Действия только после проверки');break
  case 'batch':for(const x of all())if(command.ids.includes(x.id)&&!x.hidden&&x.key!=='privacy')apply(x,'agree');break
  case 'agree':case 'hand':case 'alt':apply(t,command.type);break
  case 'approve':case 'refuse':case 'pay':case 'finish':{
   if(!t)return source
   if(command.type==='approve'&&t.key==='early'&&s.tick>0)return source
   const dest=({sent:{approve:t.price?'booked':'done',refuse:'declined'},booked:{pay:'paid',refuse:'declined'},staff:{finish:'done'}})[t.status]?.[command.type]
   if(!dest)return source
   if(dest==='declined'){if(t.key==='bath'&&t.price)s.stock++;s.states[t.id].cost=0}
   s.states[t.id].status=dest
   log(t,({approve:'Гость согласился',refuse:'Гость отказался',pay:'Услуга оказана и оплачена',finish:'Сотрудник подтвердил решение'})[command.type],'result',dest==='paid'?t.price:0);break
  }
  case 'block':{
   const g=people.find(g=>g.id===command.id)
   if(!g||s.off[g.id])return source
   optOut(g);log({g},'Промо отключено по просьбе гостя');break
  }
  case 'draft':s.draft=people.filter(g=>command.ids.includes(g.id)&&eligible21(g,s)).map(g=>g.id);log(null,'Черновик аудитории · '+s.draft.length);break
  default:return source
 }
 for(const x of all())if(x.auto)apply(x,'auto')
 if(JSON.stringify(source)===JSON.stringify(s))return source
 s.version++
 return s
}
export const allowed25=(g,s)=>g.marketing&&!s.off[g.id]&&!s.inputs25?.[g.id]?.consent
export const eligible21=(g,s)=>allowed25(g,s)&&!s.off[g.id]&&g.kind==='past'&&!g.jan
function breakfastMatch(g,q){
 const included=contexts25[g.id%12]?.[3]==='included'
 if(/без (?:включенного )?завтрак|завтрак.*не включ|нет завтрак/.test(q))return !included
 if(/включ|в тариф/.test(q))return included
 return g.breakfast
}
function familyMatch(g,q){
 return /без (дет|ребен)/.test(q)?!g.family:g.family
}
export function match21(g,q,s){
 let query=q.toLowerCase().trim().replace(/ё/g,'е')
 if(!query)return true
 const tests=[[/постоян|повтор|возвращ/,g.visits>1],[/зим/,g.winter],[/январ/,/без|не |нет/.test(query)?!g.jan:g.jan],[/семь|семе|ребен|деть|детей/,familyMatch(g,query)],[/спа|spa/,g.spa],[/без 8ty|не вош/,!g.bot],[/выезж/,g.kind==='in'&&g.end===0],[/заезж/,g.kind==='arrival'],[/завтрак/,breakfastMatch(g,query)],[/без соглас/,!allowed25(g,s)||s.off[g.id]],[/промо|вернуть/,eligible21(g,s)]]
 const found=tests.filter(([re])=>re.test(query))
 if(found.length)return found.every(([,ok])=>ok)
 return [g.name,g.cat,g.code,String(g.unit)].join(' ').toLowerCase().replace(/ё/g,'е').includes(query)
}
export function offers21(g,s,pol,items){
 const ts=items.filter(t=>t.g.id===g.id)
 if(!allowed25(g,s)||s.off[g.id]||g.kind==='past'||g.kind==='in'&&!g.end||ts.some(t=>t.key==='proposal'||['open','sent','staff'].includes(t.status)))return []
 return [
 ...(g.spa&&!ts.some(t=>['bath','wait'].includes(t.key))?[['SPA · уход',4600,72,'Интерес к SPA в диалоге']]:[]),
 ...(!['included','own'].includes(contexts25[g.id%12]?.[3])&&!ts.some(t=>t.key==='food')&&!pol.food?.hidden?[['Завтрак на двоих',(pol.food?.price||800)*2,g.breakfast?76:40,g.breakfast?'Пожелание при бронировании':'В тарифе нет завтрака']]:[]),
 ...(!pol.ride?.hidden?[['Обратный трансфер',pol.ride?.price||6500,g.family?68:47,'Для выезда '+date21(g.end)]]:[])]
 .sort((a,b)=>b[2]-a[2])
}


// Shift decisions use only facts shared with the hotel and modelled operating conditions.
export function context22(s){
 return {snow:s.snow??false,load:s.load??82,eta:s.tick>=1?12:10.5,transfer:s.snow?3.5:2,slot:s.stock>0,limit:s.ceiling??Infinity}
}
export function rank22(t,s){
 const c=context22(s)
 const priority={move:100,ride:c.snow?112:91,early:c.load>=90?52:78,gift:42,delay:98,food:75,bath:69,wait:60,faq:35,privacy:120}
 return (priority[t.key]||40)+(t.g.family?4:0)+(t.g.visits>1?2:0)
}
export function insight22(t,s){
 const c=context22(s)
 return ({
  move:['Повторная жалоба на отопление','До согласия гостя сохраняю за ним текущий дом.','Убедиться, что гостю тепло'],
  ride:['Встреча не подтверждена',c.snow?'Снег увеличил время в пути до 3 ч 30 мин. Проверить машину сейчас, цену для гостя сохранить.':'Нет подтверждения от водителя. Сохраню исходный тариф, резерв обойдётся отелю в 450 ₽.','Сверить машину и время подачи'],
  early:['Раннее прибытие',c.load>=90?'Высокая загрузка. Сначала подтвердить готовность дома у уборки.':'Есть свободное время до 15:00. Можно предложить раннее размещение или хранение багажа.','Получить решение гостя до списания'],
  delay:['Изменилось время прилёта',s.review?'Ранний заезд уже подтверждён. Сохраняю бронь до согласования.':'Встреча в 12:00. Сверяю время в дороге и часы заселения.','Подтвердить новое время'],
  gift:['Постоянный гость','Третий визит и день рождения. Можно заказать комплимент либо поздравить без расходов.','Проверить доставку завтра'],
  bath:['Проверка расписания','Гость согласился на другое время. Проверю слот и лимит перед резервом.','Сверить факт оказания услуги'],
  wait:['Время для бани',s.stock?'После отмены снова есть место. Уточнить желание гостя.':'Время занято. Платёж не нужен до подтверждения замены.','Проверить освобождение слота']
 })[t.key]||[t.why,t.reason,'Проверить статус в плане']
}
export function economics22(s,ts,g){
 const list=ts.filter(t=>!g||t.g.id===g.id)
 let paid=0,pending=0,expense=0,variable=0,partner=0,auto=0
 for(const t of list){
  if(t.status==='paid'){
   if(t.external){partner+=t.price;continue}
   paid+=t.price
   if(t.by==='8ty')auto+=t.price
   variable+=Math.round(t.price*(t.key==='early'?.12:/трансфер/i.test(t.action)?.75:/завтрак/i.test(t.action)?.4:.35))
  }
  if(t.status==='booked'&&!t.external)pending+=t.price
  if(['done','paid'].includes(t.status))expense+=t.cost
 }
 const margin=paid-variable-expense
 if(!g)return {paid,pending,expense,variable,partner,auto,margin}
 const returns=Math.max(.08,Math.min(.85,.18+.14*(g.visits-1)+.07*Number(g.winter)+(g.review===5?.09:0)-(list.some(t=>t.key==='move'&&t.status!=='done')?.16:0)))
 const past=g.previous+(g.kind==='past'?g.price:0)
 const forecast=Math.round((past||g.price)/Math.max(1,g.visits-(g.kind==='past'?0:1))*.55*returns)
 return {paid,pending,expense,variable,partner,auto,margin,returns,forecast,ltv:Math.round(past*.55)+margin+forecast}
}
const contexts25=[
 ['Ранний рейс',1800,10,'early'],['Деловая встреча',2100,15,'work'],['Завтрак включён',0,45,'included'],['Неспешная прогулка',1500,60,'walk'],
 ['Поздний подъём',2000,45,'sleep'],['Ограниченный бюджет',1000,30,'budget'],['Нужен детский стул',1900,30,'child'],['Предпочитает ресторан',2400,60,'stay'],
 ['Самостоятельное питание',0,45,'own'],['Завтрак перед экскурсией',1700,20,'tour'],['Уточняет состав блюд',2300,40,'ask'],['Хочет попробовать местную кухню',1550,60,'local']
]
export function meal25(g,s,p,ts){
 const [purpose,cap,minutes,mode]=contexts25[g.id%12]
 const h=record25(g,s),own=p.food?.hidden?Infinity:(p.food?.price||800)*2
 const output=(decision,why,provider=null)=>({purpose,cap,minutes,decision,why,provider})
 const orders=ts.filter(t=>t.g.id===g.id)
 if(mode==='included')return output('Без доплаты','Питание уже в тарифе. Достаточно показать часы ресторана')
 if(g.kind==='past'||s.off[g.id]||!allowed25(g,s))return output('Не предлагать','Визит завершён или нет разрешения на предложения')
 if(s.cases23?.some(a=>a.gid===g.id&&a.kind==='meal')||orders.some(t=>t.key==='food'||t.service?.includes('Завтрак')))return output('Не дублировать','Уже есть запрос, заказ или отказ')
 if(orders.some(t=>['open','staff','sent'].includes(t.status)))return output('Отложить','Сначала решить вопрос гостя')
 if(mode==='own')return output('Не предлагать','Гость выбрал самостоятельное питание')
 if(mode==='sleep'&&s.tick<3)return output('Напомнить после 10:00','Гость попросил дать ему выспаться')
 if(mode==='ask'||mode==='child')return output('Сначала уточнить',mode==='child'?'Проверить наличие детского стула':'Запросить состав у кухни')
 if(g.kind==='in'&&!g.end&&s.tick>=3)return output('Не предлагать','До выезда нет подтверждённого окна')
 if(mode==='early'||h.wish.includes('с собой'))return output('Спросить о выдаче с собой','Нужно проверить время кухни до раннего выезда')
 const travel=s.snow?38:24,market=travel<=minutes&&(!s.snow||!g.family)&&cap>=1460
 const hotel=own<=cap
 if(!market&&!hotel)return output('Не покупать','Подходящего предложения в бюджете и по времени нет')
 const w=priority24(g,s)==='budget'?0:priority24(g,s)==='fast'?80:(g.family?8:3)+(s.snow?8:0)
 const prefer=priority24(g,s)==='balance'&&(g.breakfast||mode==='stay')
 if(hotel&&(!market||prefer||own<=1460+w*travel))return output('Ресторан отеля',!market?'Поездка в кафе не подходит по времени или погоде':prefer?'Учёл пожелание остаться в отеле':'Экономия времени оправдывает разницу в цене','hotel')
 return output('Кафе рядом',!hotel?'Ресторан недоступен или выше бюджета':'С учётом времени кафе выгоднее','cafe')
}
export function compare22(g,s,pol,ts){
 const c=context22(s)
 const open=ts.some(t=>t.g.id===g.id&&['sent','open','staff'].includes(t.status))
 if((s.cases23||[]).some(a=>a.gid===g.id&&a.status!=='closed')||open||g.kind==='past'||g.kind==='in'&&!g.end||s.off[g.id]||!allowed25(g,s)||ts.some(t=>t.g.id===g.id&&t.key==='proposal'))return []
 const list=[]
 const add=(name,hotel,market,title,local,remote,chance,why)=>{
  const candidates=[{name:'Чепош Парк',price:hotel,time:local,external:false},{name:title,price:market,time:remote,external:true}].filter(p=>p.price>0)
  const weight=priority24(g,s)==='budget'?0:priority24(g,s)==='fast'?80:(g.family?8:3)+(c.snow?8:0)
  candidates.sort((a,b)=>a.price-b.price+weight*(a.time-b.time))
  if(name==='Завтрак на двоих')candidates.sort((a,b)=>Number(a.external!==(meal.provider==='cafe'))-Number(b.external!==(meal.provider==='cafe')))
  const win=candidates[0]
  if(!win)return
  const history=ts.filter(t=>t.key==='proposal'&&t.service===name&&['paid','declined'].includes(t.status))
  const probability=Math.round((chance*8+100*history.filter(t=>t.status==='paid').length)/(8+history.length))
  const other=candidates[1]
  const explanation=!other?'В условиях запроса остался один вариант':win.price<=other.price?'Дешевле на '+money21(other.price-win.price):'Экономит '+(other.time-win.time)+' мин за '+money21(win.price-other.price)
  list.push({name,win,candidates,probability,history:history.length,why,explanation,weight})
 }
 const ownFood=pol.food?.hidden?0:(pol.food?.price||800)*2
 const meal=meal25(g,s,pol,ts)
 if(meal.provider)add('Завтрак на двоих',ownFood<=meal.cap?ownFood:0,meal.cap>=1460&&meal.minutes>=(c.snow?38:24)&&!(g.family&&c.snow)?1460:0,'Кафе рядом',0,c.snow?38:24,g.breakfast?78:45,meal.why)
 if(g.spa)add('SPA · 60 минут',c.load>90?0:4600,4950,'Студия рядом',0,30,69,'В диалоге был интерес к SPA')
 add('Обратный трансфер',pol.ride?.hidden?0:pol.ride?.price||6500,c.snow?7100:5700,'Служба такси',0,c.snow?40:15,g.family?74:55,'Выезд '+date21(g.end)+' · один класс машины')
 return list.sort((a,b)=>b.probability-a.probability)
}
export function funnel25(s,people,ts){
 const guests=people.filter(g=>g.kind==='arrival')
 const n=fn=>guests.filter(fn).length
 const base=n(g=>g.bot),shown=n(g=>s.invited?.[g.id]),joined=n(g=>s.invited?.[g.id]&&s.joined?.[g.id])
 const ready=n(g=>invitation22(g,s,ts)==='ready'),wait=n(g=>invitation22(g,s,ts)==='shown')
 const blocked=n(g=>invitation22(g,s,ts)==='skip')
 const orders=(s.cases23||[]).filter(j=>guests.some(g=>g.id===j.gid)&&j.afterJoin25&&j.status==='paid'&&j.chosen.price>0)
 return {total:guests.length,base,shown,joined,ready,wait,blocked,rate:shown?Math.round(joined*100/shown):null,
 buyers:new Set(orders.map(j=>j.gid)).size,margin:orders.reduce((v,j)=>v+(j.chosen.hotel?j.chosen.price-j.chosen.cost:0),0),
 commission:Math.round(orders.reduce((v,j)=>v+(j.chosen.hotel?0:j.chosen.price),0)*.08)}
}
export function invitation22(g,s,ts){
 const caseOpen=ts.find(t=>t.g.id===g.id&&['sent','open','staff'].includes(t.status))
 if(g.bot||s.joined?.[g.id])return 'connected'
 if(s.off[g.id]||!allowed25(g,s)||g.kind==='past'||(s.cases23||[]).some(j=>j.gid===g.id&&!['closed','paid'].includes(j.status))||caseOpen||g.kind==='in'&&!g.end)return 'skip'
 return s.invited?.[g.id]?'shown':'ready'
}
export function promise22(g){
 return g.family?'Сохранить время семейного завтрака и поездки в одном плане':g.spa?'Проверить свободные часы SPA и записаться из плана':'Уточнить время встречи и получить изменения в поездке'
}

// The demo only exchanges scoped task parameters. No network or guest transcripts.
export function priority24(g,s){
 const consent=s.preference24?.[g.id]
 return consent||'balance'
}
export const extensions25=[["bags","Оставить багаж","Камера хранения",0,"Локер на автостанции",300,18],
["linen","Сменить бельё","Служба размещения",0,"Прачечная с доставкой",850,45],
["laundry","Постирать вещи","Прачечная отеля",900,"Городская прачечная",650,35],
["iron","Погладить рубашку","Утюг на стойке",0,"Экспресс-глажка",400,25],
["cot","Уложить малыша","Детская кроватка",0,"Аренда манежа",600,40],
["stroller","Взять коляску","Прокат на стойке",500,"Детский прокат",380,20],
["chair","Посадить ребёнка за стол","Стульчик ресторана",0,"Аренда стульчика",250,20],
["lunch","Пообедать","Ресторан отеля",1250,"Бистро в посёлке",920,24],
["picnic","Собрать обед в дорогу","Ланч-бокс",780,"Пекарня",490,20],
["dinner","Поужинать вдвоём","Ужин у камина",3900,"Ресторан на берегу",3200,28],
["cake","Заказать торт","Кондитер отеля",2500,"Местная кондитерская",2200,40],
["flowers","Подарить букет","Букет в дом",3200,"Флорист с доставкой",2650,35],
["photo","Провести фотосессию","Фотограф отеля",5500,"Выездной фотограф",4800,30],
["massage","Записаться на массаж","Кабинет отеля",3800,"Массажная студия",3200,30],
["yoga","Позаниматься йогой","Занятие в зале",850,"Студия йоги",650,25],
["pool","Поплавать","Бассейн на территории",1400,"Спортцентр",900,35],
["sauna","Посетить сауну","Сауна у дома",4200,"Банный комплекс",3400,30],
["ski","Взять лыжи","Лыжная база отеля",1200,"Прокат у трассы",960,22],
["sled","Взять санки","Санки на стойке",350,"Прокат на горке",250,15],
["skate","Покататься на коньках","Коньки в прокате",500,"Каток в посёлке",400,22],
["walk","Прогуляться у реки","Карта троп на стойке",0,"Прогулка с гидом",1100,15],
["tour","Увидеть Чемал","Выезд от отеля",3400,"Экскурсионное бюро",2750,30],
["horse","Покататься верхом","Выезд с инструктором",3000,"Конный клуб",2400,32],
["museum","Узнать историю Алтая","Лекция в отеле",850,"Краеведческий музей",450,40],
["craft","Занять ребёнка творчеством","Мастерская отеля",1100,"Гончарная студия",900,25],
["parking","Припарковать автомобиль","Стоянка для гостей",0,"Суточная парковка",450,18],
["charge","Зарядить электромобиль","Зарядка у корпуса",900,"Станция на трассе",650,25],
["office","Провести видеовстречу","Переговорная на час",800,"Коворкинг",450,20],
["print","Распечатать документы","Стойка размещения",0,"Копицентр",120,25],
["bus","Доехать до автовокзала","Шаттл отеля",1100,"Местное такси",840,20]]
const service23=['ride','meal','rest',...extensions25.map(a=>a[0])]
const fee23=n=>n.toLocaleString('ru-RU')+' ₽'
export function memory23(g){
 const quiet=g.winter||g.family, previous=g.visits>1
 return {
  purpose:g.family?'Отдых с семьёй':g.spa?'Отдых и восстановление':g.winter?'Повторная зимняя поездка':'Короткая поездка',
  wish:quiet?'Тихий дом вдали от дороги':g.breakfast?'Завтрак с доставкой':'Уточнить время выезда',
  promise:previous?(quiet?'Проверить тихое размещение до выдачи ключей':'Предупредить о времени освобождения дома'):'Сверить время прибытия до встречи',
  evidence:previous?'Запись администратора с прошлого визита':'Пожелание при бронировании',
  history:Array.from({length:g.visits-1},(_,i)=>({date:i?'Лето 2025':g.winter?'Февраль 2026':'Сентябрь 2026',detail:i?'Первое знакомство с отелем':quiet?'Просили убрать шум у дома':'Уточняли возможность позднего выезда',result:i?'Проживание завершено':quiet?'Подобрали другой дом. При следующем визите проверить заранее.':'Согласовали выезд на час позже.'}))
 }
}
export function catalog23(g,s,p,kind){
 const bad=s.snow,full=s.load>=90
 const entry=extensions25.find(a=>a[0]===kind)
 if(entry){
  const [key,,local,price,market,other,time]=entry
  const road=['tour','horse','walk'].includes(key)
  return [{key:key+'-in',name:local,price,minutes:0,cost:Math.round(price*.45),available:!(bad&&road)&&!(full&&['cot','office','parking','sauna'].includes(key)),auto:['bags','iron','chair','print','walk'].includes(key),hotel:true},
   {key:key+'-out',name:market,price:other,minutes:time+(bad?15:0),cost:0,available:!(bad&&road),auto:false,hotel:false}]
 }
 // Key, provider, price, additional travel/wait minutes, unit cost, capacity, L3.
 let rows=kind==='meal'?[
  ['kitchen','Ресторан отеля',2*(p.food?.price||800),0,650,!p.food?.hidden,true],
  ['cafe','Кафе у парка',1460,bad?38:24,0,true,false],
  ['box','Завтрак с собой',1200,12,510,!p.food?.hidden&&!full,true]
 ]:kind==='rest'?[
  ['spa','SPA отеля',4600,0,1610,!full,false],
  ['studio','Студия рядом',4100,bad?55:27,0,true,false],
  ['wellness','Спа-центр с трансфером',5050,15,0,!bad,true]
 ]:[
  ['car','Трансфер отеля',p.ride?.price||6500,0,4900,!p.ride?.hidden,true],
  ['taxi','Такси по счётчику',bad?7100:5700,bad?40:15,0,true,false],
  ['fixed','Такси с фиксированной ценой',bad?6750:6100,6,0,true,true]
 ]
 return rows.map(([key,name,price,minutes,cost,available,auto])=>({key,name,price,minutes,cost,available,auto,hotel:['car','kitchen','box','spa'].includes(key)}))
}
export function options23(g,s,p,r){
 const weight=r.priority==='fast'?80:r.priority==='budget'?0:(g.family?15:6)+(s.snow?12:0)
 return catalog23(g,s,p,r.kind).map(o=>{
  const reason=r.origin24&&r.kind==='meal'&&o.key!=='kitchen'?'Нужен горячий завтрак в отеле':r.failed.includes(o.key)?'Поставщик отказал':!o.available?'Нет доступности':o.price>r.max?'Выше бюджета':r.kind==='ride'&&o.key==='taxi'&&r.fixed?'Нет фиксации цены':''
  return {...o,reason,score:o.price+o.minutes*weight,weight}
 }).sort((a,b)=>Number(!!a.reason)-Number(!!b.reason)||a.score-b.score||a.price-b.price)
}
export function recommend23(g,s){
 const jobs=s.cases23||[]
 const active=jobs.find(r=>r.gid===g.id&&!['paid','closed'].includes(r.status))
 if(active)return active.kind
 const history=jobs.filter(r=>r.gid===g.id)
 const base={ride:g.family||s.snow||g.end<=1?9:4,meal:g.breakfast?10:5,rest:g.spa?8:1}
 return service23.slice(0,3).sort((a,b)=>(base[b]-20*history.some(r=>r.kind===b))-(base[a]-20*history.some(r=>r.kind===a)))[0]
}
export const title23={...Object.fromEntries(extensions25.map(a=>a.slice(0,2))),ride:'Добраться до аэропорта',meal:'Позавтракать вдвоём',rest:'Найти SPA на час'}
export const states23={quote:'Выбор гостя',empty:'Нужны другие условия',review:'Проверить вручную',booked:'Подтверждено поставщиком',paid:'Исполнено',closed:'Закрыто без заказа'}
export function can23(r,s,p){
 const item=r.kind==='ride'?p.ride:r.kind==='meal'?p.food:null
 return !s.pause&&!p.stop&&s.auto&&(p.rights?.[item?.ref]??p.mode)===3&&r.chosen?.auto&&r.chosen.price<=Math.min(p.limit,s.ceiling??Infinity)
}
export function transact23(old,people,p,cmd){
 if(!p.owner||cmd.version!==old.version)return old
 const s=structuredClone(old), g=people[cmd.id]
 if(!g)return old
 s.cases23??=[]
 const cases=s.cases23
 let r=cases.find(a=>a.gid===g.id&&!['paid','closed'].includes(a.status))
 function log(actor,text){
  r.trail.push({actor,text,at:s.tick+(s.evening25||0)})
  s.events.unshift({guest:g.id,text:actor+' · '+text,kind:'journey',value:0,at:s.tick+(s.evening25||0)})
 }
 function quote(){
  const winner=options23(g,s,p,r).find(o=>!o.reason)
  r.chosen=winner||null;r.status=winner?'quote':'empty';r.accepted=false
  log('Connect',winner?winner.name+' · '+fee23(winner.price)+' · требуется выбор гостя':'Нет подходящих вариантов. Не меняю бюджет.')
 }
 function book(auto){
  r.status='booked';r.auto=auto;r.receipt='C'+(3200+r.number)
  log(auto?'Агент отеля':'Сотрудник','Поставщик подтвердил заказ '+r.receipt+'. План обновлён.')
 }
 if(cmd.type==='start23'){
  if(r||g.kind==='past'||!service23.includes(cmd.kind)||!Number.isInteger(cmd.max)||cmd.max<0||cmd.max>100000||!['fast','budget','balance'].includes(cmd.priority))return old
  if(tasks21(s,people,p).some(t=>t.g.id===g.id&&['sent','booked','paid'].includes(t.status)&&(t.key==='food'&&cmd.kind==='meal'||t.key==='proposal'&&({ride:/трансфер/i,meal:/завтрак/i,rest:/spa|спа/i})[cmd.kind]?.test(t.action))))return old
  if(cases.some(a=>a.gid===g.id&&a.kind===cmd.kind&&a.status==='paid'))return old
  r={afterJoin25:!!s.joined?.[g.id],gid:g.id,kind:cmd.kind,number:cases.length+1,priority:cmd.priority,max:cmd.max,fixed:!!cmd.fixed,origin24:!!cmd.origin24,failed:[],trail:[]}
  cases.push(r)
  log(g.bot||s.joined?.[g.id]?'Личный агент':'Гость на стойке',title23[r.kind]+' · до '+fee23(r.max)+'. Переданы только условия запроса.')
  quote()
 }else if(cmd.type==='preference24'){
  if(!['budget','fast','balance'].includes(cmd.choice)||g.kind==='past'||s.preference24?.[g.id]===cmd.choice)return old
  s.preference24??={}
  s.preference24[g.id]=cmd.choice
  s.events.unshift({guest:g.id,text:'Гость уточнил приоритет · '+({budget:'цена',fast:'время',balance:'баланс цены и времени'})[cmd.choice]+'. Только для новых запросов.',kind:'journey',value:0,at:s.tick+(s.evening25||0)})
 }else if(cmd.type==='correct25'){
  if(g.visits<2)return old
  s.correction25??={};s.correction25[g.id]=!s.correction25[g.id]
  if(s.promises23)delete s.promises23[g.id]
  s.events.unshift({guest:g.id,text:s.correction25[g.id]?'Гость снял прошлую просьбу. План пересмотрен.':'Гость заново подтвердил пожелание.',kind:'journey',value:0,at:s.tick+(s.evening25||0)})
 }else if(cmd.type==='promise23'){
  s.promises23??={}
  if(g.kind==='past'||s.promises23[g.id])return old
  s.promises23[g.id]=true
  s.events.unshift({guest:g.id,text:'Сотрудник проверил · '+(g.kind==='in'?'Пожелания по проживанию':record25(g,s).promise),kind:'manual',value:0,at:s.tick+(s.evening25||0)})
 }else{
  if(!r||cmd.number!==r.number)return old
  if(r.origin24&&cmd.type==='paid23'&&s.tick<(r.kind==='ride'?5:2))return old
  if(cmd.type==='choose23'&&r.status==='quote'){
   const o=options23(g,s,p,r).find(o=>o.key===cmd.key&&!o.reason)
   if(!o||r.origin24&&r.kind==='meal'&&o.key!=='kitchen')return old
   r.reference=o.key==='box'?undefined:options23(g,s,p,r).filter(a=>!a.reason&&a.hotel&&a.key!=='box').find(a=>a.key!==o.key)?.price
   r.chosen=o;r.accepted=true
   log(r.origin24?'Личный агент':'Гость','Подтверждаю '+o.name+' · '+fee23(o.price))
   if(can23(r,s,p))book(true)
   else {r.status='review';log('Агент отеля','Передал сотруднику. Проверить доступ, лимит и условия поставщика.')}
  }else if(cmd.type==='manual23'&&r.status==='review'&&r.accepted){
   if(options23(g,s,p,r).some(o=>o.key===r.chosen.key&&!o.reason&&o.price===r.chosen.price))book(false)
   else quote()
  }else if(cmd.type==='failed23'&&['review','booked'].includes(r.status)){
   r.failed.push(r.chosen.key)
   log('Поставщик',r.chosen.name+' · отказ. Списаний нет. Согласие снято.')
   delete r.receipt;delete r.auto
   quote()
  }else if(cmd.type==='paid23'&&r.status==='booked'&&r.receipt&&r.accepted){
   r.status='paid'
   log('Сверка',r.receipt+(r.chosen.price?' · исполнено и оплачено '+fee23(r.chosen.price):' · выполнено бесплатно'))
  }else if(cmd.type==='cancel23'&&['quote','review','empty'].includes(r.status)){
   r.status='closed';r.accepted=false;log('Гость','Заявка закрыта без оплаты.')
  }else return old
 }
 s.version++
 return s
}
export function shared25(s,people,p,id){
 const g=people[id]
 if(!g||g.kind==='past')return []
 return (s.cases23||[]).filter(j=>j.gid===id).map(j=>{
  const choices=j.status==='quote'?options23(g,s,p,j).filter(o=>!o.reason).map(({key,name,price,minutes})=>({key,name,price,minutes})):[]
  const approved=j.accepted&&['review','booked','paid'].includes(j.status)
  return {number:j.number,title:title23[j.kind],status:j.status,choices,
   waiting:j.failed.length>0&&['quote','empty'].includes(j.status),
   selected:approved?{name:j.chosen.name,price:j.chosen.price}:null,
   receipt:approved&&['booked','paid'].includes(j.status)?j.receipt:null}
 })
}
export function insights25(s){
 const jobs=s.cases23||[]
 const buckets=new Map()
 for(const j of jobs){
  if(!buckets.has(j.kind))buckets.set(j.kind,{kind:j.kind,total:0,fulfilled:0,lost:0,rerouted:0,pending:0,shortage:0})
  const b=buckets.get(j.kind);b.total++
  if(j.status==='paid')b.fulfilled++
  else if(j.status==='closed')b.lost++
  else b.pending++
  if(j.failed?.length)b.rerouted++
  if(j.status==='empty')b.shortage++
 }
 return [...buckets.values()].sort((a,b)=>b.shortage-a.shortage||b.rerouted-a.rerouted||b.total-a.total)
}
export function ledger25(s,ts,p){
 const rows=ts.map(t=>{
  const e=economics22(s,[t])
  return {ref:t.g.code+' · '+t.action,paid:e.paid,margin:e.margin,partner:e.partner,pending:e.pending,spend:0,fee:0,status:t.status}
 })
 let external=0
 for(const j of s.cases23||[]){
  const v=value23({...s,cases23:[j]})
  const fee=Math.round((external+v.partner)*.08)-Math.round(external*.08)
  external+=v.partner
  rows.push({ref:'Connect № '+j.number+' · '+(j.receipt||'без квитанции'),paid:v.direct,margin:v.margin,partner:v.partner,pending:v.pending,spend:v.spend,fee,status:j.status==='paid'&&!j.chosen.price?'free':j.status})
 }
 const sum=k=>rows.reduce((v,r)=>v+r[k],0)
 const spend=sum('spend'),budget=s.wallet25??400
 return {rows,paid:sum('paid'),margin:sum('margin'),pending:sum('pending'),partner:sum('partner'),net:sum('fee')-spend,spend,budget,available:Math.max(0,budget-spend),limit:Math.min(p.limit??Infinity,s.ceiling??Infinity)}
}
export function value23(s,g){
 const jobs=(s.cases23||[]).filter(r=>!g||g.id===r.gid)
 const paid=jobs.filter(r=>r.status==='paid'),direct=paid.filter(r=>r.chosen.hotel),others=paid.filter(r=>!r.chosen.hotel)
 const sum=(arr,key)=>arr.reduce((v,r)=>v+r.chosen[key],0)
 const spend=jobs.reduce((v,r)=>v+r.trail.filter(t=>t.actor==='Connect').length*4,0)
 const margin=sum(direct,'price')-sum(direct,'cost')
 const future=jobs.filter(r=>r.status==='booked'&&r.chosen.hotel)
 return {direct:sum(direct,'price'),partner:sum(others,'price'),cost:sum(direct,'cost'),margin,pending:sum(future,'price'),
   spend,success:paid.length,automatic:paid.filter(r=>r.auto).length,
   commission:Math.round(sum(others,'price')*.08),enrolled:Object.keys(s.joined||{}).length,
   guestSaved:paid.reduce((v,r)=>v+Math.max(0,(r.reference??r.chosen.price)-r.chosen.price),0)}
}
const style23=":host{--ink:#3836df;--line:#e4e8f1;--soft:#646d82}.wrap{max-width:1220px}.mast23,.mast23 nav,.ribbon23,.count23{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:space-between}.mast23{margin-bottom:20px;gap:15px}.mast23 h1{font-size:35px;letter-spacing:-.05em}.mast23 nav{border-radius:15px;padding:4px;background:#e8ebf3}.mast23 nav button{min-width:100px;border-radius:11px;color:#516078}.mast23 nav button[aria-pressed=true]{background:white;box-shadow:0 2px 6px #303e6014;color:var(--ink)}.scene23{position:relative;overflow:hidden;border-radius:24px;background:#eff3ff;isolation:isolate;border:1px solid #dfe6f8}.altai23{position:absolute;height:100%;right:0;top:0;width:63%;z-index:-1;mask-image:linear-gradient(to right,transparent,#000 38%)}.caption23{padding:24px 29px;width:62%;max-width:685px}.caption23 h2{font-size:clamp(23px,2.1vw,31px);letter-spacing:-.04em}.caption23 p{color:#35415b;font-size:15px;max-width:54ch;margin:9px 0 16px}.caption23 .kicker{margin-bottom:10px}.ribbon23{justify-content:flex-start;padding:11px 0}.ribbon23 strong{font-size:18px;margin-right:3px}.ribbon23 button{font-weight:450}.ribbon23 button:nth-last-child(2){margin-left:auto}.desk23{display:grid;grid-template-columns:minmax(320px, .87fr) minmax(0,1.3fr);border-radius:22px;border:1px solid var(--line);background:white;overflow:hidden}.book23{border-right:1px solid var(--line);min-width:0;padding:16px}.book23 .search{margin:0 0 10px}.book23 .tools{gap:4px}.book23 .tools button,.book23 select{font-size:13px;border:0;padding:7px;background:white;border-radius:10px}.count23{margin:10px 0 4px;padding:0 8px}#results{max-height:665px;overflow:auto;scrollbar-width:thin}#results>button:not(.link){display:block;width:100%;padding:14px 12px;text-align:left;border-bottom:1px solid #eff1f7;border-radius:14px}#results>.spot23{background:#eeefff;box-shadow:inset 3px 0 #5048f4}.hint23{font-size:13px;color:#505a71;margin:6px 0 0 49px;font-weight:400}.dot23{font-size:12px;color:#69758c}.warn23{color:#9a531f}.work23{color:#3f52ae}#passport23{padding:24px;min-width:0}#passport23>.line .avatar{width:53px;height:53px;font-size:18px}#passport23>.line strong{font-size:21px}#passport23 .box{background:#f5f7fc;padding:18px}#passport23 .card{padding:14px 0;border:none;border-top:1px solid var(--line);border-radius:0;box-shadow:none}#passport23 .card h2{font-size:19px;margin-bottom:8px}.dates23{margin:12px 0}.promise23{padding:13px 0 17px;border-top:1px solid var(--line)}.promise23 h3{margin:4px 0}.command23,.cards23,.case23{margin:14px 0}.command23,.case23,.cards23 section{background:white;border:1px solid var(--line);padding:16px;border-radius:18px}.command23 .search{margin:0 0 10px;padding:8px 10px}.case23 h2{margin-top:12px}.case23 .stat b{display:block}.case23 .timeline22{margin:12px 0}.case23 .timeline22 b{color:#64708a;font-size:12px}.cards23{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}.cards23 strong{display:block;font-size:30px;font-weight:550;letter-spacing:-.045em;margin:8px 0}.cards23 section:first-child{background:#e8f7f4;color:#136457}#request23 label{display:block;margin:16px 0}#request23 select,#request23 input[type=number]{display:block;padding:12px;width:100%;border:1px solid #dce1ed;border-radius:13px;margin:6px 0;background:white;color:inherit;font:inherit}.case23 .timeline22 small{max-width:40ch}\n@media(max-width:980px){.ribbon23 button{padding:6px 8px}.desk23{grid-template-columns:minmax(275px,.9fr) minmax(0,1.35fr)}.book23,#passport23{padding:12px}.caption23{width:71%}.mast23 nav button{min-width:auto}.mast23{gap:8px}.caption23 p{max-width:40ch}.altai23{width:50%}}\n@media(max-width:790px){.desk23,.cards23{display:block}.book23{border:none}.cards23 section{margin-bottom:9px}.mast23 nav{order:3;width:100%}.mast23 nav button{flex:1}.mast23 h1{font-size:28px}.mast23 .tools button{padding:6px}.caption23{padding:20px;width:81%}.altai23{opacity:.5;width:52%}.ribbon23 button:nth-last-child(2){margin-left:0}#results{max-height:390px}#passport23{display:none}.desk23 .line{flex-wrap:nowrap}.book23{padding:12px}.ribbon23{justify-content:space-between}.ribbon23 button{font-size:13px}.ribbon23 strong{font-size:16px}.mast23 .tools{margin-left:auto}.tabs{gap:11px}.tabs button{font-size:13px}.case23{padding:12px}.case23 .stat b{white-space:nowrap}.caption23 p{font-size:14px}}\n@media(max-width:560px){.caption23{width:100%;padding:16px 16px 74px}.altai23{width:100%;height:130px;top:auto;bottom:0;opacity:1;mask-image:linear-gradient(to bottom,transparent,#000 57%)}.scene23{border-radius:19px}.ribbon23 button{width:48%;text-align:left;padding:6px}.caption23 .choices button{font-size:13px;padding:10px}.mast23{margin-bottom:12px}.mast23 .tools button{font-size:12px}.mast23 nav button{padding:8px}.book23 .tools{justify-content:space-between}.book23 select{max-width:76px}}"
const style21=":host{display:block;color:#171923;font:15px/1.48 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;--ink:#3834ea;--soft:#666d80;--line:#e6e9f1;--sky:#f1f3fc;--mint:#107259}*{box-sizing:border-box}button,input{font:inherit;color:inherit}button{border:0;background:none;cursor:pointer;padding:9px 13px;font-weight:550;border-radius:12px;font-size:14px;transition:background .16s}button:hover{background:#eef1fa}button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #9997ff;outline-offset:2px}button:disabled{opacity:.5;cursor:default}h1,h2,h3,p{margin:0}h1{font-size:clamp(32px,3vw,44px);font-weight:550;letter-spacing:-.05em}h2{font-size:22px;letter-spacing:-.035em;font-weight:600;line-height:1.24}h3{font-size:16px;letter-spacing:-.015em}p{color:#51596c;margin:8px 0;max-width:70ch}small,.sub{display:block;color:var(--soft);font-size:13px;font-weight:400;line-height:1.5}.wrap{max-width:1240px;margin:auto;padding:6px 0 42px}.line,.flex,.tabs,.tools,.lead,.person,.choices{display:flex;align-items:center;gap:12px}.line{justify-content:space-between}.flex,.tools,.choices{flex-wrap:wrap;gap:8px}.tabs{gap:24px;border-bottom:1px solid var(--line);margin:5px 0 20px}.tabs button{padding:10px 0 12px;border-radius:0;color:var(--soft);border-bottom:2px solid transparent}.tabs button[aria-pressed=true]{color:var(--ink);border-color:currentColor}.tabs button:hover{background:none;color:var(--ink)}.card,.lead{background:white;border-radius:22px;margin:14px 0;padding:24px;border:1px solid var(--line);box-shadow:0 3px 12px #20355a03}.lead{background:radial-gradient(ellipse at 92% -18%,#e0e5ff,transparent 58%),linear-gradient(112deg,#fff,#f3f7ff);padding:26px;justify-content:space-between;gap:26px}.lead h2{font-size:clamp(24px,2.4vw,31px);font-weight:560;letter-spacing:-.04em}.lead p{margin-bottom:17px}.kicker{display:flex;align-items:center;color:var(--ink);font-weight:600;font-size:14px;gap:9px;margin-bottom:12px}.orb{border-radius:100%;display:inline-block;width:25px;height:25px;background:radial-gradient(circle at 30% 25%,white 4%,#88defe 21%,#706bfa 49%,#4732ec 68%,#f0a3ed 92%);box-shadow:0 3px 9px #6045ed33}.primary{background:var(--ink);color:white;padding:11px 16px}.primary:hover{background:#2925c9}.link{color:var(--ink)}.ghost{border:1px solid var(--line);background:white}.pill,.flag{padding:5px 10px;background:var(--sky);font-size:12px;font-weight:550;border-radius:20px;display:inline-block;color:#464aad}.green{color:var(--mint);background:#e8f7f1}.amber{color:#995010;background:#fff2df}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0}.metric{border-left:1px solid var(--line);padding-left:22px;min-width:0}.metric:first-child{border:0;padding:0}.metric b{display:block;font-weight:550;font-size:clamp(22px,2.25vw,32px);letter-spacing:-.045em;line-height:1.3}.box{border-radius:17px;padding:17px;background:#f6f7fb;margin:12px 0}.lead .box{min-width:220px;background:#ffffffb8;margin:0}.lead .box b{display:block;font-size:26px;letter-spacing:-.045em;font-weight:560}.row{display:grid;grid-template-columns:1.1fr 1.65fr 1.65fr 18px;align-items:center;gap:16px;width:100%;text-align:left;padding:16px 4px;line-height:1.45;border-top:1px solid var(--line);border-radius:0;font-size:14px;font-weight:450}.row:first-child{border:0}.row strong{font-weight:610}.row:hover{background:#f8f9ff}.person{gap:10px;min-width:0}.avatar{display:grid;place-items:center;flex:none;width:39px;height:39px;border-radius:50%;font-weight:600;background:#eeedff;color:#5046b9}.a1{background:#e0f5f2;color:#176358}.a2{background:#fff0df;color:#874c1b}.a3{background:#f7e9f2;color:#934d7c}.chev{color:#777e90;font-size:22px}.pad{margin:16px 0}.search{display:flex;align-items:center;gap:8px;padding:4px 12px;background:#f5f6fa;border-radius:13px;margin:16px 0 12px}.search input{padding:9px 4px;font-size:15px;flex:1;background:none;border:0;min-width:0}.tools button{padding:7px 11px;color:#565c6c;font-size:13px}.tools button[aria-pressed=true]{background:#ececff;color:var(--ink)}.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}.pair .card{margin:0}.stat{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)}.stat:last-child{border:0}.stat b{text-align:right;font-size:14px}.bar{height:8px;background:#eef0f6;border-radius:6px;margin:6px 0 15px;overflow:hidden}.bar i{display:block;background:linear-gradient(90deg,#4f44f4,#7b93ff);border-radius:6px;height:100%}.segment{text-align:left;display:block;width:100%;margin:0}.segment b{font-size:32px;font-weight:500;display:block;margin:10px 0}.series{display:flex;align-items:end;justify-content:space-around;gap:6px;margin-top:20px}.series button{flex:1;padding:0 2px;min-width:0}.series i{display:block;background:#d7dcff;border-radius:7px 7px 2px 2px;margin:4px auto;max-width:70px}.series button:first-child i{background:var(--ink)}.series small{font-size:12px}summary{cursor:pointer;color:var(--ink);padding:9px 0}dialog{border:none;margin:0 0 0 auto;max-height:none;max-width:100%;width:565px;height:100dvh;background:#f6f7fb;padding:0;color:inherit;box-shadow:-15px 0 60px #25326418;overscroll-behavior:contain}dialog::backdrop{background:#18233b42;backdrop-filter:blur(4px)}dialog .top{position:sticky;top:0;background:#f6f7fbf5;z-index:2;padding:14px 20px;border-bottom:1px solid var(--line)}dialog .content{padding:4px 20px 30px}dialog .card{padding:19px;border-radius:18px}dialog h2{font-size:21px}dialog .row{grid-template-columns:1fr 1.4fr 18px}dialog .row>:nth-child(3){display:none}.bubble{padding:12px 16px;background:#eeefff;border-radius:16px;margin:12px 0 12px 26px;overflow-wrap:anywhere}.note{font-size:13px;color:var(--soft);margin-top:12px}.bad{color:#a03928}.toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);border-radius:17px;background:#1a2137;color:white;padding:13px 20px;z-index:22;max-width:94vw}.empty{text-align:center;padding:25px 0;color:var(--soft)}.tick{font-size:13px;color:var(--mint)}.muted{color:var(--soft)}\n@media(max-width:1080px){.row{grid-template-columns:1fr 1.35fr 1fr 14px;gap:10px}.lead .box{min-width:170px}.metric{padding-left:12px}}\n@media(max-width:780px){.card,.lead{padding:17px;border-radius:17px}.lead{display:block}.lead .box{margin-top:15px}.metrics,.pair{grid-template-columns:1fr 1fr}.metric:nth-child(3){border:0;padding:0}.row,dialog .row{grid-template-columns:1fr 18px;gap:6px}.row>:first-child{grid-column:1}.row>:nth-child(2),.row>:nth-child(3){grid-column:1;padding-left:49px}.row>:last-child{grid-column:2;grid-row:1}.line{flex-wrap:wrap;gap:6px}.tabs{gap:17px}.tools{gap:3px}.tools button{padding:7px 8px}dialog .content{padding:0 10px 24px}.stat{font-size:14px}.series small{font-size:11px}.primary{font-size:14px}.toast{width:90%}}\n@media(max-width:550px){.pair{grid-template-columns:1fr}.series{gap:1px}.series button{font-size:12px}.tabs button{font-size:13px}.card{padding:14px}.lead h2{font-size:23px}.metric b{font-size:24px}dialog .top{padding:10px}.line h2{font-size:20px}.row>:nth-child(3){font-size:13px}.wrap{padding-top:0}} .wrap>.card:first-of-type{padding:12px 24px}.wrap>.card:first-of-type .metrics{margin:8px 0}.lead{padding:20px 24px}.tabs{margin:0 0 12px}.wrap>.card:first-of-type button{padding:5px 8px}.wrap>.card:first-of-type .line small{max-width:85%}.lead h2{text-wrap:balance}@media(max-width:600px){.wrap>.card:first-of-type,.lead{padding:14px}.lead .box{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:12px}.lead .box .stat{padding:3px}.lead .box b{grid-row:2}.lead .box small:last-of-type{grid-row:3}.lead .box button{grid-row:2;padding:0}.wrap>.card:first-of-type .line small{max-width:100%}}"
const style22=".summary22,.stage22{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.summary22 button{text-align:left;background:white;border-radius:17px;border:1px solid var(--line);padding:14px 20px}.summary22 button:hover{border-color:#acaaff}.summary22 strong{font-size:30px;font-weight:550;letter-spacing:-.05em}.summary22 span{float:right;color:#888fa8;font-size:18px;margin-top:8px}.stage22{grid-template-columns:minmax(0,1.9fr) minmax(240px,1fr);margin:14px 0}.focus22,.effect22{border-radius:23px;background:white;border:1px solid var(--line);padding:22px 26px}.focus22{background:radial-gradient(ellipse at 98% 0,#e1e3ff,transparent 58%),linear-gradient(120deg,#fff,#edf6ff);display:flex;flex-direction:column;justify-content:space-between}.focus22 h2{font-size:clamp(23px,2.4vw,32px);font-weight:550;letter-spacing:-.042em;margin-top:12px}.focus22 .line .kicker{margin:0}.focus22 p{margin:10px 0 20px}.effect22 b{font-size:34px;letter-spacing:-.04em;font-weight:550}.effect22 button{padding:4px 0}.effect22 strong{font-size:18px;font-weight:550}.weather22,.bridge22{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:7px}.weather22 button{font-size:13px}.bridge22{padding:8px 18px}.queue22 .row{grid-template-columns:1fr 2fr 1fr 16px}.queue22 .line{margin-bottom:10px}.queue22 .row>:nth-child(3){text-align:right}.update22{padding:10px 16px;background:#e6f4f1;color:#175d53;font-size:14px;border-radius:14px;margin:12px 0}.update22 button{padding:3px 8px}.offer22{border-top:1px solid var(--line);margin:10px 0}.offer22 summary{font-weight:600}.timeline22{border-left:2px solid #dcdff6;padding-left:14px}.timeline22 .stat{position:relative}.timeline22 .stat:before{content:'';position:absolute;left:-19px;top:18px;width:8px;height:8px;border-radius:50%;background:#726cfa}.wrap>.line .flex{gap:4px}.wrap .tabs{margin:0 0 14px}.summary22 small{font-weight:500}.effect22 .pad{margin:12px 0}.focus22 .ghost{font-size:13px}.queue22 .row small{margin-top:3px}.wrap .queue22{padding:15px 20px 4px}.insight22{font-size:14px;line-height:1.55}.focus22 .primary{padding:12px 18px}.agentAnswer{white-space:pre-line}.wrap .tabs button{font-size:15px}\n@media(max-width:850px){.summary22 button{padding:12px}.stage22{grid-template-columns:1fr}.focus22,.effect22{padding:16px}.effect22{display:grid;grid-template-columns:1fr 1.3fr;gap:4px 10px;align-items:center}.effect22>.line:first-child{grid-column:1/-1}.effect22>.pad{grid-column:2;grid-row:2/4;margin:0}.effect22 b{font-size:25px}.effect22 strong{font-size:15px}.effect22>button{grid-column:1/-1;text-align:left}.queue22 .row{grid-template-columns:1fr 16px}.queue22 .row>:nth-child(3){text-align:left}.summary22 span{display:none}.summary22 strong{font-size:24px}.summary22 small{font-size:12px}}\n@media(max-width:560px){.summary22{grid-template-columns:repeat(2,1fr);gap:6px}.summary22 button{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;gap:6px}.summary22 small{font-size:12px}.effect22 .pad{display:block}.focus22 .line{gap:4px}.focus22 .ghost{padding:6px}.focus22 .choices button{font-size:13px;padding:10px}.effect22>.line:first-child small{font-size:12px}.weather22 .tools{gap:1px}.weather22 .tools button{padding:7px;font-size:12px}.wrap .queue22{padding:12px}.wrap .queue22 .tools{gap:0}.wrap .queue22 .tools button{font-size:12px;padding:7px 5px}.wrap>.line .flex .pill{display:none}.focus22 .kicker{font-size:12px}.tabs{gap:12px}.tabs button{font-size:13px}.wrap>.tabs button{font-size:14px}.wrap .line h1{font-size:30px}}"

// Synthetic incoming mandates. Each is scoped to a single task, never to the full personal memory.
export function party24(people){
 const out=people.filter(g=>g.bot&&g.kind==='in'&&!g.end)
 const ride=out.find(g=>g.family)||out[0]
 return {ride,meal:out.find(g=>g!==ride)}
}
const episodes25=[
 ['Шум со стороны дороги','Переселили в тихий дом','Стало тихо, 5/5','Проверить тихое размещение до выдачи ключей','Тихий дом вдали от дороги'],
 ['Не успели на завтрак перед выездом','Собрали ранний завтрак без доплаты','Просили повторить в следующей поездке','Сверить время выезда с кухней','Завтрак с собой до выезда'],
 ['Водитель задержался на 40 минут','Подали резервную машину, вернули доплату','Попросили сообщать номер машины заранее','Запросить подтверждение водителя за сутки','Машина с фиксированной ценой'],
 ['В бане не осталось вечерних мест','Освободили бронь при отмене другого гостя','Понравилось время после 19:00','Уточнить интерес к вечерней бане','Свободное время после 19:00'],
 ['Долгое ожидание ключей','Предоставили камеру хранения и кофе','Просили заранее сообщить готовность','Сверить готовность дома до приезда','Уведомление о готовности дома']
]
export function record25(g,s){
 const old=memory23(g)
 if(g.visits<2)return old
 const history=old.history.map((_,i)=>{
  const a=episodes25[((g.id===4?0:Math.floor(g.id/5)+g.id)+i)%episodes25.length]
  return {date:(g.winter?'Февраль ':'Май ')+(2026-i),detail:a[0],result:a[1],feedback:a[2],promise:a[3],wish:a[4]}
 })
 const ignored=!!s.correction25?.[g.id],last=history[0]
 return {...old,history,ignored,evidence:ignored?'Гость уточнил · 28 дек':'Запись отеля · '+last.date,promise:ignored?'Уточнить новые пожелания при встрече':last.promise,wish:ignored?'Прошлую просьбу не повторять':last.wish}
}
export function memory24(g,s,people){
 const party=party24(people), m=record25(g,s), recent=(s.cases23||[]).filter(a=>a.gid===g.id)
 const key=g===party.ride?'ride':g===party.meal?'meal':null
 const requests=recent.filter(a=>a.status!=='closed')
 const last=recent.at(-1), active=requests.find(a=>a.status!=='paid')
 const signals=[
  g===party.ride?'Рейс в 14:30. В аэропорту к 13:00. Нужна фиксированная цена.':g===party.meal?'До выезда нужен горячий завтрак на двоих без поездки в город.':m.wish,
  g.visits>1?m.history[0].result:m.evidence,
  s.off[g.id]||!allowed25(g,s)?'Исключён из промо':g.bot||s.joined?.[g.id]?'На связи в 8ty':'Связь через стойку'
 ]
 const next=active?title23[active.kind]+' · '+states23[active.status]:last?.status==='closed'?'Отказ принят. Повторно не предлагаю.':last?.status==='paid'?'Услуга оказана. При новом визите уточню, повторить ли выбор.':s.promises23?.[g.id]?'Обещание проверено сотрудником':g.kind==='past'?'При следующей брони уточнить пожелание':m.promise
 return {signals,key,next,last}
}
export function delta24(s,share=50){
 const jobs=(s.cases23||[]).filter(a=>a.origin24&&a.status==='paid'&&a.chosen.hotel)
 const margin=jobs.reduce((v,r)=>v+r.chosen.price-r.chosen.cost,0)
 const base=Math.round(margin*Math.min(100,Math.max(0,share))/100)
 return {margin,base,extra:margin-base,count:jobs.length}
}
export function shift24(source,people,p){
 if(!p.owner||p.stop||source.pause||!source.auto)return source
 let s=source
 const party=party24(people)
 const announce=(r,actor,text)=>{
  r.trail.push({actor,text,at:s.tick+(s.evening25||0)})
  s.events.unshift({guest:r.gid,text:actor+' · '+text,kind:'journey',value:0,at:s.tick+(s.evening25||0)})
 }
 for(const kind of ['ride','meal']){
  const g=party[kind]
  if(!g)continue
  const ride=kind==='ride',due=ride?5:2,cap=ride?6800:1800
  let r=(s.cases23||[]).find(a=>a.gid===g.id&&a.origin24)
  function act(type,extra={}){
   const next=transact23(s,people,p,{type,version:s.version,id:g.id,number:r?.number,...extra})
   if(next===s)return false
   s=next;r=s.cases23.find(a=>a.gid===g.id&&a.origin24)||s.cases23.at(-1)
   return true
  }
  if(!r){
   if(s.tick>=due||s.cases23?.some(a=>a.gid===g.id))continue
   if(!act('start23',{kind,origin24:true,priority:ride?'balance':'fast',fixed:ride,max:cap}))continue
   r.origin24=true
   announce(r,'Личный агент',ride?'Семья разрешила заказать машину и подобрать замену до 6 800 ₽ по фиксированной цене. Приехать к 13:00.':'Разрешён горячий завтрак в отеле до 1 800 ₽ на двоих. Забрать до 09:30.')
  }
  if(['paid','closed'].includes(r.status))continue
  if(ride&&s.tick>=1&&s.tick<3&&r.chosen?.key==='fixed'&&['booked','review'].includes(r.status)){
   if(!act('failed23'))continue
   announce(r,'8ty','Перевозчик снял машину. Проверяю свободный трансфер отеля. Такси по счётчику исключено.')
  }
  if(r.status==='quote'&&s.tick<due){
   const choice=options23(g,s,p,r).find(o=>!o.reason&&(ride?o.key!=='taxi':o.key==='kitchen'))
   if(choice&&choice.price<=cap&&act('choose23',{key:choice.key})){
    announce(r,'Личный агент','Подтвердил по поручению гостя · '+choice.name+' за '+fee23(choice.price)+'. Остаток лимита '+fee23(cap-choice.price)+'.')
   }
  }
  if(ride&&r.status==='booked'&&s.tick>=3&&(r.chosen?.key==='fixed'||!r.depart||s.tick===3&&s.snow&&r.depart!=='09:30')&&!r.late24){s=structuredClone(s);s.version++;r=s.cases23.find(a=>a.number===r.number);r.late24=true;announce(r,'Координатор','Окно выезда упущено. Сверить маршрут вручную.')}
  if(ride&&r.status==='booked'&&!r.late24&&s.tick<due){
   const depart=s.snow?'09:30':'11:00'
   if(r.depart!==depart&&(s.tick<=2||s.tick===3&&!s.snow&&!r.depart)){
    s=structuredClone(s);s.version++;r=s.cases23.find(a=>a.number===r.number)
    r.depart=depart
    announce(r,'Координатор','Выезд в '+depart+' · '+(s.snow?'3 ч 30 мин по снегу':'2 ч в пути')+'. В аэропорту к 13:00, до рейса 90 минут. Водитель подтвердил.')
   }
  }
  if(s.tick>=due&&r.status==='booked'&&(!ride||r.depart)&&!r.late24){
   if(act('paid23'))announce(r,'Гость',ride?'Доехали. Машина пришла вовремя.':'Получили оба завтрака. Спасибо!')
  }else if(s.tick>=due&&!r.late24&&r.status!=='paid'){
   s=structuredClone(s);s.version++;r=s.cases23.find(a=>a.number===r.number)
   r.late24=true;announce(r,'8ty','Время контроля наступило. Нужна ручная сверка, автоматической оплаты нет.')
  }
 }
 return s
}

export function portrait25(g,s,people,ts){
 const m=memory24(g,s,people),row=index25(g,s,ts),h=record25(g,s),pending=row.tasks.filter(t=>['open','staff','sent','booked'].includes(t.status)).sort((a,b)=>Number(b.status==='open')-Number(a.status==='open')||rank22(b,s)-rank22(a,s))[0]
 const inhouse=g.kind==='in',past=g.kind==='past',connected=g.bot||s.joined?.[g.id],urgent=pending?.status==='open'
 const stage=past?'Визит завершён':inhouse?(g.end?'Проживает':'Выезд по плану сегодня'):g.start?'Заезд '+date21(g.start):'Заезд по плану сегодня'
 const issue=row.job?.late24?'Нужна сверка с поставщиком':urgent?pending.why:row.job?row.why:pending?pending.title:m.last?m.next:past?'Уточнить пожелания при следующей брони':inhouse?'Проверить впечатления от проживания':s.promises23?.[g.id]?'Подготовка проверена':h.promise
 const next=row.job?.late24?'Уточнить у поставщика выполнение и оплату · '+title23[row.job.kind]:urgent?pending.action:row.job?title23[row.job.kind]+' · '+states23[row.job.status]:pending?({staff:'Сверить результат с сотрудником',booked:'Дождаться оказания и оплаты',sent:'Жду согласия гостя'})[pending.status]:past||m.last?'Повторные предложения отложены':inhouse?'Уточнить удобное время выезда':s.promises23?.[g.id]?'Встретить гостя при заезде':'До встречи · '+h.wish
 const items=[
 ['Бронь',stage+' · '+g.code+' · '+fee23(g.price),'PMS · демо · 28 дек · '+(past?'архив':'подтверждено')],
 ['Состав',g.family?'Взрослый с ребёнком':'Двое взрослых','Бронь · 28 дек · подтверждено'],
 ['Цель',h.purpose,'По составу и истории · 28 дек · гипотеза'],
 ['Связь',connected?'Диалог в 8ty':inhouse?'Через стойку':'Контакт через отель','Состояние смены · 28 дек · без личных контактов'],
 ['Условия',m.signals[0],m.key?'Поручение · 28 дек · модель':h.evidence+' · '+date21(g.start>0?0:g.start)+' · уточнить'],
 ['Впечатление',pending?.key==='move'?'Повторная жалоба · оценку запросить после решения':g.review?g.review+' из 5':'Оценки пока нет',g.review?'Отзыв · '+date21(g.end)+' · модель':'Журнал отеля · 28 дек'],
 ['Приоритет',({fast:'Время',budget:'Цена',balance:'Цена и время'})[priority24(g,s)],s.preference24?.[g.id]?'Ответ гостя · 28 дек · подтверждено':'Настройка по умолчанию · 28 дек · уточнить'],
 ['Предыдущие визиты',String(g.visits-1)+' · '+fee23(g.previous),'Архив PMS · на 28 дек · модель'],
 ['Услуги оплачены',fee23(economics22(s,ts,g).paid+value23(s,g).direct),'Сверка отеля · 28 дек · модель']
 ]
 return {stage,issue,next,items}
}
// Rule thresholds and weights are illustrative, independent of partner payouts.
export const signals25=[
 ['flight','Задержка рейса, мин',45,90,'Рейс задержан','Пересчитать встречу',10,1,1],
 ['pickup','Минут без машины',10,25,'Нет водителя','Запросить резерв',5,4,2],
 ['night','Час приезда',22,23,'Ночной заезд','Подготовить инструкцию',45,1,1],
 ['early','Минут до обычного заезда',90,150,'Ранний заезд','Проверить готовность',30,2,1],
 ['extend','Запрошено ночей',1,2,'Нужно продление','Сверить свободные ночи',45,2,2],
 ['meal','Гостей без питания',1,2,'Тариф без завтрака','Сопоставить варианты',90,4,1],
 ['birthday','Праздников в поездке',1,1,'День рождения','Согласовать комплимент',120,1,2],
 ['return','Прошлых визитов',1,2,'Повторный визит','Поднять прошлые пожелания',180,1,1],
 ['room','Минут задержки дома',1,25,'Дом не готов','Проверить свободный дом',10,2,2],
 ['clean','Задержка уборки, мин',15,30,'Уборка задерживается','Передать старшей смены',10,1,2],
 ['snow','Добавочное время пути, мин',20,90,'Дорога заняла больше времени','Пересчитать выезд',5,2,1],
 ['tour','Отменённых экскурсий',1,1,'Экскурсия отменена','Подобрать замену',20,4,2],
 ['spa','Свободных мест в SPA',1,1,'Освободилось место','Проверить лист ожидания',15,1,1],
 ['complaint','Обращений по одной теме',2,3,'Повторная жалоба','Передать управляющему',5,1,2],
 ['silence','Минут без ответа',15,25,'Нет ответа сотрудника','Сменить ответственного',10,1,2],
 ['promise','Минут после срока',1,8,'Обещание просрочено','Сверить исполнение',5,2,2],
 ['failure','Отказов перевозчика',1,1,'Поставщик отказал','Перезапросить варианты',5,4,2],
 ['drop','Снижение цены, %',5,12,'Цена снизилась','Проверить условия отмены',30,4,1],
 ['stock','Услуг без доступности',1,1,'Услуга недоступна','Исключить из подбора',5,1,1],
 ['consent','Запрет на промо',1,1,'Нет согласия','Исключить из промо',0,0,1],
 ['party','Изменение числа гостей',1,2,'Изменился состав','Проверить вместимость',30,1,2],
 ['exit','Выезд сегодня',1,1,'Близится выезд','Собрать план выезда',60,1,1],
 ['lost','Находок службы уборки',1,1,'Забытые вещи','Сверить владельца',30,1,2],
 ['bad','Баллов ниже пяти',2,3,'Низкая оценка','Передать сервису',60,1,2],
 ['again','Дней после выезда',60,120,'Возможен новый визит','Собрать черновик приглашения',240,2,1]
]
export function detect25(g,s,ts){
 const list=ts.filter(t=>t.g.id===g.id),inStay=g.kind==='in',past=g.kind==='past',job=(s.cases23||[]).find(a=>a.gid===g.id&&!['closed','paid'].includes(a.status))
 const active=k=>list.some(t=>t.key===k&&['open','staff','sent'].includes(t.status))
 const base={flight:active('delay')?90:0,pickup:active('ride')?20:0,early:active('early')&&!s.tick?270:0,birthday:active('gift')?1:0,
 return:g.kind==='arrival'&&!s.promises23?.[g.id]?g.visits-1:0,room:active('early')&&s.load>=90?20:0,
 snow:s.snow&&(active('ride')||job?.kind==='ride')?90:0,spa:s.stock&&active('wait')?s.stock:0,complaint:active('move')?2:0,
 promise:job?.late24?1:0,failure:job?.failed.length&&['quote','empty','review'].includes(job.status)?1:0,
 consent:s.off[g.id]||!g.marketing?1:0,exit:inStay&&!g.end&&s.tick<5?1:0,bad:past&&g.review?5-g.review:0,again:past&&eligible21(g,s)?-g.end:0}
 const inputs=s.inputs25?.[g.id]||{}
 return signals25.flatMap(([key,label,min,sample,title,action,due,cost,level])=>{
  const value=inputs[key]??base[key]??0
  if(value<min||past&&!['bad','again','lost','consent'].includes(key)||!past&&['bad','again','lost'].includes(key))return []
  const blocked=['again','meal','birthday','drop','spa'].includes(key)&&(base.consent||inputs.consent||Math.max(base.bad,inputs.bad||0)>=2||active('move')||inputs.complaint>=2||active('privacy'))
  const confidence=Math.min(99,Math.round((due<=10?90:due<=45?76:55)+Math.min(9,4*(value/min-1))))
  return [{gid:g.id,key,id:g.id+'-'+key,title,label,value,action:blocked?'Отложить предложение':action,due,cost:blocked?0:cost,level,blocked:!!blocked,confidence,sim:inputs[key]!=null}]
 })
}
export function readiness25(people,s,ts){
 return people.flatMap(g=>detect25(g,s,ts)).sort((a,b)=>a.due-b.due||b.confidence-a.confidence||a.gid-b.gid||a.key.localeCompare(b.key))
}

// Shift work is internal. A receipt proves a local document was built, never a guest delivery.
export function run25(input,people,p){
 if(!p.owner||p.stop||input.pause||!input.auto)return input
 const s=structuredClone(input),tasks=tasks21(s,people,p),list=readiness25(people,s,tasks)
 const map=s.work25??={},now=[0,20,65,135,210,300,480,660,840][s.tick===5?5+(s.evening25||0):s.tick]
 const current=new Set(),revision=s.version
 function write(a,phase,message,result=''){
  if(a.phase===phase&&a.message===message&&a.result===result)return
  a.phase=phase;a.message=message;a.result=result
  a.log.push({at:now,phase,message});s.version++
 }
 for(const r of list.slice().sort((x,y)=>Number(['pickup','room','exit','again'].includes(x.key))-Number(['pickup','room','exit','again'].includes(y.key)))){
  const g=people[r.gid],a=map[r.id]??={id:r.id,gid:g.id,key:r.key,title:r.title,action:r.action,created:now,deadline:now+r.due,log:[],attempts:0}
  current.add(r.id)
  const level=p.rights?.[r.key]??p.mode
  const dep=({pickup:'flight',room:'clean',exit:'snow',again:'bad'})[r.key]
  const signature=JSON.stringify([r.value,r.blocked,dep?list.find(x=>x.gid===g.id&&x.key===dep)?.value:null,r.key==='exit'?!!s.snow:null,r.key==='return'?s.correction25?.[g.id]:null])
  a.level=level;a.action=r.action
  if(a.signature!==signature||a.phase==='removed'){
   if(a.signature){a.reset=(a.reset||0)+1;a.attempts=0;a.created=now;a.deadline=now+r.due;delete a.receipt;delete a.approved}
   a.signature=signature;write(a,'found','Замечено · '+r.label+' — '+r.value)
  }
  if(r.blocked){write(a,'blocked','Предложения приостановлены');continue}
  if(r.key==='consent'){write(a,'done','Запрет учтён','Гость вне аудитории рекомендаций');continue}
  if(a.phase==='done')continue
  if(level<2){write(a,'info','L1 · '+r.action);continue}
  const prior=dep&&list.find(q=>q.gid===g.id&&q.key===dep)
  if(prior&&map[prior.id]?.phase!=='done'){write(a,'wait','Сначала · '+prior.title);continue}
  if(r.cost>Math.min(p.limit,s.ceiling??Infinity)){write(a,'review','Выше лимита. Проверить полномочия');continue}
  if(level===2||r.level===2||r.sim&&r.key==='failure'){
   if(!a.approved){write(a,'review',now>a.deadline?'Срок прошёл · '+r.action:'Согласовать · '+r.action);continue}
  }
  if(a.phase==='retry'&&a.lastAttempt===now&&a.lastVersion===input.version)continue
  if(['exit','return'].includes(r.key)&&a.attempts===0&&s.failure25===g.id){
   a.attempts++;a.lastAttempt=now;a.lastVersion=s.version+1;write(a,'retry','Источник недоступен. Повторю через резервный канал');continue
  }
  const plan=record25(g,s)
  const outputs={
   exit:'План выезда · дом '+g.unit+' · ключи до 12:00. '+(s.snow?'Проверить запас 90 мин на дорогу.':'Проверить багаж и ключи.'),
   return:plan.promise+' · '+plan.wish,flight:'Обновление встречи · сдвиг на '+r.value+' мин',
   snow:'Заложить дополнительно '+r.value+' мин на дорогу',meal:meal25(g,s,p,tasks).decision,
   night:'Памятка · связаться со стойкой перед поздним заездом',early:'Запрос готовности дома '+g.unit,
   stock:'Пометка о недоступности для подбора',drop:'Запрос условий отмены и цены с учётом скидки '+r.value+'%',
   spa:'Проверка очереди · запросов на ожидание '+tasks.filter(t=>t.key==='wait'&&t.status==='open').length,
   again:'Черновик · пригласить на повторный визит с учётом пожелания «'+plan.wish+'»'
  }
  const result=outputs[r.key]||'Поручение смене · '+r.action+' · '+g.code
  if(!result.trim()){write(a,'review','Результат не подтверждён');continue}
  a.attempts++;a.receipt='S-'+r.id+'-'+(a.reset||0)
  write(a,'done',a.attempts>1?'Резервный канал · документ проверен':a.approved?'Подготовлено по согласованию':'Подготовлено автоматически',result)
 }
 for(const a of Object.values(map))if(!current.has(a.id)&&a.phase!=='removed'&&(a.phase!=='done'||a.key==='consent'))write(a,'removed','Причина снята')
 return revision===s.version?input:s
}
export function workflow25(s,people,p,key,id){
 if(!p.owner||p.stop||s.pause||!s.auto)return s
 const n=structuredClone(s)
 if(key==='evening25'&&n.tick===5&&(n.evening25||0)<3){
  n.evening25=(n.evening25||0)+1
  const [key,ix]=[['spa',16],['night',13],['silence',12]][n.evening25-1]
  const g=people[ix]
  if(g&&g.kind==='arrival'){
   n.inputs25??={};const f=n.inputs25[ix]??={}
   const rule=signals25.find(a=>a[0]===key);f[key]=rule[3]
   n.events.unshift({guest:ix,text:'Вечерняя смена · '+rule[4],at:5+n.evening25,kind:'review',value:0})
  }
 }
 else if(key==='retry25'){
  const a=Object.values(n.work25||{}).find(a=>a.key==='exit'&&a.phase==='done'&&a.attempts===1)
  if(!a)return s
  n.failure25=a.gid;a.phase='found';a.attempts=0;delete a.receipt
 }else if(key==='permit25'){
  const a=n.work25?.[id]
  if(!a||a.phase!=='review'||(p.rights?.[a.key]??p.mode)<2||a.message.startsWith('Выше'))return s
  a.approved=true
 }else return s
 n.version++;return run25(n,people,p)
}

// The model may only propose a bounded query. Changes require a fresh, explicit confirmation.
export function operations25(s,people,p){
 const ts=tasks21(s,people,p),jobs=(s.cases23||[]).filter(j=>j.status==='booked'&&j.chosen?.hotel)
 const arrivals=people.filter(g=>g.kind==='arrival'),leaving=people.filter(g=>g.kind==='in'&&!g.end)
 const byRoom=new Set(leaving.map(g=>g.unit))
 const turns=arrivals.filter(g=>byRoom.has(g.unit))
 const active=ts.filter(t=>['open','sent','staff'].includes(t.status))
 const early=active.find(t=>t.key==='early'),load=context22(s).load
 const priority=early&&load<90&&!s.tick?early.g.unit:null
 const kitchen=jobs.filter(j=>j.kind==='meal').length+ts.filter(t=>(t.key==='food'||t.key==='proposal'&&/завтрак/i.test(t.action))&&t.status==='booked'&&!t.external).length
 const portions=2*kitchen,stock=s.kitchenStock25??2
 const clean=turns.length*35,robot=Math.min(turns.length,6)*10
 const rides=jobs.filter(j=>j.kind==='ride').length+active.filter(t=>['ride','delay'].includes(t.key)).length
 const extra=Math.max(0,portions-stock)
 const result={load,priority,turns:turns.length,clean,robot,manual:clean-robot,rides,minutes:rides*(s.snow?210:120),portions,extra,spa:jobs.filter(j=>j.kind==='rest').length}
 result.title='Смена гостей в домах · '+turns.length+' / Команда · '+result.manual+' мин / Порции · '+portions+' / Поездки · '+rides
 result.lines=[priority?'Сначала сверить готовность дома '+priority+' до раннего заезда.':load>=90?'Ранний заезд закрыт. Предложить хранение багажа.':'Уборка по времени заезда.',
 'Уборка по 35 мин на дом. Робот берёт '+robot+' мин из '+clean+'. Остаток на команду — '+result.manual+' мин.',
 'Кухня · порций в заказах — '+portions+', резерв '+stock+'. '+(extra?'Дозаказать '+extra+' по 325 ₽ после проверки остатков.':'Закупка не нужна.'),
 'Трансферы и открытые запросы · '+rides+' × '+(s.snow?'210':'120')+' мин. SPA · броней '+result.spa+'.']
 return result
}
export function plan25(text,prior=null){
 const x=text.toLowerCase().replace(/ё/g,'е')
 const filter=/только|оставь|из них|из этих|а если|вместо|исключ|для них|им |теперь им|по ним|а на|и еще/.test(x)
 const a=filter&&prior?{...prior}:{kind:'',day:'all',family:false,repeat:false}
 if(/завтра(?!к)/.test(x))a.day='tomorrow'
 if(/сегодня/.test(x))a.day='today'
 if(/прожива|в отеле|живущ/.test(x))a.day='inhouse'
 if(/все дни|за все время/.test(x))a.day='all'
 if(/(?:^|[^а-я])(?:дет|ребен|семь|семе)/.test(x))a.family=!/без дет|исключ.*сем/.test(x)
 if(/повтор(?!н[а-я]* (?:жалоб|обращ))|постоянн|не впервые|снова/.test(x))a.repeat=true
 if(/выезд|уезжа|выселя/.test(x))a.day=a.day==='tomorrow'?'outNext':'depart'
 if(/напиш|сообщени|текст|письм|рассыл|черновик|отправь/.test(x))a.kind='draft'
 else if(/обещ|долг перед|забыли|не выполнил/.test(x))a.kind='promises'
 else if(/руковод|переда.*смен|сводк|бриф|отчет|итоги/.test(x))a.kind='handover'
 else if(/денег|продаж|марж|прибыл|выруч|заработ|экономик|доход/.test(x)&&!/без агента/.test(x))a.kind='money'
 else if(/снег|непогод|дорог|пересмот.*трансфер/.test(x))a.kind='route'
 else if(/жалоб|недовол|повторн.*обращ|конфликт/.test(x))a.kind='service'
 else if(/передай|поручи|назнач|стойк/.test(x))a.kind='team'
 else if(/заез|приед|прибуд|гост|семь|семе|выезд|дет|приезжа|уезж|выселя|прожива|завтра(?!к)/.test(x)&&!filter)a.kind='prepare'
 if(!filter&&!a.kind)return null
 if(!a.kind)return null
 return a
}
export function execute25(plan,s,people,p,scope=null){
 if(!plan||!['prepare','draft','promises','service','handover','money','route','team'].includes(plan.kind)||!['all','today','tomorrow','inhouse','depart','outNext'].includes(plan.day))return null
 const ts=tasks21(s,people,p),jobs=s.cases23||[]
 const who=people.filter(g=>(scope==null||scope===g.id)&&(!plan.family||g.family)&&(!plan.repeat||g.visits>1)&&({today:g.kind==='arrival',tomorrow:g.start===1,all:g.kind!=='past',inhouse:g.kind==='in',outNext:g.kind==='in'&&g.end===1,depart:g.kind==='in'&&!g.end})[plan.day])
 const part=who.map(g=>index25(g,s,ts))
 const rows=part.filter(r=>{
  if(plan.kind==='promises')return r.promise||r.job?.late24
  if(plan.kind==='service')return r.tasks.some(t=>t.key==='move'&&['open','sent','staff'].includes(t.status))
  if(plan.kind==='route')return r.job?.kind==='ride'||r.tasks.some(t=>['ride','delay'].includes(t.key)&&!['done','withdrawn','paid'].includes(t.status))
  if(plan.kind==='draft')return allowed25(r.g,s)&&!r.job&&!r.tasks.some(t=>['open','staff','sent'].includes(t.status))
  if(plan.kind==='handover')return r.score>=100
  return true
 }).sort((a,b)=>b.score-a.score)
 const ids=rows.map(r=>r.g.id)
 const title=({prepare:'Подготовка визита',draft:'Черновик для гостей',promises:'Непроверенные обещания',service:'Обращения гостей',handover:'Передача смены',money:'Продажи услуг',route:'Проверка маршрута',team:'Поручение стойке'})[plan.kind]
 const timed=({today:'сегодняшние заезды',tomorrow:'завтрашние заезды',all:'активные и будущие визиты',inhouse:'проживают',outNext:'выезжают завтра',depart:'выезжают сегодня'})[plan.day]
 const subset=ts.filter(t=>ids.includes(t.g.id)),ec=economics22(s,subset),v=value23({...s,cases23:jobs.filter(r=>ids.includes(r.gid))})
 const summary=plan.kind==='money'?'Оплачено отелю '+fee23(ec.paid+v.direct)+'. Маржа '+fee23(ec.margin+v.margin)+'. Ожидается '+fee23(ec.pending+v.pending)+'. Для вывода о снижении продаж нужна сопоставимая смена.':plan.kind==='draft'?'«Здравствуйте! '+(plan.family?'Подскажите, что подготовить для ребёнка к вашему приезду?':'Подскажите, к которому часу вас ждать и чем помочь с поездкой?')+'» Без отправки. Исключено по статусу и разрешениям — '+(part.length-rows.length)+'.':plan.kind==='route'?'При снеге дорога займёт 3 ч 30 мин. Для прибытия к 13:00 нужен выезд в 09:30. Оформленные поездки не менялись.':'Сверил бронь, пожелания и незакрытые задачи. '+(ids.length?'План готов к проверке.':'Подходящих гостей нет.')
 const lines=rows.map(r=>({id:r.g.id,text:plan.kind==='promises'&&r.promise?record25(r.g,s).promise:plan.kind==='prepare'&&r.g.family?'Уточнить спальное место и детское меню. '+r.why:r.why}))
 return {plan,title,summary,ids,lines,scope,version:s.version,label:timed+(plan.family?' · семьи':'')+(plan.repeat?' · повторные':'')}
}
export function confirm25(s,people,p,a){
 if(!a||s.version!==a.version||!p.owner||p.stop||s.pause||!a.ids.length||a.plan.kind==='money')return s
 const result=execute25(a.plan,s,people,p,a.scope)
 if(!result||JSON.stringify(a)!==JSON.stringify(result))return s
 const n=structuredClone(s);n.orders25??=[]
 const key=JSON.stringify([result.title,result.label,result.lines,result.summary])
 if(n.orders25.some(t=>t.key===key))return s
 n.orders25.unshift({...result,key,stage:0});n.version++
 n.events.unshift({text:'Поручение · '+result.title+' · '+a.ids.length,kind:'manual',value:0,at:n.tick+(n.evening25||0)})
 return n
}
export function advance25(s,p){
 if(!p.owner||p.stop||s.pause||!s.orders25?.some(a=>a.stage<2))return s
 const n=structuredClone(s)
 for(const a of n.orders25)if(a.stage<2){
  a.stage++
  if(a.stage===2)n.events.unshift({text:'Внутренний документ готов · '+a.title,kind:'auto25',at:n.tick+(n.evening25||0),value:0})
 }
 n.version++;return n
}
export function index25(g,s,ts){
 const tasks=ts.filter(t=>t.g.id===g.id)
 const open=tasks.filter(t=>t.status==='open').sort((a,b)=>rank22(b,s)-rank22(a,s))[0]
 const wait=tasks.find(t=>['booked','sent','staff'].includes(t.status))
 const job=s.cases23?.find(r=>r.gid===g.id&&!['closed','paid'].includes(r.status))
 const urgent=job&&(job.late24||['review','empty'].includes(job.status))
 const promise=g.kind==='arrival'&&g.visits>1&&!s.promises23?.[g.id]
 const extend=g.kind==='in'&&g.end<=1&&!open&&!wait&&!job&&allowed25(g,s)&&!s.off[g.id]&&context22(s).load<90
 const why=urgent?(job.late24?'Пропущен срок сверки':states23[job.status]):open?open.key==='ride'&&s.snow?'Снег · встреча без водителя':open.why:job?title23[job.kind]+' · '+states23[job.status]:wait?wait.title:promise?record25(g,s).promise:extend?'Можно уточнить продление · проверить наличие':g.kind==='future'?'Заезд '+date21(g.start):record25(g,s).purpose
 const score=urgent?job.late24?400:220:open?100+rank22(open,s):wait?.status==='staff'?92:promise?85:job||wait?76:extend?55:g.kind==='past'?0:g.end===0?50:g.start===0?47:Math.max(1,38-g.start)
 const managed=!!(job?.auto&&job.status==='booked'&&!job.late24)||tasks.some(t=>t.by==='8ty'&&['booked','sent'].includes(t.status))
 const tag=urgent||open?'Решить':wait?.status==='staff'?'У сотрудника':job?.status==='quote'||wait?.status==='sent'?'Ждём гостя':managed?'Ведёт 8ty':job||wait?'Проверить':promise?'Обещание':extend?'Продление':''
 return {g,score,why,tag,extend,promise,tasks,job,managed}
}
export function find25(row,q,s){
 const {g,tasks,extend,promise}=row
 const x=q.toLowerCase().trim().replace(/ё/g,'е')
 if(!x)return true
 const checks=[[/завтра(?!к)/,/выезж|выезд/.test(x)?g.end===1:g.start===1],[/зим/,g.winter],[/январ/,/без|не |нет/.test(x)?!g.jan:g.jan],[/промо|вернуть/,/без промо/.test(x)?!allowed25(g,s)||s.off[g.id]:eligible21(g,s)],[/сегодня.*при|заезжа.*сегодня/,g.kind==='arrival'],[/заезжа(?!.*завтра)/,/завтра(?!к)/.test(x)||g.kind==='arrival'],[/деть|детей|ребен|семь|семе/,familyMatch(g,x)],[/ранн.*заезд/,tasks.some(t=>t.key==='early'&&(!/обещ/.test(x)||['booked','paid','done'].includes(t.status)))],[/жалоб|жаловал/,tasks.some(t=>t.key==='move')],[/продлен|продлит/,extend],[/третий|трет(ь|ий)|3-й/,g.visits===3],[/обещан(?!.*ранн)/,promise],[/выезж|выезд/,g.kind==='in'&&g.end===(/завтра(?!к)/.test(x)?1:0)],[/спа|spa/,g.spa],[/без входа|без 8ty|не вош/,!g.bot&&!s.joined?.[g.id]],[/повтор|постоян/,g.visits>1],[/завтрак/,breakfastMatch(g,x)],[/без соглас/,!allowed25(g,s)||s.off[g.id]]]
 if(/^\d+$/.test(x))return x===String(g.unit)||g.code.toLowerCase()==='d'+x
 const id=x.match(/(?:d|№\s*)\d+/)?.[0]
 if(id&&!([g.code.toLowerCase(),'№'+g.unit].includes(id.replace(/\s/g,''))))return false
 const tests=checks.filter(([r])=>r.test(x))
 if(tests.length)return tests.every(([,ok])=>ok)
 return !!id||match21(g,x,s)||[row.why,record25(g,s).wish,g.name].join(' ').toLowerCase().replace(/ё/g,'е').includes(x)
}
export function brief25(s,people,p){
 const tasks=tasks21(s,people,p),jobs=s.cases23||[]
 const orders=jobs.filter(a=>['review','empty'].includes(a.status)||a.late24&&!['paid','closed'].includes(a.status))
 const pending=tasks.filter(t=>t.status==='open').sort((a,b)=>rank22(b,s)-rank22(a,s))
 const queue=[...orders.filter(a=>a.late24),...pending,...orders.filter(a=>!a.late24)]
 const value=value23(s),ec=economics22(s,tasks)
 const ride=jobs.find(a=>a.origin24&&a.kind==='ride')
 const breakfast=jobs.find(a=>a.origin24&&a.kind==='meal')
 const protectedRide=ride&&!ride.late24&&['booked','paid'].includes(ride.status)&&ride.fixed&&ride.depart
 const risk=protectedRide?(ride.failed.length?'После отказа нашёл замену за '+fee23(ride.chosen.price):'Исключил риск доплаты по счётчику · цена фиксирована')+(ride.status==='paid'?' · гости подтвердили прибытие':s.tick>=4?' · семья в пути':' · выезд в '+ride.depart):
  ride?.status==='review'?'Трансфер ждёт проверки сотрудника':ride?.late24&&!['paid','closed'].includes(ride.status)?'Риск опоздания · нужна сверка маршрута':tasks.some(t=>t.key==='early'&&t.status==='withdrawn')?'После задержки рейса снял ранний заезд без списания':'Подтверждённых предотвращённых рисков пока нет'
 const summary=[ride,breakfast].filter(a=>a?.auto&&['paid','booked'].includes(a.status)).map(a=>a.kind==='ride'?a.status==='paid'?'Семья в аэропорту':'Заказал машину':a.status==='paid'?'завтраки получены':'заказал завтраки').join(' · ').replace('Заказал машину · заказал завтраки','Заказал машину и завтраки')
 const actions=tasks.filter(t=>t.by==='8ty'&&['booked','done','paid'].includes(t.status))
 return {queue,risk,summary:summary||actions.at(-1)?.title||'Автоматических действий пока нет',margin:ec.margin+value.margin,planned:ec.pending+value.pending,mins:actions.reduce((a,t)=>a+t.minutes,0)}
}
export function mountGuests21(host,opts){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 const hasPMS=Array.isArray(opts.data?.days?.[0])&&[opts.data.inhouse,opts.data.leaving,...opts.data.days[0]].every(Number.isFinite),data=hasPMS?opts.data:{days:[[0,0,0]],leaving:0,inhouse:0},people=roster21(data),pol=opts.policy
 let s=opts.state||initial21(),tab=0,filter=0,q='',limit=12,panel=opts.focus==='draft'?'saved':people[opts.focus]?'guest':'',id=people[opts.focus]?opts.focus:0,sub=0,chat=[],timer,undo=null
 const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const rub=money21,day=date21
 const btn=(key,text,cl='',attrs='')=>`<button class="${cl}" data-a="${key}" ${attrs}>${text}</button>`
 const pick=(key,text,on)=>btn(key,text,'',`aria-pressed="${!!on}"`)
 const stat=(l,v)=>`<div class="stat"><span>${l}</span><b>${v}</b></div>`
 const metric=(l,v)=>`<div class="metric"><small>${l}</small><b>${v}</b></div>`
 const card=(title,body)=>`<section class="card">${title?'<h2>'+title+'</h2>':''}${body}</section>`
 const flag=(x,cl='')=>`<span class="pill ${cl}">${x}</span>`
 const agent=`<div class="kicker"><i class="orb"></i>8ty · Смена в демо</div>`
 const disabled=pol.owner?'':'disabled'
 const status={withdrawn:'Снято до оплаты',open:'Нужно решение',sent:'Жду ответа гостя',booked:'Заказ подтверждён',done:'Выполнено',staff:'У сотрудника',paid:'Исполнено и оплачено',declined:'Гость отказался'}
 const groups=['Все','Заезд сегодня','В отеле','Скоро приедут','Уехали','Постоянные','Выезд сегодня','Без входа сегодня']
 const kind={in:'В отеле',arrival:'Заезжает',past:'Уехал ранее',future:'Скоро приедет'}
 const segments=[['Вернуть этой зимой','постоянные зимой без января','Повторные визиты зимой, январь пока не забронирован'],['Семьи','семьи','Проверить подготовку дома и детское меню'],['SPA и баня','спа','Уточнить удобное время до заезда'],['Завтрак в номер','завтрак','Согласовать доставку с кухней'],['Можно пригласить снова','промо','Прошлые гости с согласием, без январской брони'],['Без промо','без согласия','Исключены из коммерческих сообщений']]
 const all=()=>tasks21(s,people,pol)
 const issues=()=>all().filter(t=>t.status==='open').sort((a,b)=>rank22(b,s)-rank22(a,s))
 const auto=()=>s.events.filter(e=>e.kind==='auto')
 const earned=()=>eco().paid+money().direct
 const minutes=()=>auto().reduce((a,e)=>a+all().find(t=>t.id===e.id).minutes,0)
 const who=g=>`<div class="person"><span class="avatar a${g.id%4}">${g.name[0]}${g.name.split(' ')[1][0]}</span><div><strong>${g.name}</strong><small>№ ${g.unit} · ${g.code}</small></div></div>`
 const lines=(a,empty='Пока нет записей')=>a.join('')||`<div class="empty">${empty}</div>`
 const row=(g,t)=>btn('guest:'+g.id,who(g)+`<span>${t?t.why:g.cat}<small>${t?t.reason:day(g.start)+' — '+day(g.end)}</small></span><span>${t?t.action+(t.price?' · '+rub(t.price):''):flag(kind[g.kind],g.kind==='in'?'green':'')+`<small>${signal(g)==='connected'?'В 8ty':'Без входа'} · визит ${g.visits}</small>`}</span><span class="chev">›</span>`,'row')
 const indexed25=()=>{const ts=all();return people.map(g=>index25(g,s,ts)).sort((a,b)=>b.score-a.score||a.g.id-b.g.id)}
 const matches=()=>indexed25().filter(r=>{const g=r.g;return [true,g.kind==='arrival',g.kind==='in',g.kind==='future',g.kind==='past',g.visits>1,g.kind==='in'&&!g.end,g.kind==='arrival'&&signal(g)!=='connected',r.promise,r.managed,r.extend,eligible21(g,s)][filter]&&find25(r,q,s)}).map(a=>a.g)
 const eco=g=>economics22(s,all(),g)
 const signal=g=>invitation22(g,s,all())
 const control=()=>all().filter(t=>['booked','sent','staff'].includes(t.status))
 const byTime=['08:00','08:20','09:05','10:15','11:30','13:00','16:00','19:00','22:00']
 let lane=0,live=false,scope=null,proposal=null,waiting=false,session=0

 let orderView=null,selected=-1,view='priority',section='guest',detail='now',service=null
 const queue=()=>s.cases23||[]
 const journeys=g=>queue().filter(r=>r.gid===g.id)
 const active23=g=>journeys(g).find(r=>!['closed','paid'].includes(r.status))
 const tasksFor=g=>all().filter(t=>t.g.id===g.id)
 const special=g=>issues().find(t=>t.g.id===g.id)
 const money=g=>value23(s,g)
 const person23=g=>`<div class="person"><span class="avatar a${g.id%4}">${g.name[0]}${g.name.split(' ')[1][0]}</span><div><strong>${g.name}</strong><small>№ ${g.unit} · ${g.code}</small></div></div>`
 const mountain=()=>`<svg class="altai23" role="img" aria-label="Зимний Алтай" viewBox="0 0 640 215" preserveAspectRatio="xMaxYMid slice"><defs><linearGradient id="sky"><stop stop-color="#f0f3ff"/><stop offset="1" stop-color="${s.snow?'#9db8d3':'#bbdcfa'}"/></linearGradient><linearGradient id="fog"><stop stop-color="#eff3ff"/><stop offset="1" stop-color="#eff3ff" stop-opacity="0"/></linearGradient><path id="pine" d="M0 0l-3 10h1l-4 9h3l-5 10h7v4h2v-4h7l-5-10h3l-4-9h1Z"/></defs>
 <path fill="url(#sky)" d="M0 0H640V215H0Z"/><circle fill="#fff9e6" cx="399" cy="58" r="32"/>
 <path fill="#9ebadf" d="M0 175L224 69 242 77 259 71 306 105 359 77 385 97 430 68 460 87 531 31 547 42 566 38 604 70 640 52V215H0Z"/>
 <path fill="#f3f9ff" d="M164 109L224 69 242 77 259 71 306 105 260 84 247 98 226 80 218 96 205 89ZM460 87L531 31 547 42 566 38 604 70 566 50 552 64 531 43 520 68 512 58 499 76 493 71Z"/>
 <path fill="#7397c8" d="M130 160L284 96 328 118 407 89 472 127 528 73 546 83 566 80 640 120V215H130Z"/><path fill="#cfe2fa" d="M256 145L407 89 377 119 365 113 340 138ZM472 127L528 73 546 83 566 80 523 94Z"/>
 <path fill="#557ead" d="M236 132Q327 101 437 151L640 98V215H189Z"/>
 ${[0,1,2].map(j=>`<g fill="${['#5d83b0','#365e90','#254670'][j]}">${Array.from({length:53},(_,i)=>{let x=233+i*8,y=142+j*27+Math.sin(i*.14+j)*11-Math.max(0,i-26)*1.45,h=.2+((i*37+j*19)%23)/40+j*.3;return `<use href="#pine" transform="translate(${x} ${y-h*20}) scale(${h})"/>`}).join('')}<path d="M230 ${150+j*27}Q401 ${170+j*28} 640 ${110+j*27}V215H230Z"/></g>`).join('')}
 <path fill="#e1edff" d="M640 190Q492 161 362 197L433 195 376 215H640Z"/><g transform="translate(480 140)"><path fill="#254870" d="M0 29L36 0 76 29V51H0Z"/><path fill="#fcfcff" d="M-7 32L35-3H81L121 27H72L35 4 0 32Z"/><path fill="#406695" d="M72 27H115V51H72Z"/><path fill="#ffdb9a" d="M14 28H28V43H14ZM39 16L55 29V43H39ZM80 32H89V44H80ZM96 32H105V44H96Z"/></g>
 <path fill="#f9fbff" d="M298 215Q417 193 551 190L640 206V215Z"/>
 ${s.snow?Array.from({length:66},(_,i)=>`<circle cx="${(i*131)%640}" cy="${i*97%205}" r="${1+i%3*.45}" fill="#fff"/>`).join(''):''}
 <path d="M0 0H390V215H0Z" fill="url(#fog)"/></svg>`
 let back25=null,savedY25=0,scroll25=0,task25=null,share24=50
 const pilot24=()=>queue().filter(a=>a.origin24)
 const timeline24=()=>pilot24().map(r=>{
  const g=people[r.gid],ride=r.kind==='ride', paid=r.status==='paid'
  const title=r.late24&&!paid?'Нужна сверка':paid?(ride?'Семья в аэропорту':'Завтраки получены'):r.status==='booked'?(ride?r.depart?(s.tick>=4||s.tick===3&&r.depart==='09:30'?'В пути с ':'Машина к ')+r.depart:'Уточнить время выезда':'Завтрак до 09:30'):states23[r.status]
  return btn('case23:'+g.id,`<small>${g.name} · № ${g.unit} · ${r.auto?'L3':r.status==='review'?'L2':'8ty'}</small><strong>${title}</strong><small>${r.chosen?.name||'Уточнить условия'}${r.chosen?' · '+rub(r.chosen.price):''} ↗</small>`,'path24','data-order="'+r.number+'"')
 }).join('')
 function flight24(){
  const jobs=pilot24(),done=jobs.filter(a=>a.status==='paid').length
  const route=jobs.find(a=>a.kind==='ride')
  const evt=s.events.find(e=>e.kind==='journey'&&jobs.some(a=>a.gid===e.guest))
  return `<section class="track24"><div class="line"><strong>${s.tick===5?'Итог смены':live?'Смена идёт':'Поручения гостей'} · ${done} из ${jobs.length} выполнено</strong><div class="choices">${s.tick<5?btn('play',live?'Остановить показ':s.tick?'Продолжить смену':'▶ Прожить смену','ghost',disabled):btn('reset','Повторить смену','link',disabled)}</div></div>
  <div class="rail24">${timeline24()}</div>${evt?'<p role="status">'+byTime[s.evening25?evt.at:s.tick]+' · '+esc(s.tick===1&&route?.failed.includes('fixed')&&route.status==='booked'?'Водитель отказал. Нашёл замену за '+rub(route.chosen.price)+', в пределах поручения семьи.':s.tick===3&&route?.status==='booked'&&!route.late24?'Сверил маршрут с водителем. В аэропорту к 13:00, за 90 минут до рейса.':s.tick===4&&route?.status==='booked'&&!route.late24?'Семья в пути. Жду подтверждения прибытия.':evt.text)+'</p>':'<p>Для самостоятельной работы нужны разрешения агента и поручение гостя.</p>'}</section>`
 }
 function story24(g){
  const m=memory24(g,s,people),last=m.last
  return `<div class="memory24"><small>${g.visits>1?'Из прошлого визита':'Передано отелю'} · модель</small><strong>${m.signals[0]}</strong><p>${m.signals[1]} · ${m.signals[2]}</p><small>${esc(portrait25(g,s,people,all()).next)}</small>${g.kind==='past'?'':'<details><summary>Пожелание гостя · '+({budget:'дешевле',fast:'быстрее',balance:'цена и время'})[priority24(g,s)]+'</summary><small>Смоделировать новый ответ гостя. Учитывается со следующего запроса, текущий заказ сохраняется.</small><div class="tools">'+[['budget','Дешевле'],['fast','Быстрее'],['balance','Баланс']].map(([key,l])=>btn('pref24:'+g.id,l,'ghost',disabled+' data-pref="'+key+'" aria-pressed="'+(priority24(g,s)===key)+'"')).join('')+'</div></details>'}${last?btn('case23:'+g.id,'История решения →','link','data-order="'+last.number+'"'):''}</div>`
 }
 function impact24(){
  const d=delta24(s,share24),paid=pilot24().filter(a=>a.status==='paid')
  const candidates=people.filter(g=>g.kind==='arrival'&&signal(g)==='ready').length
  const forecast=pilot24().filter(a=>a.status==='booked'&&a.chosen.hotel).reduce((n,r)=>n+r.chosen.price-r.chosen.cost,0)
  return `<section class="card delta24"><div class="line"><h2>Что изменил агент</h2>${flag('Сценарий · оценка')}</div>
  <div class="line"><strong>${rub(d.extra)}</strong><small>Дополнительная маржа отеля · оплачено услуг отеля — ${d.count}</small></div>
  ${[['С агентом',d.margin],['Без агента',d.base]].map(([l,v])=>'<div class="bar24"><span>'+l+'</span><div><i style="width:'+(d.margin?100*v/d.margin:0)+'%"></i></div><b>'+rub(v)+'</b></div>').join('')}
  <div class="tools">Доля той же маржи без агента ${[0,25,50,75,100].map(v=>pick('baseline:'+v,v+'%',share24===v)).join('')}</div>
  <small>Гипотеза управляющего. Сравнение только двух поручений демосмены. Ожидаемая маржа подтверждённых заказов при оплате ${rub(forecast)} пока исключена.</small>
  ${paid.map(r=>stat(btn('case23:'+r.gid,byTime[r.trail.at(-1).at]+' · '+people[r.gid].name+' ↗','link','data-order="'+r.number+'"'),r.chosen.hotel?rub(r.chosen.price)+' − '+rub(r.chosen.cost)+' = '+rub(r.chosen.price-r.chosen.cost):'Партнёр · 0 ₽ отелю')).join('')}
  <details><summary>Что дадут приглашения в 8ty</summary><p>На стойке можно предложить план ${candidates} гостям. Если каждый четвёртый подключится и каждый пятый из них закажет услугу с маржой 950 ₽, прогноз составит ${rub(Math.round(candidates*.25*.2*950))}. Это пример расчёта до расходов на привлечение. В результат не входит.</p>${btn('invite','Перейти ко встрече','ghost')}</details></section>`
 }
 function talk24(x,g){
  const d=delta24(s,share24),r=g?journeys(g).at(-1):pilot24().find(a=>a.kind==='ride')
  if(/переда.*смен|сводк|бриф|итог.*смен/.test(x)){
   const pending=queue().filter(a=>a.status==='review'||a.late24&&a.status!=='paid')
   const urgent=issues().slice(0,3).map(t=>t.g.name+' № '+t.g.unit+' — '+t.action)
   return byTime[s.tick+(s.evening25||0)]+' · Передача смены. '+(urgent.length?'Сначала '+urgent.join('. ')+'. ':'Срочных обращений нет. ')+(pending.length?'Связаться с поставщиком по заказам '+pending.map(a=>'№ '+a.number).join(', ')+'. ':'')+'До встречи проверить обещания для '+people.filter(p=>p.kind==='arrival'&&p.visits>1&&!s.promises23?.[p.id]).length+' гостей. Выполнено через Connect — '+money().success+'. Маржа смены '+rub(eco().margin+money().margin)+'.'
  }
  if(/без (8ty|тебя|агента)|дополнительн|вклад/.test(x))return 'В двух поручениях маржа отеля '+rub(d.margin)+'. Если без меня осталось бы '+share24+'%, разница составила бы '+rub(d.extra)+'. Это гипотеза. В «Ценности» можно изменить долю.'
  if(r&&/если.*снег|при снеге/.test(x)&&r.kind==='ride')return 'Для прибытия в 13:00 по снегу нужно выехать в 09:30. '+(s.tick>2?'Сейчас требуется сверка с водителем.':'Пока оставил действующий план.') 
  if(/водител|как.*семь|аэропорт|машин|замен|поездк|что изменил|как прошла|что сделал сам/.test(x)&&r){
   const events=r.trail.filter(t=>t.actor!=='Connect').slice(-2)
   return people[r.gid].name+' · '+(r.failed.length?'После отказа запросил новый выбор. ':'')+states23[r.status]+'. '+events.map(t=>t.text).join(' ')+(r.depart?' Выезд '+r.depart+'.':'')
  }
  if(g&&/знаешь|помниш|предпоч|любит|прошл|важно/.test(x))return 'В новых запросах важнее '+({budget:'цена',fast:'время',balance:'баланс цены и времени'})[priority24(g,s)]+'. '+memory24(g,s,people).signals.join('. ')+'. '+memory24(g,s,people).next
  if(r&&/почему|альтер|а если|иначе/.test(x)&&(g||/водител|дорог|рейс|снег|трансфер/.test(x))){
   const opts=options23(people[r.gid],/снег/.test(x)?{...s,snow:true}:s,pol,r)
   return 'Лимит гостя '+rub(r.max)+'. '+opts.map(o=>o.name+' — '+(o.reason||rub(o.price)+' и +'+o.minutes+' мин')).join('. ')+'. '+(r.fixed?'Нужна фиксированная цена. ':'')+(/снег/.test(x)?'При снеге нужен выезд в 09:30. Сценарий без изменения заказа.':'Комиссия не влияет на порядок.')
  }
  return null
 }

 function opening25(){
  const m=brief25(s,people,pol),first=m.queue[0],g=first?.g||people[first?.gid]
  const order=first?.number
  const reason=order?(first.late24?'Сверить исполнение':first.status==='empty'?'Нет подходящей услуги':'Нужна проверка поставщика'):first?.why
  const recommendation=order?title23[first.kind]:first?.action
  const action=order?'case23:'+g.id:first?'resolve25:'+first.id:'tab:1'
  return `<section class="brief25" aria-label="Сводка смены">
   <div class="top25"><i class="orb"></i>8ty · Демо смены · ${byTime[s.tick+(s.evening25||0)]}${s.pause||pol.stop?' · Пауза':!s.auto?' · Вручную':''}<div>${btn('ask','Спросить 8ty','link')}${s.tick<5?btn('play',live?'Остановить показ':s.tick?'Продолжить смену':'▷ Прожить смену','link',disabled):btn('reset','Повторить смену','link',disabled)}</div></div>
   <div class="main25"><div><h2>${esc(m.summary)}</h2><p>${esc(m.risk)}</p></div>
   ${btn('tab:2','<strong>'+rub(m.margin)+'</strong> маржи отеля ↗<small>Ждём от гостей за услуги отеля '+rub(m.planned)+'</small><small>Экономия персонала ≈ '+m.mins+' мин</small>','money25')}</div>
   <div class="priority25"><div><strong>${first?esc(reason)+' · '+g.name+' · № '+g.unit:'Решений от вас не требуется'}</strong><p>${first?esc(recommendation)+(first.cost?' · расход '+rub(first.cost):''):'Можно проверить работу агента.'}</p></div>${btn(action,first?'Рассмотреть →':'К агенту','primary',order?'data-order="'+order+'"':'')}${m.queue.length?btn('decisions25','Все решения · '+m.queue.length,'link'):''}</div></section>`
 }
 function head23(){
  const route=pilot24().find(a=>a.kind==='ride')
  const highlight=tab===0&&route&&(live||s.tick===5)&&!route.late24&&['booked','paid'].includes(route.status)
  const heading=['Поручения на утро',route?.failed.length?'Водитель отказал':'Трансфер подтверждён','Проверяю выезд семьи','План поездки согласован','Семья в пути','Семья в аэропорту'][s.tick]
  const note=['Слежу за трансфером и завтраком. На вас оставляю спорные решения.',route?.failed.length?'Нашёл замену за '+rub(route.chosen?.price||0)+'. Личный агент подтвердил новый тариф.':'Водитель подтвердил поездку.', 'До рейса оставил 90 минут. Выезд в '+route?.depart+'.','Проверил дорогу и время подачи. До аэропорта '+(route?.depart==='09:30'?'3 ч 30 мин.':'2 часа.'),'Прибытие ожидается к 13:00. Оплату пока не учитываю.','Гость подтвердил прибытие. Маржа по утренним поручениям — '+rub(delta24(s).margin)+'.'][s.tick]
  const m=money(),t=issues()[0],e=eco(),needs=queue().filter(r=>r.status==='review').length
  const mast=`<div class="mast23"><h1>Гости</h1><nav>${['Гости','Агент','Ценность'].map((l,i)=>pick('tab:'+i,l,tab===i)).join('')}</nav><div class="tools">${btn('source',data.real?'28 декабря · срез':'Учебный пример')}${btn('log','Журнал')}</div></div>`
  if(!tab)return mast
  return mast+`
  <div class="scene23">${mountain()}<div class="caption23"><div class="kicker"><i class="orb"></i>8ty · ${byTime[s.tick+(s.evening25||0)]} · ${pol.stop||s.pause?'На паузе':'Демо смены'}</div>
  <h2>${highlight?heading:tab===2?rub(e.margin+m.margin)+' маржи отеля':tab===1?(issues().length+needs?'Нужно ваше решение · '+(issues().length+needs):'Смена под контролем'):t?insight22(t,s)[0]:needs?'Проверить заказ':'Все срочные вопросы решены'}</h2>
  <p>${highlight?note:tab===2?'Только оказанные и оплаченные услуги с учётом расходов на решения.':tab===1?'Автоматических решений — '+(auto().length+pilot24().filter(r=>r.auto).length)+'. К проверке — '+(issues().length+needs)+'. Выберите поручение или измените условия смены.':t?t.g.name+' · дом № '+t.g.unit+'. '+t.action+'.':'Можно проверить открытые заказы и обещания.'}</p>
  <div class="choices">${highlight?btn('case23:'+route.gid,'Как решал →','primary','data-order="'+route.number+'"')+btn('tab:2','Ценность','link'):tab===2?btn('economy','Разобрать результат','primary'):tab===1?btn('ask','Обсудить смену','primary'):t?btn('guest:'+t.g.id,'Рассмотреть →','primary'):btn('tab:1','К агенту','primary')}${btn(tab===1?'rules':'ask',tab===1?'Полномочия':'Спросить 8ty','link')}</div></div></div>`
 }
 const filters23=[['priority','Внимание'],['all','Все'],['in','В отеле'],['arrive','Заезд'],['later','Скоро'],['exit','Выезд'],['back','Повторные'],['past','Уехали'],['nobot','Без входа'],['pledge','Обещания'],['agent','Ведёт 8ty'],['extend','Продление'],['return','Возвращение']]
 function guestList23(){
  const sorted=indexed25(),map=new Map(sorted.map(r=>[r.g.id,r]))
  const rows=view==='priority'?sorted.filter(r=>r.score>=76).map(r=>r.g):matches()
  if(!rows.some(g=>g.id===selected))selected=rows[0]?.id??-1
  limit=Math.max(limit,rows.findIndex(g=>g.id===selected)+1)
  const body=rows.slice(0,limit).map(g=>{
   const {why,tag,score}=map.get(g.id)
   return btn('pick:'+g.id,`<div class="line">${person23(g)}<span class="dot23 ${score>=100?'warn23':tag?'work23':''}">${tag||kind[g.kind]}</span></div><div class="hint23">${esc(why)}</div>`,g.id===selected?'spot23':'','aria-pressed="'+(g.id===selected)+'"')
  }).join('')
  return `<div class="count23"><small>${rows.length} · по приоритету · демо</small>${view!=='priority'&&rows.some(g=>eligible21(g,s))?btn('audience','Аудитория ↗','link'):''}</div>${body||'<p class="empty">Нет совпадений. Проверьте другой запрос</p>'}${rows.length>limit?btn('more','Показать ещё · '+(rows.length-limit),'link'):''}`
 }
 function preference25(g){
  if(g.kind==='past')return ''
  const a=meal25(g,s,pol,all())
  return `<details class="offer22"><summary>Завтрак · ${a.decision}</summary><p>${a.why}.</p><small>План гостя · модель · ${a.purpose}. До ${rub(a.cap)} на двоих, на дорогу до ${a.minutes} мин. ${s.snow?'Снег':'Ясно'}. Приоритет меняется в пожеланиях.</small></details>`
 }
 function portraitCard25(g){
  const v=portrait25(g,s,people,all())
  return `<section class="portrait25"><small>${v.stage} · ${g.family?'С ребёнком':'Вдвоём'} · визит ${g.visits} · демо</small><h3>${esc(v.issue)}</h3><p>${esc(v.next)}</p>
  <details><summary>Факты, пожелания и источники</summary>${v.items.map(([l,x,a])=>stat(l+'<small>'+esc(a)+'</small>',esc(x))).join('')}${story24(g)}</details>${preference25(g)}${detect25(g,s,all()).filter(a=>a.sim).map(a=>stat(a.title+' · тест',a.action)).join('')}</section>`
 }
 function passport23(g){
  if(!g)return `<div class="empty">Выберите другую группу или сбросьте поиск.<br>${btn('clear','Все гости','link')}</div>`
  const m=record25(g,s),r=active23(g),t=special(g),checks=tasksFor(g).filter(t=>['booked','sent','staff'].includes(t.status))
  const promise=s.promises23?.[g.id],inTrip=signal(g)==='connected'
  return `<div class="line">${person23(g)}<div class="tools">${!r&&g.kind!=='past'?btn('new23:'+g.id,'Запрос гостя','ghost',disabled):''}${btn('discuss:'+g.id,'Обсудить','link')}${btn('guest:'+g.id,'Профиль ↗','link')}</div></div><div class="dates23">${g.cat} · ${day(g.start)} — ${day(g.end)}<small>${m.purpose} · визит ${g.visits} · ${inTrip?'В 8ty':'Без входа'}</small></div>
  <div class="tabs">${[['now','Сейчас'],['plan','Поездка'],['past','История'],['money','Ценность']].map(([a,b])=>pick('detail:'+a,b,detail===a)).join('')}</div>
  ${detail==='now'?portraitCard25(g):''}${detail==='past'?chronology(g):detail==='money'?ledger(g):detail==='plan'?renderCase23(g)+exchange(g,tasksFor(g))+personal(g):
   (t?decision(t):'')+(r?renderCase23(g):'')+checks.map(decision).join('')+
   (g.kind==='past'?'':`<div class="promise23"><small>${m.evidence}</small><h3>${g.kind==='in'?'Проверить пожелания по проживанию':!t&&!r&&!checks.length?'Подготовка к встрече':m.promise}</h3><div class="line"><small>${m.wish}</small>${promise?flag('Проверено','green'):btn('promise23:'+g.id,'Подтвердить проверку','link',disabled)}</div></div>
   `)+
   (!r&&!t?offersView(g,tasksFor(g)):'')}
  `
 }
 function directory23(){
  if(!hasPMS)return card('Сводка недоступна','Нет данных PMS. Проверьте подключение перед началом смены.')
  const batch=guestList23()
  return `<div class="ribbon23">${[['В отеле',data.inhouse,2],['Заезды',data.days[0][0],1],['Выезды',data.leaving,6],['из заезда без входа в 8ty',data.days[0][0]-data.days[0][2],7]].map(([l,v,k])=>btn('filter:'+k,`<strong>${v}</strong> ${l} ↗`)).join('')}${btn('invite','Встреча на стойке','link')}${btn('segments','Сегменты','link')}</div>
  ${opening25()}<div class="desk23" style="margin-top:16px" id="list"><section class="book23"><label class="search">⌕ <input id="query" aria-label="Поиск гостей" placeholder="Кто завтра приезжает с детьми?" value="${esc(q)}">${btn('clear','×','','aria-label="Сбросить фильтры"')}</label>
  <div class="tools">${filters23.slice(0,3).map(([v,l])=>pick('view:'+v,l,view===v)).join('')}<select id="group23" aria-label="Ещё фильтры"><option value="">Ещё</option>${filters23.slice(3).map(([v,l])=>`<option value="${v}" ${v===view?'selected':''}>${l}</option>`).join('')}</select></div>
  <div id="results">${batch}</div></section><section id="passport23">${passport23(people[selected])}</section></div>`
 }

 function renderCase23(g,number){
  const r=journeys(g).find(a=>a.number===number)||active23(g)||journeys(g).at(-1)
  if(!r)return g.kind==='past'?'':card('Запрос из поездки',`<p>${promise22(g)}.</p>`+btn('new23:'+g.id,'Смоделировать запрос','primary',disabled))
  const a=options23(g,s,pol,r),use=(k,l,cl='ghost')=>btn(k+':'+g.id,l,cl,disabled+' data-order="'+r.number+'"')
  return `<section class="case23"><div class="line"><small>8ty Connect · № ${r.number}</small>${btn('viewGuest25:'+g.id,'Глазами гостя','link')}${flag(r.late24&&!['paid','closed'].includes(r.status)?'Требуется сверка':states23[r.status],r.status==='review'||r.late24?'amber':'green')}</div>
  <h2>${title23[r.kind]}</h2><p>До ${rub(r.max)} · ${r.priority==='budget'?'важна цена':r.priority==='fast'?'важно время':'цена и время'}${r.fixed?' · фиксированный тариф':''}</p>${r.origin24?'<small>Поручение гостя · демо · '+(r.kind==='ride'?'фиксированный тариф, можно найти замену':'горячий завтрак в отеле')+'</small>':''}
  ${['quote','empty'].includes(r.status)?`<small>Выбор личного агента · модель · ${a[0].weight} ₽ за минуту удобства. Комиссии исключены.</small>`+a.map((o,i)=>`<div class="stat"><div><strong>${o.name}</strong><small>${o.reason||(!i?'Рекомендация · ':'')+'+'+o.minutes+' мин · '+(can23({...r,chosen:o},s,pol)?'автозаказ доступен':'через сотрудника')}</small></div><div><b>${rub(o.price)}</b>${!o.reason?'<br>'+btn('choose23:'+g.id,'Выбрать','link',disabled+' data-order="'+r.number+'" data-provider="'+o.key+'"'):''}</div></div>`).join(''):
  !r.chosen?'<p>Подходящего предложения не было. Списаний нет.</p>':`<div class="box"><h3>${r.chosen.name} · ${rub(r.chosen.price)}</h3><small>${r.receipt?'Подтверждение '+r.receipt:'Ожидает проверки'} · ${r.chosen.hotel?'Услуга отеля':'Внешний поставщик'}</small></div>`}
  <div class="choices">${r.status==='review'?use('manual23','Сотрудник подтвердил','primary'):''}${r.status==='booked'&&(!r.origin24||s.tick>=(r.kind==='ride'?5:2))?use('paid23',r.chosen?.price?'Оказано и оплачено':'Услуга оказана бесплатно','primary'):''}${['booked','review'].includes(r.status)?use('failed23','Поставщик отказал'):''}${['empty','quote','review'].includes(r.status)?use('cancel23','Отказаться','link'):''}</div>
  <div class="timeline22">${r.trail.map(e=>stat(e.actor+'<small>'+e.text+'</small>',byTime[e.at])).join('')}</div>
  ${['paid','closed'].includes(r.status)?btn('new23:'+g.id,'Ещё один запрос','link',disabled):''}</section>`
 }
 function createCase23(g){
  const k=service||recommend23(g,s)
  return card('Запрос гостя',who(g)+`<p>Гость сам задаёт условия. Отелю доступны только сведения для выполнения запроса.</p>
  <form id="request23"><small>Модель каталога · варианты и цены для проверки выбора. Доступность не подтверждена отелем.</small><label>Задача<select name="kind">${service23.map(a=>`<option value="${a}" ${a===k?'selected':''}>${title23[a]}</option>`).join('')}</select></label>
  <label>Бюджет, ₽<input name="max" type="number" value="7000" min="0" max="100000" required></label>
  <label>Что важнее<select name="priority">${[['balance','Цена и время'],['budget','Минимальная цена'],['fast','Сэкономить время']].map(([key,title])=>'<option value="'+key+'" '+(priority24(g,s)===key?'selected':'')+'>'+title+'</option>').join('')}</select></label>
  <label><input type="checkbox" name="fixed"> Для поездки нужна фиксированная цена</label><p class="bad" role="status"></p><button class="primary" type="submit" ${disabled}>Сравнить варианты →</button></form>`)
 }
 let result25=null,prior25=null
 function document25(a,preview=true){
  if(!a)return ''
  return card(a.title+' · '+a.ids.length,'<small>'+esc(a.label)+'</small><p>'+esc(a.summary)+'</p>'+
   '<div style="max-height:225px;overflow:auto">'+a.lines.map(l=>stat(btn('guest:'+l.id,people[l.id].name+' ↗','link'),esc(l.text))).join('')+'</div>'+
   (preview&&a.ids.length&&a.plan.kind!=='money'?btn('confirm25',a.plan.kind==='draft'?'Сохранить без отправки':'Передать стойке · демо','primary',disabled):''))
 }
 function orders25(){return (s.orders25||[]).map((a,i)=>'<details class="offer22"><summary>'+esc(a.title)+' · '+['В очереди','Собираю документ','Документ готов'][a.stage]+'</summary>'+document25(a,false)+'</details>').join('')}
 function work25(detail=false){
  const list=Object.values(s.work25||{}).sort((a,b)=>a.deadline-b.deadline)
  const open=list.filter(a=>['review','wait','retry'].includes(a.phase))
  const done=list.filter(a=>a.phase==='done'&&a.key!=='consent')
  const clock=t=>String(8+Math.floor(t/60)).padStart(2,'0')+':'+String(t%60).padStart(2,'0')
  const line=a=>'<details class="offer22"><summary>'+people[a.gid].name+' · '+a.title+' · '+clock(a.deadline)+'</summary><p>'+esc(a.message)+'</p><p>'+esc(a.result)+'</p><small>'+a.log.map(h=>clock(h.at)+' · '+esc(h.message)).join('<br>')+'</small>'+(a.phase==='review'&&!a.message.startsWith('Выше')?btn('permit25:'+a.id,'Согласовать подготовку','ghost',disabled):'')+btn('guest:'+a.gid,'Профиль','link')+'</details>'
  const name='Работа смены · '+(['08:00','08:20','09:05','10:15','11:30','13:00','16:00','19:00','22:00'][s.tick+(s.evening25||0)])
  return card(name,'<p>Готово документов и поручений — '+done.length+'. На проверке или в ожидании — '+open.length+'.</p><small>Внутренние задачи · демо. Подготовка документа не подтверждает оказание услуги.</small>'+
  (detail?open.concat(list.filter(a=>!open.includes(a))).map(line).join(''):open.slice(0,2).map(line).join('')+btn('work25','Все задачи · '+list.length,'link'))+
  (s.tick===5&&(s.evening25||0)<3?btn('evening25','Продолжить до '+['16:00','19:00','22:00'][s.evening25||0],'ghost',disabled):'')+
  (s.tick<5&&done.some(a=>a.key==='exit'&&a.attempts===1)?btn('retry25','Сбой при обновлении плана','link',disabled):''))
 }
 function radar25(){
  const rows=readiness25(people,s,all()),focus=rows.filter(a=>a.key!=='consent'&&!a.blocked)
  const review=a=>stat(btn('guest:'+a.gid,people[a.gid].name+' · '+a.title,'link')+'<small>'+a.action+' · '+(a.sim?'тест':'модель')+' · '+a.label+' — '+a.value+'</small>',a.due+' мин<small>'+a.confidence+'% · '+a.cost+' ₽ · '+(a.level===1?'без согласования':'с проверкой')+'</small>')
  return card('Что заметил агент',`<small>Сигналы по гостям · срок реакции, оценка пользы и цена проверки в модели. Новые расходы не проводятся.</small>`+focus.slice(0,3).map(review).join('')+
  '<details><summary>Остальные сигналы · '+Math.max(0,focus.length-3)+'</summary>'+focus.slice(3).map(review).join('')+'</details><details><summary>Исключено из предложений · '+rows.filter(a=>a.blocked||a.key==='consent').length+'</summary>'+rows.filter(a=>a.blocked||a.key==='consent').map(review).join('')+'</details>'+btn('input25','Смоделировать событие','ghost',disabled))
 }
 function simulate25(){
  return card('Условия для проверки','<p>Меняются только тестовые входы. Применённые сигналы можно снять по одному.</p>'+signals25.map(([k,label,min,v,title])=>{
   const g=people.find(g=>['again','bad','lost'].includes(k)?g.kind==='past'&&g.marketing:g.id===7&&g.kind==='arrival')
   if(!g)return ''
   const on=s.inputs25?.[g.id]?.[k]!=null
   return stat(title+'<small>'+g.name+' · '+label+' — '+v+'</small>',btn('inputSet25:'+g.id,on?'Снять':'Проверить','ghost',disabled+' data-key="'+k+'"'))
  }).join('')+btn('close','К результатам →','primary'))
 }
 function team23(){
  const todo=issues(),a=control(),review=queue().filter(r=>r.status==='review')
  const unattended=people.filter(g=>g.kind==='arrival'&&g.visits>1&&!s.promises23?.[g.id])
  return `<section class="command23"><form id="copilot23" class="search"><i class="orb"></i><input aria-label="Поручение агенту" placeholder="Например, кого нужно встретить или что с Анной?" maxlength="240" required><button type="submit" class="primary">↑</button></form>
  <div class="tools">${['Семьи на завтра','Передай смену','Что с водителем?','Что без агента?','Кого встретить?','Лимит 3000'].map(x=>btn('prompt23',x)).join('')}</div></section>
  ${(()=>{const o=operations25(s,people,pol);return '<details class="offer22"><summary>Нагрузка служб · модель<br>'+o.title+'</summary>'+o.lines.map(line=>'<p>'+line+'</p>').join('')+(opts.nav?btn("nav:11","В операции →","link"):"")+'</details>'})()}
  <div class="weather22"><div class="tools">${btn('weather',s.snow?'Снег · 3 ч 30 мин':'Ясно · 2 ч в пути','ghost',disabled)}${btn('load','Загрузка '+context22(s).load+'%','ghost',disabled)}${btn('pause',s.pause?'Возобновить':'Пауза агента','ghost',disabled)}</div>
  <div class="choices">${s.tick<5?btn('next','Событие '+(s.tick+1)+' из 5 →','ghost',disabled):btn('reset','Повторить смену','ghost',disabled)}</div></div>
  ${flight24()}${s.events[0]&&!pilot24().some(a=>a.gid===s.events[0].guest)?`<div class="update22" role="status">Последнее действие · ${esc(s.events[0].text)}</div>`:''}
  ${orders25()}${work25()}${radar25()}<section class="card queue22"><div class="line"><div class="tools">${['Решить','На контроле','Закрыто'].map((l,i)=>pick('lane:'+i,l+' · '+[todo.length,a.length,all().length-todo.length-a.length][i],lane===i)).join('')}</div>${!lane&&todo.length?btn('batch','Выбрать несколько','link',disabled):''}</div>
  ${lines([todo,a,all().filter(t=>!['open','booked','sent','staff'].includes(t.status))][lane].map(t=>row(t.g,{...t,action:label(t),reason:t.status==='open'?t.reason:status[t.status]})),'Очередь пуста')}</section>`+
  (queue().length?card('Запросы из поездок · '+review.length+' на проверку',queue().slice().reverse().map(r=>stat(btn('case23:'+r.gid,people[r.gid].name+' · '+title23[r.kind],'link','data-order="'+r.number+'"'),states23[r.status])).join('')):'')+
  card('Обещания перед встречей · '+unattended.length,`<p>Повторные гости сегодняшнего заезда. Проверяю пожелания, записанные отелем.</p>`+unattended.slice(0,4).map(g=>stat(record25(g,s).promise,btn('locate:'+g.id,g.name+' →','link'))).join('')+btn('promises','Весь список','link'))+
  card('Хронология смены',history())
 }
 function ledgerView25(){
  const a=ledger25(s,all(),pol)
  const labels={free:'бесплатно',open:'открыто',staff:'у сотрудника',sent:'ждём ответа',declined:'отказ',withdrawn:'отозвано',booked:'ожидает оплаты',paid:'оплачено',done:'выполнено',closed:'закрыто',review:'на проверке',quote:'предложено',empty:'нет вариантов'}
  return '<details class="offer22"><summary>Кошелёк и проводки · '+a.rows.length+'</summary>'+stat('Автономно за один заказ',Number.isFinite(a.limit)?rub(a.limit):'Без лимита')+stat('План расходов 8ty на запросы',rub(a.budget))+stat('Остаток плана',rub(a.available))+'<p>План расходов для сравнения. Каждый запрос Connect стоит 4 ₽ даже при отказе. Комиссия 8% только с внешних оплат через Connect. Для остальных заказов комиссия нулевая. Все операции смоделированы.</p>'+a.rows.map(r=>'<details><summary>'+esc(r.ref)+' · '+esc(labels[r.status]||r.status)+'</summary>'+stat('Отелю / маржа',rub(r.paid)+' / '+rub(r.margin))+stat('Ждём отелю',rub(r.pending))+stat('Партнёру',rub(r.partner))+stat('8ty · комиссия минус запросы',rub(r.fee)+' − '+rub(r.spend)+' = '+rub(r.fee-r.spend))+'</details>').join('')+'</details>'
 }
 function valueView23(){
  const v=money(),e=eco(),m=e.margin+v.margin
  return `<div class="cards23">${[['Гостю',v.guestSaved?rub(v.guestSaved):v.success+' из '+queue().filter(a=>a.status!=='closed').length,v.guestSaved?'Экономия к доступной цене отеля':'Выполнено запросов · экономия 0 ₽'],['Отелю',rub(m),'Маржа услуг и решений смены'],['8ty',rub(v.commission-v.spend),'Комиссия за вычетом запросов Connect']].map(([l,x,d])=>`<section><h3>${l}</h3><strong>${x}</strong><small>${d}</small></section>`).join('')}</div>
  ${live?flight24():''}${impact24()}${ledgerView25()}<div class="pair">${card('Деньги отеля',stat('Оплачено за услуги',rub(e.paid+v.direct))+stat('Себестоимость',rub(e.variable+v.cost))+stat('Расходы на решения',rub(e.expense))+stat('Ожидается оплата',rub(e.pending+v.pending))+stat('Оплачено партнёрам',rub(e.partner+v.partner))+'<small>Выручка за проживание сюда не входит. Дополнительный эффект отеля относительно продаж без агента пока не измерен.</small>')}
  ${card('Вклад агента',stat('Сэкономлено времени',minutes()+' мин')+stat('Через Connect выполнено',v.success)+stat('В том числе без сотрудника',v.automatic)+stat('Комиссия 8ty · модель 8%',rub(v.commission))+stat('Запросы по 4 ₽',rub(v.spend))+stat('Вошли после показа плана',v.enrolled)+btn('log','Сверить действия →','link'))}</div>
  <p class="note">Демо. Экономия гостя считается для выполненных заказов относительно доступной цены отеля при выборе. Комиссия применяется только к оплаченным внешним заказам из новых запросов. Стоимость модели и постоянные расходы не включены.</p>`+
  (queue().length?card('Сделки по запросам',queue().map(r=>stat(btn('case23:'+r.gid,people[r.gid].name+' · № '+r.number,'link','data-order="'+r.number+'"'),states23[r.status]+(r.status==='paid'?' · '+rub(r.chosen.price):''))).join('')):'')+
  `<div class="line pad"><h2>Аналитика Чепоша</h2>${btn('segments','Сегменты →','link')}</div>`+insightsView25()+dashboard()
 }
 function redrawList(){
  const a=el('#results'),b=el('#passport23')
  if(a&&b){a.innerHTML=guestList23();b.innerHTML=passport23(people[selected]);for(const bt of root.querySelectorAll('[data-a^="view:"]'))bt.setAttribute('aria-pressed',String(bt.dataset.a==='view:'+view))}
 }
 function setView(v){
  view=v;filter=({arrive:1,in:2,later:3,past:4,back:5,exit:6,nobot:7,pledge:8,agent:9,extend:10,return:11})[v]||0
  q='';limit=12;selected=-1;detail='now';tab=0;scroll25=0;draw()
  if(el('#results'))el('#results').scrollTop=0
  if(matchMedia('(max-width:790px)').matches)el('#list')?.scrollIntoView()
 }
 function send23(type,gid,fields={}){
  const next=transact23(s,people,pol,{type,id:gid,version:s.version,...fields})
  if(next===s)return false
  s=run25(shift24(next,people,pol),people,pol);opts.save(s);return true
 }

 function personal(g){
  const k=signal(g),action=({ready:btn('showPlan','Показать план на стойке','primary',disabled),shown:btn('join','Гость согласился и вошёл','primary',disabled),connected:btn('trip','Открыть план гостя','link'),skip:'Сначала решаем открытые вопросы и проверяем согласие.'})[k]
  return card(k==='connected'?'Персональный агент подключён':'Приглашение в 8ty',`<p>${promise22(g)}.</p><div>${action}</div><small>Сценарий на стойке. Без рассылки и доступа к личной памяти.</small>`)
 }
 function offersView(g,ts){
  const offers=compare22(g,s,pol,all())
  if(!offers.length)return card('8ty Connect','<p>Предложение отложено. Проверяю согласие, статус визита, открытые обращения и дубли.</p>')
  return card('Варианты для гостя',`<small>Оценки модели · одинаковый состав услуги</small>`+offers.map((a,i)=>`<details class="offer22" ${i?'':'open'}><summary>${a.name} · ${rub(a.win.price)}</summary>
  <p>${a.why}. ${a.explanation}.</p>
  ${a.candidates.map(p=>stat(p.name+'<small>'+p.time+' мин дополнительно</small>',rub(p.price))).join('')}
  <p><b>${a.win.name}</b> · отклик ${a.probability}%</p><small>К цене добавляю ${a.weight} ₽ за минуту удобства при сравнении. Комиссии исключены. ${a.history} исходов в этой смене.</small>
  ${btn('offer:'+i,'Предложить через 8ty','link',disabled)}</details>`).join('')+`<small>Модель · приоритет гостя определяет личный агент. Connect сравнивает доступные предложения. Отель видит только результат выбора.</small>`)
 }
 function ledger(g){
  const e=eco(g),v=money(g)
  return card(g?'Ценность гостя':'Экономика смены',stat('Оплачено отелю за услуги',rub(e.paid+v.direct))+stat('В том числе через новые запросы',rub(v.direct))+stat('Из них автозаказы смены',rub(e.auto))+stat('Переменные расходы',rub(e.variable+v.cost))+stat('Решения за счёт отеля',rub(e.expense))+stat('Маржа',rub(e.margin+v.margin))+stat('Заказано без оплаты',rub(e.pending+v.pending))+stat('Оплачено партнёрам отдельно',rub(e.partner+v.partner))+(g?stat('Текущая бронь · стоимость',rub(g.price))+stat('Прошлые визиты',rub(g.previous))+stat('Шанс возврата за год · модель',Math.round(100*e.returns)+'%')+stat('Ожидаемая будущая маржа',rub(e.forecast))+stat('LTV · оценка на год',rub(e.ltv+v.margin)):'')+
  `<details><summary>Как посчитано</summary><p>Доход отеля учитывается один раз после оказания услуги и оплаты. Для новых запросов использую себестоимость предложения. Для остальных услуг расходы от цены в модели — 12% для раннего заезда, 40% для завтрака, 75% для трансфера, 35% для прочих услуг. Дополнительные расходы вычитаю после исполнения. Внешние платежи и сэкономленные минуты отдельно.</p>${g?'<p>LTV складывается из 55% стоимости завершённых визитов, маржи услуг и одного возможного повторного визита с учётом шанса возврата. Шанс зависит от повторов, сезона, отзыва и нерешённой жалобы. Это гипотеза, без калибровки на реальных гостях.</p>':''}</details>`)
 }
 function chronology(g){
  const m=record25(g,s)
  const records=m.history.map((a,i)=>stat(a.date+' · '+a.detail+'<small>'+a.result+'</small><small>'+a.feedback+' · запись отеля</small>',rub(g.previous/(g.visits-1)))).join('')
  return card('История отношений','<small>Модель · суммы прошлых визитов распределены поровну</small>'+
  (m.history.length?'<div class="memory24"><small>Как прошлый визит изменил план</small><strong>'+m.promise+'</strong><p>'+m.wish+'</p>'+btn('correct25:'+g.id,m.ignored?'Гость снова подтвердил просьбу':'Гость снял прошлую просьбу','ghost',disabled)+'</div>':'')+
  '<div class="timeline22">'+history(g)+stat((g.kind==='past'?'Завершено':'Бронь')+' · '+day(g.start)+' — '+day(g.end),rub(g.price))+(g.review?stat('Оценка',g.review+'/5'):'')+records+stat('Первый контакт · '+(m.history.length?m.history.at(-1).date:day(Math.min(0,g.start)-5)),'Сайт отеля')+'</div>')
 }
 function guestSide25(g){
  const list=shared25(s,people,pol,g.id)
  return card('В поездке · вид гостя','<small>Предпросмотр 8ty · демо</small>'+(!list.length?'<p>Запросов через Connect пока нет.</p>':'')+list.slice().reverse().map(j=>{
   const attrs=disabled+' data-order="'+j.number+'"'
   return '<div class="box"><h3>'+j.title+'</h3><p>'+(j.waiting?'Поставщик отказал. Списаний нет. ':'')+(j.status==='paid'&&!j.selected?.price?'Выполнено бесплатно':states23[j.status])+'</p>'+
    (j.selected?'<strong>'+esc(j.selected.name)+' · '+rub(j.selected.price)+'</strong>':'')+
    (j.receipt?'<p>Подтверждение '+esc(j.receipt)+'</p>':'')+
    j.choices.map(o=>'<p>'+esc(o.name)+' · +'+o.minutes+' мин</p>'+btn('choose23:'+g.id,'Выбрать за '+rub(o.price),'ghost',attrs+' data-provider="'+o.key+'"')).join('')+
    (['quote','empty','review'].includes(j.status)?btn('cancel23:'+g.id,'Отказаться','link',attrs):'')+'</div>'
  }).join('')+btn('guest:'+g.id,'Вернуться в отель','link'))
 }
 function exchange(g,ts){
  return card('Путь решения · демо',btn('viewGuest25:'+g.id,'Глазами гостя','link')+`<div class="timeline22">${stat('Личный агент',signal(g)==='connected'?'В поездке':'Предпросмотр')}${stat('8ty Connect',ts.some(t=>t.service)?'Вариант выбран':'Проверка вариантов')}${stat('Агент отеля',ts.some(t=>t.status==='open')?'Нужно решение':'Ведёт план')}</div>`+
   ts.filter(t=>!['privacy','gift'].includes(t.key)).map(t=>`<div class="box">${label(t)}<small>${status[t.status]} ${t.price?'· '+rub(t.price):''}</small>${t.status==='sent'?(t.key==='early'&&s.tick?'Срок предложения истёк':act(t,'approve','Принять','primary'))+act(t,'refuse','Отказаться'):''}</div>`).join('')+btn('guest:'+g.id,'Вернуться в профиль','link'))
 }

 function insightsView25(){
  const groups=insights25(s),first=groups[0],x=data.pms25
  const pms=x?'<details class="offer22"><summary>Брони Чепоша · 27 декабря, 18:25 МСК</summary>'+stat('Подтверждено',x[1]+' из '+x[0])+stat('Сумма броней',rub(x[2]))+stat('Оплачено по PMS',rub(x[3]))+stat('Доля оплаты',(100*x[3]/x[2]).toFixed(1).replace('.',',')+'%')+'<p>Срез владельца на 27 декабря 2026 года, включая будущие заезды. События отмен отсутствуют. Недели создания 42–49 неполные. Суммы броней не входят в эффект агента.</p></details>':''
  if(!first)return pms+'<p>Для разбора спроса создайте первый запрос гостя.</p>'
  const tip=first.shortage?'Нет подходящего предложения. Проверьте цену, ограничения и доступность.':first.rerouted?'Был отказ поставщика. Проверьте запасной вариант до следующей смены.':'Наблюдаю за исполнением. Пока нет сигнала для замены поставщика.'
  return '<details class="offer22"><summary>Спрос и отказы · '+title23[first.kind]+'</summary><p>'+tip+'</p>'+groups.map(b=>stat(title23[b.kind]+' · всего '+b.total,'Выполнено '+b.fulfilled+' · открыто '+b.pending+' · закрыто без заказа '+b.lost)+'<small>Без вариантов сейчас · '+b.shortage+' / С отказом поставщика за смену · '+b.rerouted+'</small>').join('')+'<p>Отказ поставщика может завершиться успешной заменой. При малой выборке показываем количество случаев. Причинный эффект требует контрольной группы.</p></details>'+pms
 }
 function dashboard(){
  const total=data.days.reduce((a,b)=>a+b[0],0),inBot=data.days.reduce((a,b)=>a+b[2],0)
  const bar=(label,n,d)=>`<div class="line"><span>${label}</span><b>${n} из ${d} · ${d?(100*n/d).toLocaleString('ru-RU',{maximumFractionDigits:1})+'%':'—'}</b></div><div class="bar"><i style="width:${d?n*100/d:0}%"></i></div>`
  const a=data.bot,past=people.filter(g=>g.review)
  return btn('invite','Проверить персональные приглашения →','link')+card('Заезды · 28 декабря — 3 января',`<p>Брони · ${total} · ${inBot} в боте. Выберите день, чтобы проверить распределение.</p><div class="series">${data.days.map(([n,,b],i)=>btn('day:'+i,`${n}<i style="height:${Math.max(3,120*n/Math.max(...data.days.map(a=>a[0])))}px"></i><small>${day(i)}</small>`)).join('')}</div><div class="note">${data.real?'Данные админки Чепоша · 28.12.2026':'Учебная неделя'}</div>`)+
  (a?`<div class="pair">${card('Как используют 8ty',`<p>Аналитика бота · за всё время</p>${bar('Вошли',a.activated,a.base)+bar('Написали',a.dialog,a.activated)+bar('Признак покупки',a.buyersClassified,a.dialog)}<small>Покупатель в диалоге требует сверки с платежами.</small>`)}
  ${card('Обращения · '+a.requests,`<p>Участие сотрудника</p>${bar('Закрыл бот',a.bot,a.requests)+bar('Сотрудник',a.staff,a.requests)}${stat('Инвайты · отдельный реестр',data.invites.join(' из '))}<small>Разные выборки. Не складываем активации.</small>`)}</div>`:'')+
  (data.sales?card('Что заказывают в диалогах',`<p>25 обращений с признаком продажи · без подтверждения оплаты</p>${data.sales.map(([title,n])=>bar(title,n,25)).join('')}`)+card('Telegram · от приветствия до входа',`<p>Отдельная выборка за весь период</p>${bar('Отправлено',104,2024)+bar('Прочитано',70,104)+bar('Ответили',51,70)+bar('Вошли из ответивших',33,51)}<small>112 не найдены в Telegram, 3 ошибки или ограничения приватности.</small>`):'')+
  card('Смена · модель',`<div class="metrics">${metric('Повторные визиты',Math.round(100*people.filter(g=>g.visits>1).length/people.length)+'%')}${metric('Оценка · '+past.length+' ответов',past.length?(past.reduce((a,g)=>a+g.review,0)/past.length).toFixed(1)+'/5':'—')}${metric('Оплачено за услуги',rub(earned()))}${metric('Время команды',minutes()+' мин')}</div>${stat('В среднем за проживание в выборке',rub(Math.round(people.reduce((a,g)=>a+g.price,0)/people.length)))}${stat('Расходы по принятым решениям',rub(all().filter(t=>t.status==='done').reduce((a,t)=>a+t.cost,0)))}${btn('log','Проверить журнал →','link')}`)+
  (data.finance?card('Бронирования Чепоша',`<p>Срез PMS · 27.12.2026, 18:25 МСК</p>${data.finance.map(a=>stat(...a)).join('')}<small>В данных есть пропуски вебхуков и нет статусов отмен. Оборот броней не равен выручке отеля или вкладу агента.</small>`):'')
 }

 const act=(t,k,l,c='ghost')=>btn(k+':'+t.id,l,c,disabled)
 const label=t=>t.title||t.action
 const decision=t=>`<div class="box">${flag(status[t.status],t.status==='open'?'amber':'green')} <small class="pad">${t.why} · ${t.by||t.reason}</small><h3>${label(t)}</h3>${t.status==='open'?'<p class="insight22">'+insight22(t,s)[1]+'</p><small>Контроль · '+insight22(t,s)[2]+'</small>':''}
 ${t.price?stat('Цена для гостя',rub(t.price)):t.cost?stat('Расход отеля',rub(t.cost)):''}
 <div class="choices pad">${t.status==='open'?(!t.hidden?act(t,'agree',t.key==='early'||t.key==='ride'||t.key==='move'||t.key==='wait'?'Предложить гостю':'Утвердить','primary')+(t.alt?act(t,'alt',t.alt):''):'')+act(t,'hand','Поручить сотруднику','link'):t.status==='staff'?act(t,'finish','Задача выполнена','primary'):t.status==='sent'?(t.key==='early'&&s.tick?'Срок предложения истёк':act(t,'approve','Гость согласился','primary'))+act(t,'refuse','Отказался'):t.status==='booked'?act(t,'pay','Оказано и оплачено','primary')+act(t,'refuse','Отменить заказ'):''}</div>
 <small>Демо · ${t.status==='open'?'Действие ждёт решения.':'Изменения только в сценарии.'}</small></div>`
 function history(g){
  return lines(s.events.filter(e=>!g||e.guest===g.id).map(e=>`<div class="stat"><div>${esc(e.text)}<small>${e.guest!=null?people[e.guest].name+' · ':''}${e.kind==='auto'?'8ty':e.kind==='result'?'Демо-ответ':e.kind==='review'?'Пересмотр':e.kind==='journey'?'8ty Connect':'Управляющий'} · ${byTime[e.at]}</small></div>${e.value?'<b>'+rub(e.value)+'</b>':e.guest!=null&&!g?btn('guest:'+e.guest,'Профиль','link'):''}</div>`),'Пока только бронь')
 }
 function profile(g){
  const ts=all().filter(t=>t.g.id===g.id),promo=allowed25(g,s)&&!s.off[g.id]
  const paid=ts.filter(t=>t.status==='paid').reduce((n,t)=>n+t.price,0)
  
  const info=ts.sort((a,b)=>Number(b.status==='open')-Number(a.status==='open')).map(decision).join('')||'<p>Нерешённых вопросов нет.</p>'
  const plan=stat('Заезд · '+day(g.start),g.kind==='in'||g.kind==='past'?'Заселён ранее':'Ожидается')+ts.filter(t=>!['declined','withdrawn'].includes(t.status)).map(t=>stat(label(t),status[t.status])).join('')+stat('Выезд · '+day(g.end),g.kind==='past'?'Завершён':'До 12:00')
  return card('',who(g)+`<p>${g.cat} · ${day(g.start)} — ${day(g.end)}</p>${flag('Визит '+g.visits)} ${flag(signal(g)==='connected'?'В 8ty':'Без входа')} ${flag(promo?'Промо разрешено':'Без промо',promo?'green':'amber')}<div class="choices pad">${(!active23(g)&&g.kind!=='past'?btn('new23:'+g.id,'Запрос гостя','ghost',disabled):'')+btn('askguest','Обсудить с 8ty','link')}${btn('trip','План гостя →','link')}</div><small>Профиль и история смоделированы. Память личного агента недоступна.</small>`)+
   `<div class="tabs">${['Обзор','Поездка','История','Ценность'].map((l,i)=>pick('sub:'+i,l,i===sub)).join('')}</div>`+
   (sub===0?portraitCard25(g):'')+(sub===1?card('План поездки',plan)+renderCase23(g):sub===2?chronology(g):sub===3?ledger(g):
   card('Решения 8ty',info)+(g.kind==='past'?'':card('Обещание гостю','<p>'+(['past','in'].includes(g.kind)?'Проверить пожелания по проживанию':record25(g,s).promise)+'</p>'+(s.promises23?.[id]?flag('Проверено','green'):btn('promise23:'+id,'Подтвердить проверку','link',disabled))))+renderCase23(g)+card('Что известно отелю',`<p>${g.family?'Путешествует с семьёй':'Размещение для двоих'}<small>Бронь · ${day(g.start)} · подтверждено</small></p>${g.spa?'<p>Интерес к SPA<small>Диалог · 12 декабря · гипотеза</small></p>':''}${g.breakfast?'<p>Хочет завтрак в номер<small>Пожелание при бронировании · 21 декабря · подтверждено</small></p>':''}${g.winter?'<p>Приезжал прошлой зимой<small>История PMS · февраль 2026 · подтверждено</small></p>':''}${promo?btn('block:'+g.id,'Смоделировать отказ от промо','link',disabled):'<small>Коммерческие сообщения исключены.</small>'}`)+
   offersView(g,ts)+personal(g))
 }
 function modal(){
  const g=people[id],ts=all().filter(t=>t.g.id===id)
  const eligible=matches().filter(g=>eligible21(g,s))
  const batch=issues().filter(t=>!t.hidden&&t.key!=='privacy')
  switch(panel){
   case 'work25':return work25(true)
   case 'input25':return simulate25()
   case 'resolve25':{const t=all().find(t=>t.id===task25);return t?who(t.g)+decision(t)+btn('guest:'+t.g.id,'Профиль гостя →','link'):'Решение больше не требуется'}
   case 'decisions25':return card('Решения управляющего',brief25(s,people,pol).queue.map(a=>a.g?row(a.g,a):stat(title23[a.kind],btn('case23:'+a.gid,people[a.gid].name+' →','link','data-order="'+a.number+'"'))).join('')||'Все решения приняты')
   case 'guest':return profile(g)
   case 'case23':return who(g)+renderCase23(g,orderView)+btn('guest:'+id,'Профиль гостя →','link')
   case 'new23':return createCase23(g)
   case 'promises':return card('Обещания перед встречей',lines(people.filter(p=>p.kind==='arrival'&&p.visits>1&&!s.promises23?.[p.id]).map(p=>stat(memory23(p).promise,btn('locate:'+p.id,p.name+' →','link')))))
   case 'segments':return card('Сегменты',s.draft.length?btn('saved','Аудитория · '+s.draft.length,'link'):'')+segments.map(([title,f,desc],i)=>btn('seg:'+i,'<h3>'+title+'</h3><b>'+people.filter(g=>match21(g,f,s)).length+' ↗</b><small>'+desc+'</small>','segment card')).join('')
   case 'economy':return ledger()+card('Сверка',history())
   case 'invite':{const f=funnel25(s,people,all());const a=people.filter(p=>p.kind==='arrival'&&['ready','shown'].includes(signal(p)));return card('На стойке · '+a.length,'<p>Только заезд сегодня, без входа, с согласием, без открытых проблем. Приглашение можно показать в профиле. Демо · без отправки.</p>'+stat('Уже в 8ty до встречи',f.base+' из '+f.total)+stat('Можно показать / ждём решения',f.ready+' / '+f.wait)+stat('Пропустить',f.blocked)+stat('Вошли после показа сегодня',f.shown?f.joined+' из '+f.shown+' · '+f.rate+'%':'Показов пока нет')+'<details><summary>Что дали подключения</summary>'+stat('Оплатили через Connect',f.buyers)+stat('Маржа отеля',rub(f.margin))+stat('Комиссия 8ty до расходов',rub(f.commission))+'<p>Только новые заказы после входа у заезжающих сегодня. Связь с приглашением не доказывает прирост. Массовые приглашения выключены.</p></details>'+lines(a.map(p=>row(p))))}
   case 'ask':case 'askguest':return card(panel==='ask'?'Разбор смены':g.name+' · разбор',`<p>Спросите про гостя, решения и маржу. Можно задать лимит смены. ${window.manager20?'Локальная модель для открытых вопросов.':'Ответы по сценариям демо.'}</p>`+
   chat.map(([x,y])=>`<div class="bubble">${esc(x)}</div><p class="agentAnswer">${esc(y)}</p>`).join('')+document25(result25)+(proposal!=null?btn('limit','Применить лимит '+rub(proposal),'primary',disabled):'')+(scope!=null?btn('guest:'+scope,'Профиль · '+people[scope].name,'link'):'')+`<form class="search"><input maxlength="240" aria-label="Спросить агента" placeholder="Что сделать первым?"><button class="primary" type="submit">↑</button></form><div class="tools">${['Что срочно?','Что с Анной?','Почему так?','Альтернатива','Сколько заработали?','Что агент сделал сам?',...(panel==='askguest'?['Что предложить?']:[])].map((x,i)=>btn('question:'+i,x)).join('')}</div>`+
   (panel==='askguest'?btn('guest:'+id,'К решениям гостя →','link'):issues()[0]?btn('guest:'+issues()[0].g.id,'Открыть приоритет →','link'):''))
   case 'source':return card('Границы данных',`<p>${data.real?'Источник — «Гости & Брони» и «Конверсия & Боты» Чепоша. Срез на 28 декабря 2026. Смена и аналитика используют агрегаты.':'Пример без подключения к PMS.'}</p><p>Заезды, проживание и выезды могут пересекаться. Их нельзя складывать для подсчёта уникальных людей.</p><p>Реестр ниже — демонстрационные профили с условными номерами, визитами, предпочтениями и ценами. Действия не меняют PMS, сообщения не отправляются.</p>`+btn('analytics','Открыть аналитику','primary'))
   case 'log':return card('Журнал смены',stat('Время по нормативам',minutes()+' мин')+stat('Оплачено в модели',rub(earned()))+history())
   case 'viewGuest25':return guestSide25(g)
   case 'trip':return exchange(g,ts)+renderCase23(g)
   case 'rules':return card('Самостоятельность агента',`<p>Уровень L${pol.mode} · лимит услуги ${rub(Math.min(pol.limit,context22(s).limit))}. ${pol.stop?'Автоматизация остановлена в «Операциях».':''}</p>`+stat('L1','Ответы по каталогу')+stat('L2','Решает управляющий')+stat('L3','Подтверждённые заказы в лимите')+`<p>Доплаты и переселение требуют согласия. Отказ от промо действует даже на паузе.</p><div class="choices">${btn('pause',s.pause?'Возобновить':'Пауза агента','ghost',disabled)}${btn('toggle',s.auto?'Только с проверкой':'Разрешить по правилам','ghost',disabled)}${opts.nav?btn('nav:8','Полномочия →','link'):''}${btn('reset','Сбросить демо','link',disabled)}</div>`)
   case 'batch':return card('Согласовать выборочно',`<p>Отметьте решения. Платные услуги потребуют ответа гостя. Скрытые позиции передаются сотруднику отдельно.</p>`+lines(batch.map(t=>`<label class="stat"><input type="checkbox" value="${t.id}"><span>${t.g.name} · ${t.action}<small>${t.price?'Цена '+rub(t.price):'Расход '+rub(t.cost)}</small></span></label>`))+`<p id="cost">Ничего не выбрано</p>`+btn('commit','Согласовать выбранные','primary','disabled'))
   case 'audience':return card('Кого можно вернуть',`<p>Из ${matches().length} выбрано ${eligible.length}. Только выехавшие с согласием, без январской брони. Рассылка отключена.</p>`+btn('draft','Сохранить аудиторию','primary',disabled)+eligible.map(g=>row(g)).join(''))
   case 'saved':return card('Черновик · '+s.draft.length,`<p>Сохранены только разрешённые профили. Новые отказы исключат гостя автоматически.</p>`+(opts.nav?btn('nav:12','Перейти в привлечение','primary'):'')+s.draft.map(k=>row(people[k])).join(''))
   case 'reset':return card('Повторить смену?',`<p>Будут сброшены только решения и аудитория этой демонстрации.</p>`+btn('restart','Сбросить сценарий','primary',disabled))
   case 'day':return card('Заезд · '+day(sub),stat('Брони',data.days[sub][0])+stat('Оплачено',data.days[sub][1]??'Нет данных')+stat('В боте',data.days[sub][2])+`<p>Профили для демонстрации</p>`+people.filter(g=>g.start===sub).map(g=>row(g)).join(''))
  }
 }

 root.innerHTML='<style>'+".brief25{background:linear-gradient(112deg,#f9faff,#edf2ff);border:1px solid #dfe5f5;border-radius:22px;padding:12px 22px 18px}.top25,.main25,.priority25{display:flex;align-items:center;gap:12px}.top25{font-size:14px;color:#403eb5;font-weight:550;gap:7px}.top25>div{margin-left:auto}.main25{justify-content:space-between;margin:9px 0 20px}.main25 h2,.money25 strong{font-size:clamp(22px,2vw,29px);font-weight:600;letter-spacing:-.04em}.brief25 p{color:#454b62;margin:4px 0 0}.money25{background:none;text-align:right;padding:0;white-space:normal;color:#146959}.money25 small{color:#4b546b;font-size:14px}.priority25{border-radius:15px;background:white;padding:14px 18px}.priority25>div{flex:1}.priority25 strong{font-size:17px}.priority25 p{font-size:14px}.priority25 .primary{order:3}.brief25 button:focus-visible{outline:3px solid #5956ed}.brief25 .orb{display:block;flex-shrink:0}@media(max-width:790px){.main25,.priority25,.top25{flex-wrap:wrap}.brief25{padding:10px 14px 14px}.main25{margin:4px 0 12px}.money25{text-align:left}.priority25{padding:12px;gap:6px;justify-content:space-between}.priority25>div{flex-basis:100%}.priority25 .primary{order:0}.top25>div{margin:0}.top25 button{padding:3px 6px}.main25 h2{line-height:1.2}.brief25 p{font-size:14px}.money25 small{font-size:13px}}"+"#passport23>.line:first-child{flex-wrap:wrap}#passport23>.line .tools{flex-wrap:wrap;gap:3px}#passport23 .tools button{padding-inline:9px}.desk23 button:focus-visible{outline:2px solid #4441db;outline-offset:-2px}.wrap .book23 .search:focus-within{box-shadow:0 0 0 2px #5856dc}"+".portrait25{padding:16px;background:#eef2ff;border-radius:16px;margin:12px 0}.portrait25 h3{margin:5px 0;font-size:19px}.portrait25 p{margin:5px 0;color:#404954}.portrait25 summary{cursor:pointer;color:#3934cb;font-size:14px}.portrait25 .stat{flex-wrap:wrap;overflow-wrap:anywhere}.portrait25 .stat>*{max-width:100%}"+style21+style22+style23+"@media(min-width:791px){.caption23{padding:16px 24px}.caption23 p{margin:5px 0 10px;max-width:65ch}.caption23 .kicker{margin-bottom:5px}.track24 .rail24{margin:2px 0}.track24 .path24{padding:8px 14px}.track24 .line button{min-height:34px}.mast23{margin-bottom:12px}}.memory24 details{margin-top:8px;font-size:13px;color:#363cc4}.memory24 summary{cursor:pointer}.memory24 .tools{flex-wrap:wrap}.track24,.memory24{background:white;border:1px solid #e6e9f1;border-radius:20px;padding:14px 20px;margin-top:14px}.rail24{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:6px 0}.path24,.memory24{background:#f4f6fb;border:0;text-align:left;border-radius:14px;padding:14px 16px;white-space:normal;display:block}.path24 strong,.memory24 strong{display:block;font-size:17px;font-weight:600;line-height:1.35;margin:5px 0}.path24:hover{background:#edf0ff}.track24 p,.memory24 p{font-size:14px;margin:8px 0 0}.memory24 p{margin-bottom:6px}.delta24 .line strong{font-size:30px;color:#186659}.bar24{display:grid;grid-template-columns:92px 1fr 88px;gap:10px;align-items:center;font-size:14px;margin:16px 0}.bar24 div{background:#f0f3f9;height:12px;border-radius:8px}.bar24 i{display:block;height:100%;background:#4343ed;border-radius:8px}.bar24+.bar24 i{background:#a9b5d3}.bar24 b{text-align:right}.delta24 details{margin:18px 0 0}.delta24 summary{cursor:pointer;color:#393bd4}.delta24 .tools{flex-wrap:wrap;margin-bottom:8px}@media(max-width:650px){.track24{padding:10px 12px}.rail24{grid-template-columns:1fr;gap:6px}.path24{padding:9px 12px}.track24 .line,.delta24 .line{flex-wrap:wrap}.bar24{grid-template-columns:80px 1fr 66px}.path24 strong{font-size:16px}}"+'</style><div class="wrap"></div><dialog aria-label="Гости · детали"></dialog>'
 const el=k=>root.querySelector(k),dialog=el('dialog')
 function draw(){
  const prev=el('#results')?.scrollTop
  if(prev!=null&&tab!==0)scroll25=prev
  el('.wrap').innerHTML=head23()+(tab===0?directory23():tab===1?team23():valueView23())+
  `<p class="note">Срез PMS и модельные профили показаны раздельно. Действия и платежи симулируются. ${opts.nav?'':'Локально в этом браузере.'}</p>`+(opts.nav?`<div class="tools">${btn('nav:11','Приглашения в операциях')}${btn('nav:2','Заявки')}${btn('nav:1','Cowork')}${btn('nav:8','Полномочия')}</div>`:'')
  if(el('#results'))el('#results').scrollTop=prev??scroll25
  if(panel)show(panel,true)
 }
 function show(key,keep=false){
  if(panel==='guest'&&key!=='guest')back25={id,sub,y:dialog.scrollTop}
  if(key==='guest')back25=null
  panel=key
  const y=dialog.scrollTop
  dialog.innerHTML=`<div class="top line">${back25?btn('return25','← '+people[back25.id].name,'link'):''}<strong>8ty · ${key==='day'?'Заезды':'Гости'}</strong>${btn('close','Закрыть ×','ghost')}</div><div class="content">${modal()}</div>`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=keep?y:0
 }
 const close=()=>{back25=null;panel='';dialog.close()}
 dialog.oncancel=()=>{back25=null;panel=''}
 function update(type,details={}){
  const next=change21(s,people,pol,{type,version:s.version,...details})
  const refreshed=next!==s||type==='init'?run25(shift24(next,people,pol),people,pol):next
  if(refreshed!==s){s=refreshed;opts.save(s)}
  draw()
 }
async function query(text){
  if(waiting||!text.trim())return
  const x=text.toLowerCase().replace(/ё/g,'е').replace(/(\d)\s+(?=\d{3})/g,'$1')
  const limit=x.match(/(?:лимит(?: до)?|не больше|не выше|не дороже)\s*(\d+)\s*(тыс|к\b)?/)
  const byName=people.find(g=>x.includes(g.code.toLowerCase()))||people.find(g=>g.kind==='in'&&g.unit===Number(x.match(/№\s*(\d+)/)?.[1]))
  const hint=people.filter(g=>x.split(/[^а-я]+/).some(w=>w.startsWith(g.name.split(' ')[0].slice(0,-1).toLowerCase()))&&g.name.split(' ')[0].length>=4)
  const relevant=hint.filter(g=>journeys(g).length||all().some(t=>t.g.id===g.id))
  if(byName)scope=byName.id
  else if(relevant.length===1)scope=relevant[0].id
  else if(panel==='askguest'&&scope==null)scope=id
  proposal=null
  if(/переда.*смен|сводк|вся смена|по отелю|сбрось|кто сроч/.test(x))scope=null
  if(/водител|аэропорт/.test(x)&&scope==null)scope=pilot24().find(a=>a.kind==='ride')?.gid??null
  const g=people[scope],ts=all().filter(t=>!g||t.g.id===g.id).sort((a,b)=>rank22(b,s)-rank22(a,s))
  const t=ts.find(t=>t.status==='open')||ts.find(t=>['booked','sent'].includes(t.status))||ts.find(t=>t.key==='delay')||ts[0]
  const e={...eco(g)},v=money(g);e.paid+=v.direct;e.margin+=v.margin;e.variable+=v.cost;e.partner+=v.partner;e.pending+=v.pending;if(g)e.ltv+=v.margin
  const actions=ts.filter(t=>t.by==='8ty')
  const focus=t?insight22(t,s):[]
  const o=g?compare22(g,s,pol,all()):[]
  const prefix=g?g.name+' · ':''
  const context={profile:g?memory24(g,s,people).signals:null,impact:delta24(s,share24),connect:queue().filter(a=>!g||a.gid===g.id).slice(-8).map(a=>[title23[a.kind],states23[a.status],a.chosen?.name,a.chosen?.price]),shift:byTime[s.tick+(s.evening25||0)],scope:g?.code||'смена',conditions:context22(s),level:pol.mode,cap:Math.min(pol.limit,context22(s).limit),economics:e,decisions:ts.map(t=>[t.why,t.action,status[t.status],t.reason]),offers:o}
  const last=g?journeys(g).at(-1):null
  const answer=(!byName&&relevant.length>1?'Уточните код брони — '+relevant.map(g=>g.name+' '+g.code).join(', '):talk24(x,g))??(last&&/заказ|статус|что с |трансфер|поставщик|почему/.test(x)?title23[last.kind]+' · '+states23[last.status]+'. '+last.trail.at(-1).text:/кого встрет|пригла/.test(x)?'На стойке можно предложить план для '+people.filter(p=>p.kind==='arrival'&&signal(p)==='ready').length+' гостей. Автоматической рассылки нет.':/обещан/.test(x)?(g?record25(g,s).promise:'Перед встречей осталось проверить обещания для '+people.filter(p=>p.kind==='arrival'&&p.visits>1&&!s.promises23?.[p.id]).length+' повторных гостей.'):limit?((proposal=+limit[1]*(limit[2]?1000:1))>pol.limit?(proposal=null,'Максимум по полномочиям — '+rub(pol.limit)+'. Для повышения измените полномочия.'):'Лимит '+rub(proposal)+'. Открытых действий дороже лимита — '+ts.filter(t=>t.status==='open'&&t.price>proposal).length+'. Применю только после подтверждения. Существующие заказы сохраню.'):
   /марж|доход|выруч|оплат|заработ|ценност|прибыл|ltv/.test(x)?'Оплачено отелю '+rub(e.paid)+', расходы '+rub(e.variable+e.expense)+', маржа '+rub(e.margin)+'. Ждём оплату '+rub(e.pending)+'. Внешние платежи '+rub(e.partner)+'. '+(g?'Оценка LTV '+rub(e.ltv)+'.':''):
   /сам|выполн/.test(x)?actions.map(a=>a.g.name+' · '+label(a)).join('\n')||'Пока ничего не выполнил самостоятельно.':
   /альтер|иначе|другой/.test(x)&&t?'Второй вариант — '+(t.alt||'проверить у администратора')+'. '+focus[1]:
   /почему|объясн/.test(x)&&t?focus[1]+' '+t.reason+'. '+(t.cost?'Расход '+rub(t.cost)+'.':''):
   /если.*снег|погод/.test(x)?'При снеге путь займёт 3 ч 30 мин вместо 2 ч. Встреча без водителя станет первым приоритетом. Заказов не менял.':
   /предлож|продать|рынок/.test(x)&&g?o.map(a=>a.name+' · '+a.win.name+' · '+rub(a.win.price)+'. '+a.explanation).join('\n')||'Удерживаю предложение. Проверяю согласие, статус и открытые задачи.':
   /правил|полномоч|лимит/.test(x)?'L'+pol.mode+', предел '+rub(context.cap)+'. Вне лимита спрошу управляющего.':
   /сроч|перв|приор|рекоменд|решен|что с |план|рейс|заезд/.test(x)||byName?t?(!g?t.g.name+' · ':'')+t.why+'. '+label(t)+'. '+status[t.status]+'. '+focus[1]:'Открытых вопросов нет.':null)
  const reply=msg=>{chat.push([text,prefix+msg]);show(panel);dialog.scrollTop=dialog.scrollHeight;dialog.querySelector('form input').focus({preventScroll:true})}
  result25=null
  const proposed=plan25(text,prior25)
  const displayPlan=a=>{prior25=a.plan;result25=a;reply('Проверил данные · '+a.label+'. Найдено — '+a.ids.length+'.')}
  if(!limit&&!byName&&(!g||proposed?.kind==='money')&&!/без агента|дороже|кто сроч|сделал сам/.test(x)){
   if(window.managerTools25){
    const token=session,rev=s.version;waiting=true
    try{
     const req=await window.managerTools25({question:text,prior:prior25,history:chat.slice(-3)})
     if(token!==session||!panel.startsWith('ask'))return
     if(rev!==s.version)return reply('Данные изменились. Повторите запрос.')
     const obj=execute25(req,s,people,pol,g?.id)
     if(obj)return displayPlan(obj)
    }catch{if(token!==session||!panel.startsWith('ask'))return}
    finally{if(token===session)waiting=false}
   }
   if(proposed)return displayPlan(execute25(proposed,s,people,pol,g?.id))
  }
  if(answer!==null)return reply(answer)
  if(!window.manager20)return reply('В демо доступны вопросы по гостю, например «Что с Анной?», «Почему?», «Какая маржа?» или «Лимит 3000». Для других вопросов запустите версию с локальной моделью.')
  const token=session
  waiting=true
  dialog.querySelector('form input').disabled=true
  dialog.querySelector('form input').value='Проверяю данные…'
  try{
   const res=await window.manager20({question:text,context,history:chat.slice(-4)})
   if(token===session&&panel.startsWith('ask'))reply(res)
  }catch{if(token===session&&panel.startsWith('ask'))reply('Локальная модель недоступна. Сценарии смены работают.')}
  finally{if(token===session)waiting=false}
}
 const input=e=>{
  if(e.target.id==='group23'&&e.target.value)return setView(e.target.value)
  if(e.target.id==='query'){detail='now';el('#results').scrollTop=0;q=e.target.value;filter=0;view='all';selected=-1;limit=12;el('#group23').value='';redrawList()}
  if(e.target.type==='checkbox'&&panel==='batch'){
   const choices=[...dialog.querySelectorAll('input:checked')].map(e=>all().find(t=>t.id===+e.value))
   el('#cost').textContent='Выбрано '+choices.length+' · расходы до '+rub(choices.reduce((a,t)=>a+t.cost,0))+' · цены для гостей '+rub(choices.reduce((a,t)=>a+t.price,0))
   el('[data-a="commit"]').disabled=!choices.length||!pol.owner
  }
 }
 function submit(e){
  e.preventDefault()
  const form=e.target
  if(form.id==='request23'){
   const data=new FormData(form)
   const ok=send23('start23',id,{kind:data.get('kind'),max:Number(data.get('max')),priority:data.get('priority'),fixed:data.has('fixed')})
   if(!ok){form.querySelector('.bad').textContent='Проверьте доступ, активные заказы или выберите другую услугу.';return}
   orderView=null;panel='case23';draw();dialog.scrollTop=0;return
  }
  const text=form.querySelector('input').value
  if(form.id==='copilot23'){result25=prior25=null;session++;scope=null;chat=[];waiting=false;proposal=null;show('ask')}
  query(text)
 }
 const click=e=>{
  const b=e.target.closest('button[data-a]')
  if(!b||b.disabled)return
  const [k,v]=b.dataset.a.split(':'),n=+v
  
  
  if(k==='confirm25'){
   const next=confirm25(s,people,pol,result25)
   const ok=next!==s
   if(ok){s=next;opts.save(s)}
   result25=null;chat.push(['Подтвердить',ok?'В очереди смены · демо. Результат появится в разделе «Агент». Сообщений гостям не отправлял.':'Не изменил смену. Проверьте права, дубли и актуальность плана.']);draw();return
  }
  if(k==='pick'){
   selected=n;detail='now';id=n;sub=0
   const y=el('#results').scrollTop;redrawList();el('#results').scrollTop=y
   if(matchMedia('(max-width:790px)').matches)return show('guest')
   return
  }
  if(k==='detail'){detail=v;redrawList();el('[data-a="detail:'+v+'"]')?.focus({preventScroll:true});return}
  if(k==='view')return setView(v)
  if(k==='segments')return show('segments')
  if(k==='promises')return show('promises')
  if(k==='locate'){id=n;sub=0;return show('guest')}
  if(k==='viewGuest25'){id=n;return show('viewGuest25')}
  if(k==='case23'){orderView=+b.dataset.order||null;id=n;return show('case23')}
  if(k==='new23'){id=n;service=null;return show('new23')}
  if(['permit25','evening25','retry25'].includes(k)){const next=workflow25(s,people,pol,k,v);if(next!==s){s=next;opts.save(s);draw()}return}
  if(k==='inputSet25')return update('input25',{id:n,key:b.dataset.key})
  if(k==='resolve25'){task25=n;return show('resolve25')}
  if(k==='correct25'){send23(k,n);return draw()}
  if(k==='pref24'){send23('preference24',n,{choice:b.dataset.pref});return draw()}
  if(k==='promise23'){send23(k,n);return draw()}
  if(['choose23','failed23','paid23','manual23','cancel23'].includes(k)){
   const ok=send23(k,n,{number:+b.dataset.order,key:b.dataset.provider})
   if(ok){const personal=panel==='viewGuest25';orderView=+b.dataset.order;draw();if(panel)show(personal?'viewGuest25':'case23')}
   return
  }
  if(k==='prompt23'||k==='discuss'){
   result25=prior25=null
   session++;scope=null;proposal=null;waiting=false;chat=[]
   if(k==='discuss'){id=n;return show('askguest')}
   show('ask');return query(b.innerText)
  }
  if(k==='filter'||k==='clear'){return setView(({1:'arrive',2:'in',6:'exit',7:'nobot'})[n]||'all')}
  if(k==='seg'||k==='today'||k==='list'){close();view='all';selected=-1;filter=0;q=''}
  if(['agree','alt','hand','pay','refuse','finish','approve','block','offer','askguest','trip','showPlan','join'].includes(k)&&!panel){id=selected;sub=0}

  if(k==='lane'){lane=n;return draw()}
  if(k==='weather'||k==='load')return update(k)
  if(k==='showPlan'||k==='join')return update(k,{id})
  if(k==='limit'&&proposal!=null){const value=proposal;proposal=null;update('ceiling',{value});return show('rules')}
  if(k==='baseline'){share24=n;return draw()}
  if(k==='play'){
   live=!live;clearInterval(timer)
   if(live)timer=setInterval(()=>{
    if(panel||document.hidden||s.pause||pol.stop||root.activeElement?.matches('input,select,textarea'))return
    if(s.tick>=4){clearInterval(timer);live=false}
    update('next')
   },5400)
   return draw()
  }
  if(k==='next'||k==='restart'||k==='pause'){live=false;clearInterval(timer);lane=0}

  if(k==='return25'&&back25){const ctx=back25;id=ctx.id;sub=ctx.sub;session++;show('guest');dialog.scrollTop=ctx.y;return}
  if(k==='close')return close()
  if(k==='question')return query(b.innerText)
  if(k==='guest'){session++;id=n;sub=0;return show('guest')}
  if(k==='sub'){sub=n;return show('guest')}
  if(k==='day'){sub=n;return show('day')}
  if(k==='nav'){close();return opts.nav(n)}
  if(k==='commit'){const ids=[...dialog.querySelectorAll('input:checked')].map(x=>+x.value);close();return update('batch',{ids})}
  if(k==='offer'){update('offer',{id,index:n});return show('trip')}
  if(k==='draft'){const ids=matches().map(g=>g.id);update('draft',{ids});return show('saved')}
  if(k==='restart'){share24=50;close();tab=0;view='priority';detail='now';selected=-1;s=initial21();opts.save(s);q='';filter=0;return update('init')}
  if(['next','pause','toggle','agree','alt','hand','pay','refuse','finish','approve','block'].includes(k))return update(k,{id:n})
  if(k==='tab'||k==='analytics'){
   if(!tab)savedY25=window.scrollY
   lane=0;close();tab=k==='tab'?n:2;draw()
   if(!tab)window.scrollTo(0,savedY25);else host.scrollIntoView({block:'start'})
   return
  }
  if(['seg','filter','today','clear'].includes(k)){
   q=k==='seg'?segments[n][1]:''
   filter=k==='today'?7:k==='filter'?n:0
   tab=0;limit=12;draw();el('#list').scrollIntoView({block:'start'});return
  }
  if(k==='list'){tab=0;draw();el('#list').scrollIntoView();el('#query').focus();return}
  if(k==='more'){limit+=24;redrawList();return}
  result25=prior25=null;chat=[];scope=null;proposal=null;waiting=false;session++;show(k)
 }
 const controller=new AbortController()
 root.addEventListener('keydown',e=>{
  if(panel||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,textarea,select'))return
  if(e.key==='/'&&el('#query')){e.preventDefault();el('#query').focus()}
  if(['ArrowDown','ArrowUp'].includes(e.key)&&e.target.closest('#results')){
   const rows=[...root.querySelectorAll('#results button[data-a^="pick:"]')]
   const next=rows[rows.indexOf(e.target.closest('button'))+(e.key==='ArrowDown'?1:-1)]
   if(!next)return
   e.preventDefault();const key=next.dataset.a
   if(!matchMedia('(max-width:790px)').matches)next.click()
   el('[data-a="'+key+'"]')?.focus()
  }
 },{signal:controller.signal})
 for(const [type,fn] of Object.entries({input,click,submit}))root.addEventListener(type,fn,{signal:controller.signal})
 update('init')
 const clock25=setInterval(()=>{
  if(panel||document.hidden||root.activeElement?.matches('input,textarea,select'))return
  const next=advance25(s,pol)
  if(next!==s){s=next;opts.save(s);draw()}
 },2000)
 return ()=>{if(dialog.open)dialog.close();clearInterval(clock25);clearInterval(timer);session++;controller.abort();root.replaceChildren()}
}