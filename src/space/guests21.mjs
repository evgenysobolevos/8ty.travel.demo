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
 const log=(t,text,kind='manual',value=0)=>s.events.unshift({id:t?.id,guest:t?.g?.id,text,kind,value,at:s.tick})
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
export const eligible21=(g,s)=>g.marketing&&!s.off[g.id]&&g.kind==='past'&&!g.jan
export function match21(g,q,s){
 let query=q.toLowerCase().trim().replace(/ё/g,'е')
 if(!query)return true
 const tests=[[/постоян|повтор|возвращ/,g.visits>1],[/зим/,g.winter],[/январ/,/без|не |нет/.test(query)?!g.jan:g.jan],[/семь|семе|ребен|деть/,g.family],[/спа|spa/,g.spa],[/без 8ty|не вош/,!g.bot],[/выезж/,g.kind==='in'&&g.end===0],[/заезж/,g.kind==='arrival'],[/завтрак/,g.breakfast],[/без соглас/,!g.marketing||s.off[g.id]],[/промо|вернуть/,eligible21(g,s)]]
 const found=tests.filter(([re])=>re.test(query))
 if(found.length)return found.every(([,ok])=>ok)
 return [g.name,g.cat,g.code,String(g.unit)].join(' ').toLowerCase().replace(/ё/g,'е').includes(query)
}
export function offers21(g,s,pol,items){
 const ts=items.filter(t=>t.g.id===g.id)
 if(!g.marketing||s.off[g.id]||g.kind==='past'||g.kind==='in'&&!g.end||ts.some(t=>t.key==='proposal'||['open','sent','staff'].includes(t.status)))return []
 return [
 ...(g.spa&&!ts.some(t=>['bath','wait'].includes(t.key))?[['SPA · уход',4600,72,'Интерес к SPA в диалоге']]:[]),
 ...(!ts.some(t=>t.key==='food')&&!pol.food?.hidden?[['Завтрак на двоих',(pol.food?.price||800)*2,g.breakfast?76:40,g.breakfast?'Пожелание при бронировании':'В тарифе нет завтрака']]:[]),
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
   variable+=Math.round(t.price*(t.key==='early'?.12:/трансфер/i.test(t.title)?.75:/завтрак/i.test(t.title)?.4:.35))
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
export function compare22(g,s,pol,ts){
 const c=context22(s)
 const open=ts.some(t=>t.g.id===g.id&&['sent','open','staff'].includes(t.status))
 if(open||g.kind==='past'||g.kind==='in'&&!g.end||s.off[g.id]||!g.marketing||ts.some(t=>t.g.id===g.id&&t.key==='proposal'))return []
 const list=[]
 const add=(name,hotel,market,title,local,remote,chance,why)=>{
  const candidates=[{name:'Чепош Парк',price:hotel,time:local,external:false},{name:title,price:market,time:remote,external:true}].filter(p=>p.price>0)
  const weight=(g.family?8:3)+(c.snow?8:0)
  candidates.sort((a,b)=>a.price-b.price+weight*(a.time-b.time))
  const win=candidates[0]
  if(!win)return
  const history=ts.filter(t=>t.key==='proposal'&&t.service===name&&['paid','declined'].includes(t.status))
  const probability=Math.round((chance*8+100*history.filter(t=>t.status==='paid').length)/(8+history.length))
  const other=candidates[1]
  const explanation=!other?'Единственное доступное предложение':win.price<=other.price?'Дешевле на '+money21(other.price-win.price):'Экономит '+(other.time-win.time)+' мин за '+money21(win.price-other.price)
  list.push({name,win,candidates,probability,history:history.length,why,explanation,weight})
 }
 const ownFood=pol.food?.hidden?0:(pol.food?.price||800)*2
 if(!ts.some(t=>t.g.id===g.id&&t.key==='food'))add('Завтрак на двоих',ownFood,1460,'Кафе рядом',0,24,g.breakfast?78:45,g.breakfast?'Учитываю пожелание о завтраке в номере':'Сравниваю завтрак на двоих')
 if(g.spa)add('SPA · 60 минут',c.load>90?0:4600,4950,'Студия рядом',0,30,69,'В диалоге был интерес к SPA')
 add('Обратный трансфер',pol.ride?.hidden?0:pol.ride?.price||6500,c.snow?7100:5700,'Служба такси',0,c.snow?40:15,g.family?74:55,'Выезд '+date21(g.end)+' · один класс машины')
 return list.sort((a,b)=>b.probability-a.probability)
}
export function invitation22(g,s,ts){
 const caseOpen=ts.find(t=>t.g.id===g.id&&['sent','open','staff'].includes(t.status))
 if(g.bot||s.joined?.[g.id])return 'connected'
 if(s.off[g.id]||!g.marketing||g.kind==='past'||caseOpen||g.kind==='in'&&!g.end)return 'skip'
 return s.invited?.[g.id]?'shown':'ready'
}
export function promise22(g){
 return g.family?'Сохранить время семейного завтрака и поездки в одном плане':g.spa?'Проверить свободные часы SPA и записаться из плана':'Уточнить время встречи и получить изменения в поездке'
}

const style21=":host{display:block;color:#171923;font:15px/1.48 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;--ink:#3834ea;--soft:#666d80;--line:#e6e9f1;--sky:#f1f3fc;--mint:#107259}*{box-sizing:border-box}button,input{font:inherit;color:inherit}button{border:0;background:none;cursor:pointer;padding:9px 13px;font-weight:550;border-radius:12px;font-size:14px;transition:background .16s}button:hover{background:#eef1fa}button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #9997ff;outline-offset:2px}button:disabled{opacity:.5;cursor:default}h1,h2,h3,p{margin:0}h1{font-size:clamp(32px,3vw,44px);font-weight:550;letter-spacing:-.05em}h2{font-size:22px;letter-spacing:-.035em;font-weight:600;line-height:1.24}h3{font-size:16px;letter-spacing:-.015em}p{color:#51596c;margin:8px 0;max-width:70ch}small,.sub{display:block;color:var(--soft);font-size:13px;font-weight:400;line-height:1.5}.wrap{max-width:1240px;margin:auto;padding:6px 0 42px}.line,.flex,.tabs,.tools,.lead,.person,.choices{display:flex;align-items:center;gap:12px}.line{justify-content:space-between}.flex,.tools,.choices{flex-wrap:wrap;gap:8px}.tabs{gap:24px;border-bottom:1px solid var(--line);margin:5px 0 20px}.tabs button{padding:10px 0 12px;border-radius:0;color:var(--soft);border-bottom:2px solid transparent}.tabs button[aria-pressed=true]{color:var(--ink);border-color:currentColor}.tabs button:hover{background:none;color:var(--ink)}.card,.lead{background:white;border-radius:22px;margin:14px 0;padding:24px;border:1px solid var(--line);box-shadow:0 3px 12px #20355a03}.lead{background:radial-gradient(ellipse at 92% -18%,#e0e5ff,transparent 58%),linear-gradient(112deg,#fff,#f3f7ff);padding:26px;justify-content:space-between;gap:26px}.lead h2{font-size:clamp(24px,2.4vw,31px);font-weight:560;letter-spacing:-.04em}.lead p{margin-bottom:17px}.kicker{display:flex;align-items:center;color:var(--ink);font-weight:600;font-size:14px;gap:9px;margin-bottom:12px}.orb{border-radius:100%;display:inline-block;width:25px;height:25px;background:radial-gradient(circle at 30% 25%,white 4%,#88defe 21%,#706bfa 49%,#4732ec 68%,#f0a3ed 92%);box-shadow:0 3px 9px #6045ed33}.primary{background:var(--ink);color:white;padding:11px 16px}.primary:hover{background:#2925c9}.link{color:var(--ink)}.ghost{border:1px solid var(--line);background:white}.pill,.flag{padding:5px 10px;background:var(--sky);font-size:12px;font-weight:550;border-radius:20px;display:inline-block;color:#464aad}.green{color:var(--mint);background:#e8f7f1}.amber{color:#995010;background:#fff2df}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0}.metric{border-left:1px solid var(--line);padding-left:22px;min-width:0}.metric:first-child{border:0;padding:0}.metric b{display:block;font-weight:550;font-size:clamp(22px,2.25vw,32px);letter-spacing:-.045em;line-height:1.3}.box{border-radius:17px;padding:17px;background:#f6f7fb;margin:12px 0}.lead .box{min-width:220px;background:#ffffffb8;margin:0}.lead .box b{display:block;font-size:26px;letter-spacing:-.045em;font-weight:560}.row{display:grid;grid-template-columns:1.1fr 1.65fr 1.65fr 18px;align-items:center;gap:16px;width:100%;text-align:left;padding:16px 4px;line-height:1.45;border-top:1px solid var(--line);border-radius:0;font-size:14px;font-weight:450}.row:first-child{border:0}.row strong{font-weight:610}.row:hover{background:#f8f9ff}.person{gap:10px;min-width:0}.avatar{display:grid;place-items:center;flex:none;width:39px;height:39px;border-radius:50%;font-weight:600;background:#eeedff;color:#5046b9}.a1{background:#e0f5f2;color:#176358}.a2{background:#fff0df;color:#874c1b}.a3{background:#f7e9f2;color:#934d7c}.chev{color:#777e90;font-size:22px}.pad{margin:16px 0}.search{display:flex;align-items:center;gap:8px;padding:4px 12px;background:#f5f6fa;border-radius:13px;margin:16px 0 12px}.search input{padding:9px 4px;font-size:15px;flex:1;background:none;border:0;min-width:0}.tools button{padding:7px 11px;color:#565c6c;font-size:13px}.tools button[aria-pressed=true]{background:#ececff;color:var(--ink)}.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}.pair .card{margin:0}.stat{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)}.stat:last-child{border:0}.stat b{text-align:right;font-size:14px}.bar{height:8px;background:#eef0f6;border-radius:6px;margin:6px 0 15px;overflow:hidden}.bar i{display:block;background:linear-gradient(90deg,#4f44f4,#7b93ff);border-radius:6px;height:100%}.segment{text-align:left;display:block;width:100%;margin:0}.segment b{font-size:32px;font-weight:500;display:block;margin:10px 0}.series{display:flex;align-items:end;justify-content:space-around;gap:6px;margin-top:20px}.series button{flex:1;padding:0 2px;min-width:0}.series i{display:block;background:#d7dcff;border-radius:7px 7px 2px 2px;margin:4px auto;max-width:70px}.series button:first-child i{background:var(--ink)}.series small{font-size:12px}summary{cursor:pointer;color:var(--ink);padding:9px 0}dialog{border:none;margin:0 0 0 auto;max-height:none;max-width:100%;width:565px;height:100dvh;background:#f6f7fb;padding:0;color:inherit;box-shadow:-15px 0 60px #25326418;overscroll-behavior:contain}dialog::backdrop{background:#18233b42;backdrop-filter:blur(4px)}dialog .top{position:sticky;top:0;background:#f6f7fbf5;z-index:2;padding:14px 20px;border-bottom:1px solid var(--line)}dialog .content{padding:4px 20px 30px}dialog .card{padding:19px;border-radius:18px}dialog h2{font-size:21px}dialog .row{grid-template-columns:1fr 1.4fr 18px}dialog .row>:nth-child(3){display:none}.bubble{padding:12px 16px;background:#eeefff;border-radius:16px;margin:12px 0 12px 26px;overflow-wrap:anywhere}.note{font-size:13px;color:var(--soft);margin-top:12px}.bad{color:#a03928}.toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);border-radius:17px;background:#1a2137;color:white;padding:13px 20px;z-index:22;max-width:94vw}.empty{text-align:center;padding:25px 0;color:var(--soft)}.tick{font-size:13px;color:var(--mint)}.muted{color:var(--soft)}\n@media(max-width:1080px){.row{grid-template-columns:1fr 1.35fr 1fr 14px;gap:10px}.lead .box{min-width:170px}.metric{padding-left:12px}}\n@media(max-width:780px){.card,.lead{padding:17px;border-radius:17px}.lead{display:block}.lead .box{margin-top:15px}.metrics,.pair{grid-template-columns:1fr 1fr}.metric:nth-child(3){border:0;padding:0}.row,dialog .row{grid-template-columns:1fr 18px;gap:6px}.row>:first-child{grid-column:1}.row>:nth-child(2),.row>:nth-child(3){grid-column:1;padding-left:49px}.row>:last-child{grid-column:2;grid-row:1}.line{flex-wrap:wrap;gap:6px}.tabs{gap:17px}.tools{gap:3px}.tools button{padding:7px 8px}dialog .content{padding:0 10px 24px}.stat{font-size:14px}.series small{font-size:11px}.primary{font-size:14px}.toast{width:90%}}\n@media(max-width:550px){.pair{grid-template-columns:1fr}.series{gap:1px}.series button{font-size:12px}.tabs button{font-size:13px}.card{padding:14px}.lead h2{font-size:23px}.metric b{font-size:24px}dialog .top{padding:10px}.line h2{font-size:20px}.row>:nth-child(3){font-size:13px}.wrap{padding-top:0}} .wrap>.card:first-of-type{padding:12px 24px}.wrap>.card:first-of-type .metrics{margin:8px 0}.lead{padding:20px 24px}.tabs{margin:0 0 12px}.wrap>.card:first-of-type button{padding:5px 8px}.wrap>.card:first-of-type .line small{max-width:85%}.lead h2{text-wrap:balance}@media(max-width:600px){.wrap>.card:first-of-type,.lead{padding:14px}.lead .box{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:12px}.lead .box .stat{padding:3px}.lead .box b{grid-row:2}.lead .box small:last-of-type{grid-row:3}.lead .box button{grid-row:2;padding:0}.wrap>.card:first-of-type .line small{max-width:100%}}"
const style22=".summary22,.stage22{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.summary22 button{text-align:left;background:white;border-radius:17px;border:1px solid var(--line);padding:14px 20px}.summary22 button:hover{border-color:#acaaff}.summary22 strong{font-size:30px;font-weight:550;letter-spacing:-.05em}.summary22 span{float:right;color:#888fa8;font-size:18px;margin-top:8px}.stage22{grid-template-columns:minmax(0,1.9fr) minmax(240px,1fr);margin:14px 0}.focus22,.effect22{border-radius:23px;background:white;border:1px solid var(--line);padding:22px 26px}.focus22{background:radial-gradient(ellipse at 98% 0,#e1e3ff,transparent 58%),linear-gradient(120deg,#fff,#edf6ff);display:flex;flex-direction:column;justify-content:space-between}.focus22 h2{font-size:clamp(23px,2.4vw,32px);font-weight:550;letter-spacing:-.042em;margin-top:12px}.focus22 .line .kicker{margin:0}.focus22 p{margin:10px 0 20px}.effect22 b{font-size:34px;letter-spacing:-.04em;font-weight:550}.effect22 button{padding:4px 0}.effect22 strong{font-size:18px;font-weight:550}.weather22,.bridge22{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:7px}.weather22 button{font-size:13px}.bridge22{padding:8px 18px}.queue22 .row{grid-template-columns:1fr 2fr 1fr 16px}.queue22 .line{margin-bottom:10px}.queue22 .row>:nth-child(3){text-align:right}.update22{padding:10px 16px;background:#e6f4f1;color:#175d53;font-size:14px;border-radius:14px;margin:12px 0}.update22 button{padding:3px 8px}.offer22{border-top:1px solid var(--line);margin:10px 0}.offer22 summary{font-weight:600}.timeline22{border-left:2px solid #dcdff6;padding-left:14px}.timeline22 .stat{position:relative}.timeline22 .stat:before{content:'';position:absolute;left:-19px;top:18px;width:8px;height:8px;border-radius:50%;background:#726cfa}.wrap>.line .flex{gap:4px}.wrap .tabs{margin:0 0 14px}.summary22 small{font-weight:500}.effect22 .pad{margin:12px 0}.focus22 .ghost{font-size:13px}.queue22 .row small{margin-top:3px}.wrap .queue22{padding:15px 20px 4px}.insight22{font-size:14px;line-height:1.55}.focus22 .primary{padding:12px 18px}.agentAnswer{white-space:pre-line}.wrap .tabs button{font-size:15px}\n@media(max-width:850px){.summary22 button{padding:12px}.stage22{grid-template-columns:1fr}.focus22,.effect22{padding:16px}.effect22{display:grid;grid-template-columns:1fr 1.3fr;gap:4px 10px;align-items:center}.effect22>.line:first-child{grid-column:1/-1}.effect22>.pad{grid-column:2;grid-row:2/4;margin:0}.effect22 b{font-size:25px}.effect22 strong{font-size:15px}.effect22>button{grid-column:1/-1;text-align:left}.queue22 .row{grid-template-columns:1fr 16px}.queue22 .row>:nth-child(3){text-align:left}.summary22 span{display:none}.summary22 strong{font-size:24px}.summary22 small{font-size:12px}}\n@media(max-width:560px){.summary22{grid-template-columns:repeat(2,1fr);gap:6px}.summary22 button{display:flex;align-items:center;justify-content:space-between;padding:8px 10px;gap:6px}.summary22 small{font-size:12px}.effect22 .pad{display:block}.focus22 .line{gap:4px}.focus22 .ghost{padding:6px}.focus22 .choices button{font-size:13px;padding:10px}.effect22>.line:first-child small{font-size:12px}.weather22 .tools{gap:1px}.weather22 .tools button{padding:7px;font-size:12px}.wrap .queue22{padding:12px}.wrap .queue22 .tools{gap:0}.wrap .queue22 .tools button{font-size:12px;padding:7px 5px}.wrap>.line .flex .pill{display:none}.focus22 .kicker{font-size:12px}.tabs{gap:12px}.tabs button{font-size:13px}.wrap>.tabs button{font-size:14px}.wrap .line h1{font-size:30px}}"
export function mountGuests21(host,opts){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 const data=opts.data,people=roster21(data),pol=opts.policy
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
 const earned=()=>eco().paid
 const minutes=()=>auto().reduce((a,e)=>a+all().find(t=>t.id===e.id).minutes,0)
 const who=g=>`<div class="person"><span class="avatar a${g.id%4}">${g.name[0]}${g.name.split(' ')[1][0]}</span><div><strong>${g.name}</strong><small>№ ${g.unit} · ${g.code}</small></div></div>`
 const lines=(a,empty='Пока нет записей')=>a.join('')||`<div class="empty">${empty}</div>`
 const row=(g,t)=>btn('guest:'+g.id,who(g)+`<span>${t?t.why:g.cat}<small>${t?t.reason:day(g.start)+' — '+day(g.end)}</small></span><span>${t?t.action+(t.price?' · '+rub(t.price):''):flag(kind[g.kind],g.kind==='in'?'green':'')+`<small>${signal(g)==='connected'?'В 8ty':'Без входа'} · визит ${g.visits}</small>`}</span><span class="chev">›</span>`,'row')
 const matches=()=>people.filter(g=>[true,g.kind==='arrival',g.kind==='in',g.kind==='future',g.kind==='past',g.visits>1,g.kind==='in'&&!g.end,g.kind==='arrival'&&signal(g)!=='connected'][filter]&&match21(g,q,s))
 const roster=()=>{
  const a=matches(),b=a.filter(g=>eligible21(g,s))
  return `<div class="line pad"><small>Найдено ${a.length} · профили смоделированы</small>${b.length?btn('audience','Аудитория · '+b.length,'link'):''}</div>`+lines(a.slice(0,limit).map(g=>row(g)),'Никого не нашёл. Попробуйте имя, D8101 или «семьи».')+(limit<a.length?btn('more','Показать ещё · '+(a.length-limit),'link'):'')
 }

 const eco=g=>economics22(s,all(),g)
 const signal=g=>invitation22(g,s,all())
 const control=()=>all().filter(t=>['booked','sent','staff'].includes(t.status))
 const byTime=['08:00','08:20','09:05','10:15','11:30','13:00']
 let lane=0,live=false,scope=null,proposal=null,waiting=false,session=0
 function landing(){
  const todo=issues(),t=todo[0],watch=control(),e=eco(),c=context22(s)
  const [title,reason,follow]=t?insight22(t,s):['Всё в работе',watch.length?'Проверю подтверждения и оплату.':'Открытых вопросов нет.','']
  const work=[todo,watch,all().filter(a=>!['open','booked','sent','staff'].includes(a.status))][lane]
  const last=s.events.find(e=>e.kind==='review'||e.at>0)
  return `<div class="summary22">${[['В отеле',data.inhouse,2],['Заезды',data.days[0][0],1],['Выезды',data.leaving,6],['Без входа в 8ty',data.days[0][0]-data.days[0][2],7]].map(([l,v,k])=>btn('filter:'+k,`<small>${l}</small><strong>${v}</strong> <span>↗</span>`)).join('')}</div>
  <div class="stage22"><section class="focus22"><div class="line"><div class="kicker"><i class="orb"></i>8ty · ${byTime[s.tick]} · модель</div>${btn('rules',s.pause||pol.stop?'На паузе':'Полномочия','ghost')}</div>
  <h2>${title}</h2><p>${t?`<b>${t.g.name} · № ${t.g.unit}</b> · ${t.action.toLowerCase()}. `:''}${reason}</p>
  <div class="choices">${t?btn('guest:'+t.g.id,'Рассмотреть решение →','primary'):btn('log','Проверить итог','primary')}${btn('ask','Спросить 8ty','link')}</div>
  </section><section class="effect22"><div class="line"><small>Вклад за смену · модель</small>${btn('economy','Расчёт ↗','link')}</div>
  <b>${rub(e.margin)}</b><small>Маржа по услугам и решениям</small><div class="line pad"><div><strong>${rub(e.pending)}</strong><small>Ждём оплату</small></div><div><strong>${minutes()} мин</strong><small>Сэкономлено</small></div></div>
  ${btn('log','Решено агентом · '+auto().length+' →','link')}</section></div>
  <div class="weather22"><div class="tools">${btn('weather',c.snow?'Снег · 3 ч 30 мин':'Ясно · 2 ч в пути','ghost',disabled)}${btn('load','Загрузка '+c.load+'%','ghost',disabled)}${btn('source','О данных','link')}</div>
  <div class="choices">${s.tick<5?btn('play',live?'Остановить':'▷ Автопоказ','link',disabled)+btn('next','Событие '+(s.tick+1)+' из 5 →','ghost',disabled):btn('reset','Повторить смену','ghost',disabled)}</div></div>
  ${last?`<div class="update22" role="status">${esc(last.text)} ${last.guest!=null?btn('guest:'+last.guest,'Показать →','link'):''}</div>`:''}
  <section class="card queue22"><div class="line"><div class="tools">${['Решить','На контроле','Закрыто'].map((l,i)=>pick('lane:'+i,l+' · '+[todo.length,watch.length,all().length-todo.length-watch.length][i],lane===i)).join('')}</div>${lane===0&&todo.length?btn('batch','Выбрать несколько','link',disabled):''}</div>
  ${lines(work.map(a=>btn('guest:'+a.g.id,who(a.g)+`<span><strong>${a.why}</strong><small>${label(a)}</small></span><span>${a.status==='open'?(a.price?rub(a.price):a.cost?'Расход '+rub(a.cost):'Без доплаты'):flag(status[a.status])}</span><span class="chev">›</span>`,'row')),'В этой очереди пусто')}</section>
  <div class="line bridge22"><div><h3>Встреча на стойке</h3><small>Рассылка на паузе. Показать план лично можно после согласия.</small></div>${btn('invite','Кому предложить →','link')}</div>`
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
  const e=eco(g)
  return card(g?'Ценность гостя':'Экономика смены',stat('Оплачено отелю за услуги',rub(e.paid))+stat('Из них оформил агент',rub(e.auto))+stat('Переменные расходы',rub(e.variable))+stat('Решения за счёт отеля',rub(e.expense))+stat('Маржа',rub(e.margin))+stat('Заказано без оплаты',rub(e.pending))+stat('Оплачено партнёрам отдельно',rub(e.partner))+(g?stat('Текущая бронь · стоимость',rub(g.price))+stat('Прошлые визиты',rub(g.previous))+stat('Шанс возврата за год · модель',Math.round(100*e.returns)+'%')+stat('Ожидаемая будущая маржа',rub(e.forecast))+stat('LTV · оценка на год',rub(e.ltv)):'')+
  `<details><summary>Как посчитано</summary><p>Доход отеля учитывается один раз после оказания услуги и оплаты. Расходы от цены в модели — 12% для раннего заезда, 40% для завтрака, 75% для трансфера, 35% для прочих услуг. Дополнительные расходы вычитаю после исполнения. Внешние платежи и сэкономленные минуты отдельно.</p>${g?'<p>LTV складывается из 55% стоимости завершённых визитов, маржи услуг и одного возможного повторного визита с учётом шанса возврата. Шанс зависит от повторов, сезона, отзыва и нерешённой жалобы. Это гипотеза, без калибровки на реальных гостях.</p>':''}</details>`)
 }
 function chronology(g){
  return card('История отношений',`<div class="timeline22">${history(g)}${stat('Бронь · '+day(g.start)+' — '+day(g.end),rub(g.price))}${g.review?stat('Оценка проживания',g.review+'/5'):''}${Array.from({length:g.visits-1},(_,i)=>stat((i?'Лето 2025':g.winter?'Февраль 2026':'Сентябрь 2026')+'<small>'+(i?'Первый визит':g.family?'Просили тихий дом рядом с рестораном':'Согласован поздний выезд')+'</small>',rub(g.previous/(g.visits-1)))).join('')}</div><small>История и пожелания смоделированы.</small>`)
 }
 function exchange(g,ts){
  return card('Путь решения · демо',`<div class="timeline22">${stat('Личный агент',signal(g)==='connected'?'В поездке':'Предпросмотр')}${stat('8ty Connect',ts.some(t=>t.service)?'Вариант выбран':'Проверка вариантов')}${stat('Агент отеля',ts.some(t=>t.status==='open')?'Нужно решение':'Ведёт план')}</div>`+
   ts.filter(t=>!['privacy','gift'].includes(t.key)).map(t=>`<div class="box">${label(t)}<small>${status[t.status]} ${t.price?'· '+rub(t.price):''}</small>${t.status==='sent'?(t.key==='early'&&s.tick?'Срок предложения истёк':act(t,'approve','Принять','primary'))+act(t,'refuse','Отказаться'):''}</div>`).join('')+btn('guest:'+g.id,'Вернуться в профиль','link'))
 }

 function main(){return landing()+`  <section class="card" id="list"><div class="line"><h2>Все гости</h2>${btn('clear','Сбросить фильтры','link')}</div>
  <label class="search"><span>⌕</span><input id="query" aria-label="Поиск гостей" placeholder="Имя, номер, бронь или «постоянные без брони на январь»" value="${esc(q)}"></label>
  <div class="tools">${groups.map((x,i)=>pick('filter:'+i,x,filter===i)).join('')}</div><div id="results">${roster()}</div></section>`
 }
 function dashboard(){
  const total=data.days.reduce((a,b)=>a+b[0],0),inBot=data.days.reduce((a,b)=>a+b[2],0)
  const bar=(label,n,d)=>`<div class="line"><span>${label}</span><b>${n} из ${d} · ${d?(100*n/d).toLocaleString('ru-RU',{maximumFractionDigits:1})+'%':'—'}</b></div><div class="bar"><i style="width:${d?n*100/d:0}%"></i></div>`
  const a=data.bot,past=people.filter(g=>g.review)
  return ledger()+btn('invite','Проверить персональные приглашения →','link')+card('Заезды · 28 декабря — 3 января',`<p>Брони · ${total} · ${inBot} в боте. Выберите день, чтобы проверить распределение.</p><div class="series">${data.days.map(([n,,b],i)=>btn('day:'+i,`${n}<i style="height:${Math.max(3,120*n/Math.max(...data.days.map(a=>a[0])))}px"></i><small>${day(i)}</small>`)).join('')}</div><div class="note">${data.real?'Данные админки Чепоша · 28.12.2026':'Учебная неделя'}</div>`)+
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
  return lines(s.events.filter(e=>!g||e.guest===g.id).map(e=>`<div class="stat"><div>${esc(e.text)}<small>${e.guest!=null?people[e.guest].name+' · ':''}${e.kind==='auto'?'8ty':e.kind==='result'?'Демо-ответ':e.kind==='review'?'Пересмотр':'Управляющий'} · ${byTime[e.at]}</small></div>${e.value?'<b>'+rub(e.value)+'</b>':e.guest!=null&&!g?btn('guest:'+e.guest,'Профиль','link'):''}</div>`),'Пока только бронь')
 }
 function profile(g){
  const ts=all().filter(t=>t.g.id===g.id),promo=g.marketing&&!s.off[g.id]
  const paid=ts.filter(t=>t.status==='paid').reduce((n,t)=>n+t.price,0)
  
  const info=ts.sort((a,b)=>Number(b.status==='open')-Number(a.status==='open')).map(decision).join('')||'<p>Нерешённых вопросов нет.</p>'
  const plan=stat('Заезд · '+day(g.start),g.kind==='in'||g.kind==='past'?'Заселён ранее':'Ожидается')+ts.filter(t=>!['declined','withdrawn'].includes(t.status)).map(t=>stat(label(t),status[t.status])).join('')+stat('Выезд · '+day(g.end),g.kind==='past'?'Завершён':'До 12:00')
  return card('',who(g)+`<p>${g.cat} · ${day(g.start)} — ${day(g.end)}</p>${flag('Визит '+g.visits)} ${flag(signal(g)==='connected'?'В 8ty':'Без входа')} ${flag(promo?'Промо разрешено':'Без промо',promo?'green':'amber')}<div class="choices pad">${btn('askguest','Обсудить с 8ty','primary')}${btn('trip','План гостя →','link')}</div><small>Профиль и история смоделированы. Память личного агента недоступна.</small>`)+
   `<div class="tabs">${['Обзор','Поездка','История','Ценность'].map((l,i)=>pick('sub:'+i,l,i===sub)).join('')}</div>`+
   (sub===1?card('План поездки',plan):sub===2?chronology(g):sub===3?ledger(g):
   card('Решения 8ty',info)+card('Что известно отелю',`<p>${g.family?'Путешествует с семьёй':'Размещение для двоих'}<small>Бронь · ${day(g.start)} · подтверждено</small></p>${g.spa?'<p>Интерес к SPA<small>Диалог · 12 декабря · гипотеза</small></p>':''}${g.breakfast?'<p>Хочет завтрак в номер<small>Пожелание при бронировании · 21 декабря · подтверждено</small></p>':''}${g.winter?'<p>Приезжал прошлой зимой<small>История PMS · февраль 2026 · подтверждено</small></p>':''}${promo?btn('block:'+g.id,'Смоделировать отказ от промо','link',disabled):'<small>Коммерческие сообщения исключены.</small>'}`)+
   offersView(g,ts)+personal(g))
 }
 function modal(){
  const g=people[id],ts=all().filter(t=>t.g.id===id)
  const eligible=matches().filter(g=>eligible21(g,s))
  const batch=issues().filter(t=>!t.hidden&&t.key!=='privacy')
  switch(panel){
   case 'guest':return profile(g)
   case 'economy':return ledger()+card('Сверка',history())
   case 'invite':{const a=people.filter(p=>p.kind==='arrival'&&['ready','shown'].includes(signal(p)));return card('На стойке · '+a.length,'<p>Только заезд сегодня, без входа, с согласием, без открытых проблем. Приглашение можно показать в профиле. Демо · без отправки.</p>'+stat('Показано в модели',Object.keys(s.invited||{}).length)+stat('Вошли после показа',Object.keys(s.joined||{}).length)+lines(a.map(p=>row(p))))}
   case 'ask':case 'askguest':return card(panel==='ask'?'Разбор смены':g.name+' · разбор',`<p>Спросите про гостя, решения и маржу. Можно задать лимит смены. ${window.manager20?'Локальная модель для открытых вопросов.':'Ответы по сценариям демо.'}</p>`+
   chat.map(([x,y])=>`<div class="bubble">${esc(x)}</div><p class="agentAnswer">${esc(y)}</p>`).join('')+(proposal!=null?btn('limit','Применить лимит '+rub(proposal),'primary',disabled):'')+(scope!=null?btn('guest:'+scope,'Профиль · '+people[scope].name,'link'):'')+`<form class="search"><input maxlength="240" aria-label="Спросить агента" placeholder="Что сделать первым?"><button class="primary" type="submit">↑</button></form><div class="tools">${['Что срочно?','Что с Анной?','Почему так?','Альтернатива','Сколько заработали?','Что агент сделал сам?',...(panel==='askguest'?['Что предложить?']:[])].map((x,i)=>btn('question:'+i,x)).join('')}</div>`+
   (panel==='askguest'?btn('guest:'+id,'К решениям гостя →','link'):issues()[0]?btn('guest:'+issues()[0].g.id,'Открыть приоритет →','link'):''))
   case 'source':return card('Границы данных',`<p>${data.real?'Источник — «Гости & Брони» и «Конверсия & Боты» Чепоша. Срез на 28 декабря 2026. Смена и аналитика используют агрегаты.':'Пример без подключения к PMS.'}</p><p>Заезды, проживание и выезды могут пересекаться. Их нельзя складывать для подсчёта уникальных людей.</p><p>Реестр ниже — демонстрационные профили с условными номерами, визитами, предпочтениями и ценами. Действия не меняют PMS, сообщения не отправляются.</p>`+btn('analytics','Открыть аналитику','primary'))
   case 'log':return card('Журнал смены',stat('Время по нормативам',minutes()+' мин')+stat('Оплачено в модели',rub(earned()))+history())
   case 'trip':return exchange(g,ts)
   case 'rules':return card('Самостоятельность агента',`<p>Уровень L${pol.mode} · лимит услуги ${rub(Math.min(pol.limit,context22(s).limit))}. ${pol.stop?'Автоматизация остановлена в «Операциях».':''}</p>`+stat('L1','Ответы по каталогу')+stat('L2','Решает управляющий')+stat('L3','Подтверждённые заказы в лимите')+`<p>Доплаты и переселение требуют согласия. Отказ от промо действует даже на паузе.</p><div class="choices">${btn('pause',s.pause?'Возобновить':'Пауза агента','ghost',disabled)}${btn('toggle',s.auto?'Только с проверкой':'Разрешить по правилам','ghost',disabled)}${opts.nav?btn('nav:8','Полномочия →','link'):''}${btn('reset','Сбросить демо','link',disabled)}</div>`)
   case 'batch':return card('Согласовать выборочно',`<p>Отметьте решения. Платные услуги потребуют ответа гостя. Скрытые позиции передаются сотруднику отдельно.</p>`+lines(batch.map(t=>`<label class="stat"><input type="checkbox" value="${t.id}"><span>${t.g.name} · ${t.action}<small>${t.price?'Цена '+rub(t.price):'Расход '+rub(t.cost)}</small></span></label>`))+`<p id="cost">Ничего не выбрано</p>`+btn('commit','Согласовать выбранные','primary','disabled'))
   case 'audience':return card('Кого можно вернуть',`<p>Из ${matches().length} выбрано ${eligible.length}. Только выехавшие с согласием, без январской брони. Рассылка отключена.</p>`+btn('draft','Сохранить аудиторию','primary',disabled)+eligible.map(g=>row(g)).join(''))
   case 'saved':return card('Черновик · '+s.draft.length,`<p>Сохранены только разрешённые профили. Новые отказы исключат гостя автоматически.</p>`+(opts.nav?btn('nav:12','Перейти в привлечение','primary'):'')+s.draft.map(k=>row(people[k])).join(''))
   case 'reset':return card('Повторить смену?',`<p>Будут сброшены только решения и аудитория этой демонстрации.</p>`+btn('restart','Сбросить сценарий','primary',disabled))
   case 'day':return card('Заезд · '+day(sub),stat('Брони',data.days[sub][0])+stat('Оплачено',data.days[sub][1]??'Нет данных')+stat('В боте',data.days[sub][2])+`<p>Профили для демонстрации</p>`+people.filter(g=>g.start===sub).map(g=>row(g)).join(''))
  }
 }

 root.innerHTML='<style>'+style21+style22+'</style><div class="wrap"></div><dialog aria-label="Гости · детали"></dialog>'
 const el=k=>root.querySelector(k),dialog=el('dialog')
 function draw(){
  el('.wrap').innerHTML=`<div class="line"><h1>Гости</h1><div class="flex">${flag(pol.owner?(data.real?'Чепош Парк · 28 декабря · демо':'Учебная смена'):'Только просмотр')}${btn('list','Поиск гостей','link')+btn('log','Журнал','link')}</div></div><div class="tabs">${['Смена','Сегменты','Аналитика'].map((l,i)=>pick('tab:'+i,l,i===tab)).join('')}</div>`+
  (tab===0?main():tab===1?`<div class="line pad"><p>Модельные профили · группы могут пересекаться</p>${s.draft.length?btn('saved','Аудитория · '+s.draft.length,'link'):''}</div><div class="pair">${segments.map(([title,f,desc],i)=>btn('seg:'+i,`<h2>${title}</h2><b>${people.filter(g=>match21(g,f,s)).length} ↗</b><small>${desc}</small>`,'segment card')).join('')}</div>`:dashboard())+
  `<p class="note">Сценарии, профили и платежи — демо. ${opts.nav?'':'Локально в этом браузере.'}</p>`+(opts.nav?`<div class="tools">${btn('nav:11','Приглашения в операциях')}${btn('nav:2','Заявки')}${btn('nav:1','Cowork')}${btn('nav:8','Полномочия')}</div>`:'')
  if(panel)show(panel,true)
 }
 function show(key,keep=false){
  panel=key
  const y=dialog.scrollTop
  dialog.innerHTML=`<div class="top line"><strong>8ty · ${key==='day'?'Заезды':'Гости'}</strong>${btn('close','Закрыть ×','ghost')}</div><div class="content">${modal()}</div>`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=keep?y:0
 }
 const close=()=>{panel='';dialog.close()}
 dialog.oncancel=()=>{panel=''}
 function update(type,details={}){
  const next=change21(s,people,pol,{type,version:s.version,...details})
  if(next!==s){s=next;opts.save(s)}
  draw()
 }
async function query(text){
  if(waiting||!text.trim())return
  const x=text.toLowerCase().replace(/ё/g,'е').replace(/(\d)\s+(?=\d{3})/g,'$1')
  const limit=x.match(/(?:лимит(?: до)?|не больше|не выше|не дороже)\s*(\d+)\s*(тыс|к\b)?/)
  const byName=people.find(g=>x.includes(g.code.toLowerCase()))||people.find(g=>g.kind==='in'&&g.unit===Number(x.match(/№\s*(\d+)/)?.[1]))
  const hint=people.filter(g=>x.split(/[^а-я]+/).some(w=>w.startsWith(g.name.split(' ')[0].slice(0,-1).toLowerCase()))&&g.name.split(' ')[0].length>=4)
  const relevant=hint.filter(g=>all().some(t=>t.g.id===g.id))
  if(byName)scope=byName.id
  else if(relevant.length===1)scope=relevant[0].id
  else if(panel==='askguest'&&scope==null)scope=id
  if(/вся смена|по отелю|сбрось|кто сроч/.test(x))scope=null
  const g=people[scope],ts=all().filter(t=>!g||t.g.id===g.id).sort((a,b)=>rank22(b,s)-rank22(a,s))
  const t=ts.find(t=>t.status==='open')||ts.find(t=>['booked','sent'].includes(t.status))||ts.find(t=>t.key==='delay')||ts[0]
  const e=eco(g),actions=ts.filter(t=>t.by==='8ty')
  const focus=t?insight22(t,s):[]
  const o=g?compare22(g,s,pol,all()):[]
  const prefix=g?g.name+' · ':''
  const context={shift:byTime[s.tick],scope:g?.code||'смена',conditions:context22(s),level:pol.mode,cap:Math.min(pol.limit,context22(s).limit),economics:e,decisions:ts.map(t=>[t.why,t.action,status[t.status],t.reason]),offers:o}
  const answer=limit?((proposal=+limit[1]*(limit[2]?1000:1))>pol.limit?(proposal=null,'Максимум по полномочиям — '+rub(pol.limit)+'. Для повышения измените полномочия.'):'Лимит '+rub(proposal)+'. Открытых действий дороже лимита — '+ts.filter(t=>t.status==='open'&&t.price>proposal).length+'. Применю только после подтверждения. Существующие заказы сохраню.'):
   /марж|доход|выруч|оплат|заработ|ценност|прибыл|ltv/.test(x)?'Оплачено отелю '+rub(e.paid)+', расходы '+rub(e.variable+e.expense)+', маржа '+rub(e.margin)+'. Ждём оплату '+rub(e.pending)+'. Внешние платежи '+rub(e.partner)+'. '+(g?'Оценка LTV '+rub(e.ltv)+'.':''):
   /сам|выполн/.test(x)?actions.map(a=>a.g.name+' · '+label(a)).join('\n')||'Пока ничего не выполнил самостоятельно.':
   /альтер|иначе|другой/.test(x)&&t?'Второй вариант — '+(t.alt||'проверить у администратора')+'. '+focus[1]:
   /почему|объясн/.test(x)&&t?focus[1]+' '+t.reason+'. '+(t.cost?'Расход '+rub(t.cost)+'.':''):
   /если.*снег|погод/.test(x)?'При снеге путь займёт 3 ч 30 мин вместо 2 ч. Встреча без водителя станет первым приоритетом. Заказов не менял.':
   /предлож|продать|рынок/.test(x)&&g?o.map(a=>a.name+' · '+a.win.name+' · '+rub(a.win.price)+'. '+a.explanation).join('\n')||'Удерживаю предложение. Проверяю согласие, статус и открытые задачи.':
   /правил|полномоч|лимит/.test(x)?'L'+pol.mode+', предел '+rub(context.cap)+'. Вне лимита спрошу управляющего.':
   /сроч|перв|приор|рекоменд|решен|что с |план|рейс|заезд/.test(x)||byName?t?(!g?t.g.name+' · ':'')+t.why+'. '+label(t)+'. '+status[t.status]+'. '+focus[1]:'Открытых вопросов нет.':null
  const reply=msg=>{chat.push([text,prefix+msg]);show(panel);dialog.scrollTop=dialog.scrollHeight;el('form input').focus()}
  if(answer!==null)return reply(answer)
  if(!window.manager20)return reply('В демо доступны вопросы по гостю, например «Что с Анной?», «Почему?», «Какая маржа?» или «Лимит 3000». Для других вопросов запустите версию с локальной моделью.')
  const token=session
  waiting=true
  el('form input').disabled=true
  el('form input').value='Проверяю данные…'
  try{
   const res=await window.manager20({question:text,context,history:chat.slice(-4)})
   if(token===session&&panel.startsWith('ask'))reply(res)
  }catch{if(token===session&&panel.startsWith('ask'))reply('Локальная модель недоступна. Сценарии смены работают.')}
  finally{if(token===session)waiting=false}
}
 const input=e=>{
  if(e.target.id==='query'){q=e.target.value;limit=12;el('#results').innerHTML=roster()}
  if(e.target.type==='checkbox'){
   const choices=[...dialog.querySelectorAll('input:checked')].map(e=>all().find(t=>t.id===+e.value))
   el('#cost').textContent='Выбрано '+choices.length+' · расходы до '+rub(choices.reduce((a,t)=>a+t.cost,0))+' · цены для гостей '+rub(choices.reduce((a,t)=>a+t.price,0))
   el('[data-a="commit"]').disabled=!choices.length||!pol.owner
  }
 }
 const submit=e=>{e.preventDefault();query(el('form input').value)}
 const click=e=>{
  const b=e.target.closest('button[data-a]')
  if(!b||b.disabled)return
  const [k,v]=b.dataset.a.split(':'),n=+v
  
  if(k==='lane'){lane=n;return draw()}
  if(k==='weather'||k==='load')return update(k)
  if(k==='showPlan'||k==='join')return update(k,{id})
  if(k==='limit'&&proposal!=null){const value=proposal;proposal=null;update('ceiling',{value});return show('rules')}
  if(k==='play'){
   live=!live;clearInterval(timer)
   if(live)timer=setInterval(()=>{
    if(panel||document.hidden||s.pause||pol.stop)return
    if(s.tick>=4){clearInterval(timer);live=false}
    update('next')
   },9500)
   return draw()
  }
  if(k==='next'||k==='restart'||k==='tab'){live=false;clearInterval(timer);lane=0}

  if(k==='close')return close()
  if(k==='question')return query(b.innerText)
  if(k==='guest'){session++;id=n;sub=0;return show('guest')}
  if(k==='sub'){sub=n;return show('guest')}
  if(k==='day'){sub=n;return show('day')}
  if(k==='nav'){close();return opts.nav(n)}
  if(k==='commit'){const ids=[...dialog.querySelectorAll('input:checked')].map(x=>+x.value);close();return update('batch',{ids})}
  if(k==='offer'){update('offer',{id,index:n});return show('trip')}
  if(k==='draft'){const ids=matches().map(g=>g.id);update('draft',{ids});return show('saved')}
  if(k==='restart'){close();s=initial21();opts.save(s);q='';filter=0;return update('init')}
  if(['next','pause','toggle','agree','alt','hand','pay','refuse','finish','approve','block'].includes(k))return update(k,{id:n})
  if(k==='tab'||k==='analytics'){close();tab=k==='tab'?n:2;return draw()}
  if(['seg','filter','today','clear'].includes(k)){
   q=k==='seg'?segments[n][1]:''
   filter=k==='today'?7:k==='filter'?n:0
   tab=0;limit=12;draw();el('#list').scrollIntoView({block:'start'});return
  }
  if(k==='list'){tab=0;draw();el('#list').scrollIntoView();el('#query').focus();return}
  if(k==='more'){limit+=24;el('#results').innerHTML=roster();return}
  chat=[];scope=null;proposal=null;waiting=false;session++;show(k)
 }
 const controller=new AbortController()
 for(const [type,fn] of Object.entries({input,click,submit}))root.addEventListener(type,fn,{signal:controller.signal})
 update('init')
 return ()=>{if(dialog.open)dialog.close();clearInterval(timer);session++;controller.abort();root.replaceChildren()}
}