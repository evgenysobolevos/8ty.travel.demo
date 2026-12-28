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
   const unit=101+(kind==='in'?k:kind==='arrival'?(k<18?k:k+46):kind==='past'?k:(k+day*17)%72)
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
  const hidden=item?.hidden===true
  if(key==='delay'&&s.review){why='Рейс задержан, ранний заезд уже подтверждён';action='Перенести встречу и проверить условия возврата с гостем'}
  const hard=key==='proposal'||key==='delay'&&s.review||['early','gift','move','ride','wait'].includes(key)||hidden||(key==='bath'&&!s.stock)
  const level=key==='privacy'?3:key==='faq'?1:policy.rights[item?.ref]||policy.mode
  const auto=key==='privacy'||(!hard&&(key==='faq'||level===3&&price<=policy.limit)&&s.auto&&!s.pause&&!policy.stop)
  const state=s.states[id]||{status:'open'}
  const reason=key==='proposal'?'Требуется выбор гостя':hidden?'Услуга скрыта. Нужна проверка сотрудника.':hard?'Нужно решение управляющего':level<3&&key!=='faq'?'Нет права L3':price>policy.limit?'Выше лимита':auto?'По правилу':'Автоматизация приостановлена'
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
  case 'offer':{
   const g=people[command.id],offer=g&&offers21(g,s,policy,all())[command.index]
   if(!offer)return source
   const i=incidents21.length+(s.offers||[]).length
   s.offers=[...(s.offers||[]),[s.tick,g.id,offer[3],offer[0],'',offer[1],0,'proposal',0]]
   apply(all().find(t=>t.id===i),'agree')
   break
  }
  case 'init':break
  case 'next':if(s.tick>=5)return source;s.tick++
   if(s.tick===1){
    const early=all().find(x=>x.key==='early')
    if(early&&['sent','open'].includes(early.status)){
     s.states[early.id]={status:'withdrawn',title:'Ранний заезд больше не нужен · встреча в 12:00 и дорога до заселения',price:0,cost:0,by:'8ty'}
     log(early,'Снял предложение раннего заезда после задержки рейса. Без списания.','review')
    }else if(early&&['booked','paid'].includes(early.status)){
     s.review=true
     log(early,'Нужна сверка раннего заезда после задержки. Заказ и оплату сохранил.','review')
    }
   }
   break
  case 'pause':s.pause=!s.pause;log(null,s.pause?'Пауза агента':'Агент продолжил смену');break
  case 'toggle':s.auto=!s.auto;log(null,s.auto?'Правила включены':'Действия только после проверки');break
  case 'batch':for(const x of all())if(command.ids.includes(x.id)&&!x.hidden&&x.key!=='privacy')apply(x,'agree');break
  case 'agree':case 'hand':case 'alt':apply(t,command.type);break
  case 'approve':case 'refuse':case 'pay':case 'finish':{
   if(!t)return source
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

const style21=":host{display:block;color:#171923;font:15px/1.48 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;--ink:#3834ea;--soft:#666d80;--line:#e6e9f1;--sky:#f1f3fc;--mint:#107259}*{box-sizing:border-box}button,input{font:inherit;color:inherit}button{border:0;background:none;cursor:pointer;padding:9px 13px;font-weight:550;border-radius:12px;font-size:14px;transition:background .16s}button:hover{background:#eef1fa}button:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #9997ff;outline-offset:2px}button:disabled{opacity:.5;cursor:default}h1,h2,h3,p{margin:0}h1{font-size:clamp(32px,3vw,44px);font-weight:550;letter-spacing:-.05em}h2{font-size:22px;letter-spacing:-.035em;font-weight:600;line-height:1.24}h3{font-size:16px;letter-spacing:-.015em}p{color:#51596c;margin:8px 0;max-width:70ch}small,.sub{display:block;color:var(--soft);font-size:13px;font-weight:400;line-height:1.5}.wrap{max-width:1240px;margin:auto;padding:6px 0 42px}.line,.flex,.tabs,.tools,.lead,.person,.choices{display:flex;align-items:center;gap:12px}.line{justify-content:space-between}.flex,.tools,.choices{flex-wrap:wrap;gap:8px}.tabs{gap:24px;border-bottom:1px solid var(--line);margin:5px 0 20px}.tabs button{padding:10px 0 12px;border-radius:0;color:var(--soft);border-bottom:2px solid transparent}.tabs button[aria-pressed=true]{color:var(--ink);border-color:currentColor}.tabs button:hover{background:none;color:var(--ink)}.card,.lead{background:white;border-radius:22px;margin:14px 0;padding:24px;border:1px solid var(--line);box-shadow:0 3px 12px #20355a03}.lead{background:radial-gradient(ellipse at 92% -18%,#e0e5ff,transparent 58%),linear-gradient(112deg,#fff,#f3f7ff);padding:26px;justify-content:space-between;gap:26px}.lead h2{font-size:clamp(24px,2.4vw,31px);font-weight:560;letter-spacing:-.04em}.lead p{margin-bottom:17px}.kicker{display:flex;align-items:center;color:var(--ink);font-weight:600;font-size:14px;gap:9px;margin-bottom:12px}.orb{border-radius:100%;display:inline-block;width:25px;height:25px;background:radial-gradient(circle at 30% 25%,white 4%,#88defe 21%,#706bfa 49%,#4732ec 68%,#f0a3ed 92%);box-shadow:0 3px 9px #6045ed33}.primary{background:var(--ink);color:white;padding:11px 16px}.primary:hover{background:#2925c9}.link{color:var(--ink)}.ghost{border:1px solid var(--line);background:white}.pill,.flag{padding:5px 10px;background:var(--sky);font-size:12px;font-weight:550;border-radius:20px;display:inline-block;color:#464aad}.green{color:var(--mint);background:#e8f7f1}.amber{color:#995010;background:#fff2df}.metrics{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:16px 0}.metric{border-left:1px solid var(--line);padding-left:22px;min-width:0}.metric:first-child{border:0;padding:0}.metric b{display:block;font-weight:550;font-size:clamp(22px,2.25vw,32px);letter-spacing:-.045em;line-height:1.3}.box{border-radius:17px;padding:17px;background:#f6f7fb;margin:12px 0}.lead .box{min-width:220px;background:#ffffffb8;margin:0}.lead .box b{display:block;font-size:26px;letter-spacing:-.045em;font-weight:560}.row{display:grid;grid-template-columns:1.1fr 1.65fr 1.65fr 18px;align-items:center;gap:16px;width:100%;text-align:left;padding:16px 4px;line-height:1.45;border-top:1px solid var(--line);border-radius:0;font-size:14px;font-weight:450}.row:first-child{border:0}.row strong{font-weight:610}.row:hover{background:#f8f9ff}.person{gap:10px;min-width:0}.avatar{display:grid;place-items:center;flex:none;width:39px;height:39px;border-radius:50%;font-weight:600;background:#eeedff;color:#5046b9}.a1{background:#e0f5f2;color:#176358}.a2{background:#fff0df;color:#874c1b}.a3{background:#f7e9f2;color:#934d7c}.chev{color:#777e90;font-size:22px}.pad{margin:16px 0}.search{display:flex;align-items:center;gap:8px;padding:4px 12px;background:#f5f6fa;border-radius:13px;margin:16px 0 12px}.search input{padding:9px 4px;font-size:15px;flex:1;background:none;border:0;min-width:0}.tools button{padding:7px 11px;color:#565c6c;font-size:13px}.tools button[aria-pressed=true]{background:#ececff;color:var(--ink)}.pair{display:grid;grid-template-columns:1fr 1fr;gap:14px}.pair .card{margin:0}.stat{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:11px 0;border-bottom:1px solid var(--line)}.stat:last-child{border:0}.stat b{text-align:right;font-size:14px}.bar{height:8px;background:#eef0f6;border-radius:6px;margin:6px 0 15px;overflow:hidden}.bar i{display:block;background:linear-gradient(90deg,#4f44f4,#7b93ff);border-radius:6px;height:100%}.segment{text-align:left;display:block;width:100%;margin:0}.segment b{font-size:32px;font-weight:500;display:block;margin:10px 0}.series{display:flex;align-items:end;justify-content:space-around;gap:6px;margin-top:20px}.series button{flex:1;padding:0 2px;min-width:0}.series i{display:block;background:#d7dcff;border-radius:7px 7px 2px 2px;margin:4px auto;max-width:70px}.series button:first-child i{background:var(--ink)}.series small{font-size:12px}summary{cursor:pointer;color:var(--ink);padding:9px 0}dialog{border:none;margin:0 0 0 auto;max-height:none;max-width:100%;width:565px;height:100dvh;background:#f6f7fb;padding:0;color:inherit;box-shadow:-15px 0 60px #25326418;overscroll-behavior:contain}dialog::backdrop{background:#18233b42;backdrop-filter:blur(4px)}dialog .top{position:sticky;top:0;background:#f6f7fbf5;z-index:2;padding:14px 20px;border-bottom:1px solid var(--line)}dialog .content{padding:4px 20px 30px}dialog .card{padding:19px;border-radius:18px}dialog h2{font-size:21px}dialog .row{grid-template-columns:1fr 1.4fr 18px}dialog .row>:nth-child(3){display:none}.bubble{padding:12px 16px;background:#eeefff;border-radius:16px;margin:12px 0 12px 26px;overflow-wrap:anywhere}.note{font-size:13px;color:var(--soft);margin-top:12px}.bad{color:#a03928}.toast{position:fixed;bottom:16px;left:50%;transform:translateX(-50%);border-radius:17px;background:#1a2137;color:white;padding:13px 20px;z-index:22;max-width:94vw}.empty{text-align:center;padding:25px 0;color:var(--soft)}.tick{font-size:13px;color:var(--mint)}.muted{color:var(--soft)}\n@media(max-width:1080px){.row{grid-template-columns:1fr 1.35fr 1fr 14px;gap:10px}.lead .box{min-width:170px}.metric{padding-left:12px}}\n@media(max-width:780px){.card,.lead{padding:17px;border-radius:17px}.lead{display:block}.lead .box{margin-top:15px}.metrics,.pair{grid-template-columns:1fr 1fr}.metric:nth-child(3){border:0;padding:0}.row,dialog .row{grid-template-columns:1fr 18px;gap:6px}.row>:first-child{grid-column:1}.row>:nth-child(2),.row>:nth-child(3){grid-column:1;padding-left:49px}.row>:last-child{grid-column:2;grid-row:1}.line{flex-wrap:wrap;gap:6px}.tabs{gap:17px}.tools{gap:3px}.tools button{padding:7px 8px}dialog .content{padding:0 10px 24px}.stat{font-size:14px}.series small{font-size:11px}.primary{font-size:14px}.toast{width:90%}}\n@media(max-width:550px){.pair{grid-template-columns:1fr}.series{gap:1px}.series button{font-size:12px}.tabs button{font-size:13px}.card{padding:14px}.lead h2{font-size:23px}.metric b{font-size:24px}dialog .top{padding:10px}.line h2{font-size:20px}.row>:nth-child(3){font-size:13px}.wrap{padding-top:0}} .wrap>.card:first-of-type{padding:12px 24px}.wrap>.card:first-of-type .metrics{margin:8px 0}.lead{padding:20px 24px}.tabs{margin:0 0 12px}.wrap>.card:first-of-type button{padding:5px 8px}.wrap>.card:first-of-type .line small{max-width:85%}.lead h2{text-wrap:balance}@media(max-width:600px){.wrap>.card:first-of-type,.lead{padding:14px}.lead .box{display:grid;grid-template-columns:1fr 1fr;gap:4px;padding:12px}.lead .box .stat{padding:3px}.lead .box b{grid-row:2}.lead .box small:last-of-type{grid-row:3}.lead .box button{grid-row:2;padding:0}.wrap>.card:first-of-type .line small{max-width:100%}}"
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
 const issues=()=>all().filter(t=>t.status==='open')
 const auto=()=>s.events.filter(e=>e.kind==='auto')
 const earned=()=>s.events.reduce((a,e)=>a+e.value,0)
 const minutes=()=>auto().reduce((a,e)=>a+all().find(t=>t.id===e.id).minutes,0)
 const who=g=>`<div class="person"><span class="avatar a${g.id%4}">${g.name[0]}${g.name.split(' ')[1][0]}</span><div><strong>${g.name}</strong><small>№ ${g.unit} · ${g.code}</small></div></div>`
 const lines=(a,empty='Пока нет записей')=>a.join('')||`<div class="empty">${empty}</div>`
 const row=(g,t)=>btn('guest:'+g.id,who(g)+`<span>${t?t.why:g.cat}<small>${t?t.reason:day(g.start)+' — '+day(g.end)}</small></span><span>${t?t.action+(t.price?' · '+rub(t.price):''):flag(kind[g.kind],g.kind==='in'?'green':'')+`<small>${g.bot?'В 8ty':'Без входа'} · визит ${g.visits}</small>`}</span><span class="chev">›</span>`,'row')
 const matches=()=>people.filter(g=>[true,g.kind==='arrival',g.kind==='in',g.kind==='future',g.kind==='past',g.visits>1,g.kind==='in'&&!g.end,g.kind==='arrival'&&!g.bot][filter]&&match21(g,q,s))
 const roster=()=>{
  const a=matches(),b=a.filter(g=>eligible21(g,s))
  return `<div class="line pad"><small>Найдено ${a.length} · профили смоделированы</small>${b.length?btn('audience','Аудитория · '+b.length,'link'):''}</div>`+lines(a.slice(0,limit).map(g=>row(g)),'Никого не нашёл. Попробуйте имя, D8101 или «семьи».')+(limit<a.length?btn('more','Показать ещё · '+(a.length-limit),'link'):'')
 }
 function main(){
  const todo=issues(),sent=all().filter(t=>t.status==='sent').length
  const story=todo[0]
  return `<section class="card"><div class="line"><small>${data.real?'Чепош Парк · PMS и бот':'Пример смены'} · 28 декабря 2026</small>${btn('source','Источник и даты ↗','link')}</div>
  <div class="metrics">${metric('Проживают',data.inhouse)}${metric('Заезжают',data.days[0][0])}${metric('Выезжают',data.leaving)}${metric('В боте из заезда',data.days[0][2]+' из '+data.days[0][0])}</div>
  <div class="line"><small>Рассылка на паузе · ${data.days[0][0]-data.days[0][2]} без входа. На стойке можно предложить план поездки.</small>${btn('today','Кого встретить →','link')}</div></section>
  <section class="lead"><div>${agent}<h2>${story?'Приоритет · '+(story.key==='move'?'отопление в доме № '+story.g.unit:story.why[0].toLowerCase()+story.why.slice(1)):'Нет новых решений'}</h2>
  <p>${story?story.g.name+' · '+story.action+'. ':''}Решено без участия персонала · ${auto().length}. ${sent?'Жду ответа гостя по '+sent+' решениям.':''} ${s.pause||pol.stop?'Автоматизация на паузе.':''}</p>
  <div class="choices">${story?btn('guest:'+story.g.id,'Рассмотреть →','primary'):btn('log','Проверить результат','primary')}${btn('ask','Спросить 8ty','link')}${btn('rules','Правила','link')}</div></div>
  <div class="box"><small>За смену · модель</small><b>${rub(earned())}</b><small>Оплаченные услуги</small><div class="stat">${minutes()} мин сэкономлено</div>${btn('log','Действия агента →','link')}</div></section>
  <div class="line pad"><small aria-live="polite">События · ${s.tick} из 5 · ${s.tick===1&&s.states[2]?.status==='withdrawn'?'Рейс задержан. Снял предложение раннего заезда без списания.':s.tick?incidents21.find(a=>a[0]===s.tick)[2]:'Утренний разбор'}</small>${s.tick<5?btn('next','Следующее событие →','ghost',disabled):btn('reset','Повторить смену','ghost',disabled)}</div>
  ${todo.length?`<section class="card"><div class="line"><h2>Требуют внимания · ${todo.length}</h2>${btn('batch','Решить вместе','link',disabled)}</div><div class="pad">${lines(todo.map(t=>row(t.g,t)))}</div></section>`:''}
  ${all().some(t=>['booked','sent','staff'].includes(t.status))?card('На контроле',all().filter(t=>['booked','sent','staff'].includes(t.status)).map(t=>`<div class="stat">${btn('guest:'+t.g.id,t.g.name+' · '+t.title,'link')}<small>${status[t.status]}</small></div>`).join('')):''}
  <section class="card" id="list"><div class="line"><h2>Все гости</h2>${btn('clear','Сбросить фильтры','link')}</div>
  <label class="search"><span>⌕</span><input id="query" aria-label="Поиск гостей" placeholder="Имя, номер, бронь или «постоянные без брони на январь»" value="${esc(q)}"></label>
  <div class="tools">${groups.map((x,i)=>pick('filter:'+i,x,filter===i)).join('')}</div><div id="results">${roster()}</div></section>`
 }
 function dashboard(){
  const total=data.days.reduce((a,b)=>a+b[0],0),inBot=data.days.reduce((a,b)=>a+b[2],0)
  const bar=(label,n,d)=>`<div class="line"><span>${label}</span><b>${n} из ${d} · ${d?(100*n/d).toLocaleString('ru-RU',{maximumFractionDigits:1})+'%':'—'}</b></div><div class="bar"><i style="width:${d?n*100/d:0}%"></i></div>`
  const a=data.bot,past=people.filter(g=>g.review)
  return card('Заезды · 28 декабря — 3 января',`<p>Брони · ${total} · ${inBot} в боте. Выберите день, чтобы проверить распределение.</p><div class="series">${data.days.map(([n,,b],i)=>btn('day:'+i,`${n}<i style="height:${Math.max(3,120*n/Math.max(...data.days.map(a=>a[0])))}px"></i><small>${day(i)}</small>`)).join('')}</div><div class="note">${data.real?'Данные админки Чепоша · 28.12.2026':'Учебная неделя'}</div>`)+
  (a?`<div class="pair">${card('Как используют 8ty',`<p>Аналитика бота · за всё время</p>${bar('Вошли',a.activated,a.base)+bar('Написали',a.dialog,a.activated)+bar('Признак покупки',a.buyersClassified,a.dialog)}<small>Покупатель в диалоге требует сверки с платежами.</small>`)}
  ${card('Обращения · '+a.requests,`<p>Участие сотрудника</p>${bar('Закрыл бот',a.bot,a.requests)+bar('Сотрудник',a.staff,a.requests)}${stat('Инвайты · отдельный реестр',data.invites.join(' из '))}<small>Разные выборки. Не складываем активации.</small>`)}</div>`:'')+
  (data.sales?card('Что заказывают в диалогах',`<p>25 обращений с признаком продажи · без подтверждения оплаты</p>${data.sales.map(([title,n])=>bar(title,n,25)).join('')}`)+card('Telegram · от приветствия до входа',`<p>Отдельная выборка за весь период</p>${bar('Отправлено',104,2024)+bar('Прочитано',70,104)+bar('Ответили',51,70)+bar('Вошли из ответивших',33,51)}<small>112 не найдены в Telegram, 3 ошибки или ограничения приватности.</small>`):'')+
  card('Смена · модель',`<div class="metrics">${metric('Повторные визиты',Math.round(100*people.filter(g=>g.visits>1).length/people.length)+'%')}${metric('Оценка · '+past.length+' ответов',past.length?(past.reduce((a,g)=>a+g.review,0)/past.length).toFixed(1)+'/5':'—')}${metric('Оплачено за услуги',rub(earned()))}${metric('Время команды',minutes()+' мин')}</div>${stat('В среднем за проживание в выборке',rub(Math.round(people.reduce((a,g)=>a+g.price,0)/people.length)))}${stat('Расходы по принятым решениям',rub(all().filter(t=>t.status==='done').reduce((a,t)=>a+t.cost,0)))}${btn('log','Проверить журнал →','link')}`)+
  (data.finance?card('Бронирования Чепоша',`<p>Срез PMS · 27.12.2026, 18:25 МСК</p>${data.finance.map(a=>stat(...a)).join('')}<small>В данных есть пропуски вебхуков и нет статусов отмен. Оборот броней не равен выручке отеля или вкладу агента.</small>`):'')
 }

 const act=(t,k,l,c='ghost')=>btn(k+':'+t.id,l,c,disabled)
 const label=t=>t.title||t.action
 const decision=t=>`<div class="box">${flag(status[t.status],t.status==='open'?'amber':'green')} <small class="pad">${t.why} · ${t.by||t.reason}</small><h3>${label(t)}</h3>
 ${t.price?stat('Цена для гостя',rub(t.price)):t.cost?stat('Расход отеля',rub(t.cost)):''}
 <div class="choices pad">${t.status==='open'?(!t.hidden?act(t,'agree',t.key==='early'||t.key==='ride'||t.key==='move'||t.key==='wait'?'Предложить гостю':'Утвердить','primary')+(t.alt?act(t,'alt',t.alt):''):'')+act(t,'hand','Поручить сотруднику','link'):t.status==='staff'?act(t,'finish','Задача выполнена','primary'):t.status==='sent'?act(t,'approve','Гость согласился','primary')+act(t,'refuse','Отказался'):t.status==='booked'?act(t,'pay','Оказано и оплачено','primary')+act(t,'refuse','Отменить заказ'):''}</div>
 <small>Демо · ${t.status==='open'?'Действие ждёт решения.':'Изменения только в сценарии.'}</small></div>`
 function history(g){
  return lines(s.events.filter(e=>!g||e.guest===g.id).map(e=>`<div class="stat"><div>${esc(e.text)}<small>${e.guest!=null?people[e.guest].name+' · ':''}${e.kind==='auto'?'8ty':e.kind==='result'?'Демо-ответ':'Управляющий'} · событие ${e.at}</small></div>${e.value?'<b>'+rub(e.value)+'</b>':e.guest!=null&&!g?btn('guest:'+e.guest,'Профиль','link'):''}</div>`),'Пока только бронь')
 }
 function profile(g){
  const ts=all().filter(t=>t.g.id===g.id),promo=g.marketing&&!s.off[g.id]
  const paid=ts.filter(t=>t.status==='paid').reduce((n,t)=>n+t.price,0)
  const offers=offers21(g,s,pol,ts)
  const info=ts.map(decision).join('')||'<p>Нерешённых вопросов нет.</p>'
  const plan=stat('Заезд · '+day(g.start),g.kind==='in'||g.kind==='past'?'Заселён ранее':'Ожидается')+ts.filter(t=>!['declined','withdrawn'].includes(t.status)).map(t=>stat(label(t),status[t.status])).join('')+stat('Выезд · '+day(g.end),g.kind==='past'?'Завершён':'До 12:00')
  return card('',who(g)+`<p>${g.cat} · ${day(g.start)} — ${day(g.end)}</p>${flag('Визит '+g.visits)} ${flag(g.bot?'В 8ty':'Без входа')} ${flag(promo?'Промо разрешено':'Без промо',promo?'green':'amber')}<div class="choices pad">${btn('askguest','Обсудить с 8ty','primary')}${btn('trip','План гостя →','link')}</div><small>Профиль и история смоделированы. Память личного агента недоступна.</small>`)+
   `<div class="tabs">${['Обзор','Поездка','История'].map((l,i)=>pick('sub:'+i,l,i===sub)).join('')}</div>`+
   (sub===1?card('План поездки',plan):sub===2?card('История гостя',history(g)+stat('Проживание · '+day(g.start),rub(g.price))+(g.previous?stat('Прошлые визиты · '+(g.visits-1),rub(g.previous)):'')+(g.review?stat('Отзыв',g.review+'/5'):'')):
   card('Решения 8ty',info)+card('Что известно отелю',`<p>${g.family?'Путешествует с семьёй':'Размещение для двоих'}<small>Бронь · ${day(g.start)} · подтверждено</small></p>${g.spa?'<p>Интерес к SPA<small>Диалог · 12 декабря · гипотеза</small></p>':''}${g.breakfast?'<p>Хочет завтрак в номер<small>Пожелание при бронировании · 21 декабря · подтверждено</small></p>':''}${g.winter?'<p>Приезжал прошлой зимой<small>История PMS · февраль 2026 · подтверждено</small></p>':''}${promo?btn('block:'+g.id,'Смоделировать отказ от промо','link',disabled):'<small>Коммерческие сообщения исключены.</small>'}`)+
   card('Возможности',lines(offers.map(([l,p,prob,why],i)=>stat(l+'<small>'+why+'</small>',rub(p)+' · '+prob+'%<br>'+btn('offer:'+i,'Предложить','link',disabled))),'Предложения отложены до следующего подходящего момента. Не дублирую предложения и учитываю согласие.')+'<small>Вероятности и цены в демо ориентировочные. Проценты не дают согласия на заказ.</small>')+
   card('Экономика гостя',stat('Проживание по брони',rub(g.price))+stat('Прошлые визиты',rub(g.previous))+stat('Услуги через 8ty · оплачено',rub(paid))+stat('Стоимость визитов и услуг',rub(paid+g.price+g.previous))+'<small>Модель. Вклад агента по услугам входит в итог один раз.</small>'))
 }
 function modal(){
  const g=people[id],ts=all().filter(t=>t.g.id===id)
  const eligible=matches().filter(g=>eligible21(g,s))
  const batch=issues().filter(t=>!t.hidden&&t.key!=='privacy')
  switch(panel){
   case 'guest':return profile(g)
   case 'ask':case 'askguest':return card(panel==='ask'?'Разбор смены':g.name+' · разбор',`<p>Спроси про приоритеты, деньги, альтернативы или правила. Ответы по данным сценария.</p>`+
   chat.map(([x,y])=>`<div class="bubble">${esc(x)}</div><p>${esc(y)}</p>`).join('')+`<form class="search"><input maxlength="240" aria-label="Спросить агента" placeholder="Что сделать первым?"><button class="primary" type="submit">↑</button></form><div class="tools">${['Что срочно?','Почему так?','Альтернатива','Сколько заработали?','Что агент сделал сам?',...(panel==='askguest'?['Что предложить?']:[])].map((x,i)=>btn('question:'+i,x)).join('')}</div>`+
   (panel==='askguest'?btn('guest:'+id,'К решениям гостя →','link'):issues()[0]?btn('guest:'+issues()[0].g.id,'Открыть приоритет →','link'):''))
   case 'source':return card('Границы данных',`<p>${data.real?'Источник — «Гости & Брони» и «Конверсия & Боты» Чепоша. Срез на 28 декабря 2026. Смена и аналитика используют агрегаты.':'Пример без подключения к PMS.'}</p><p>Заезды, проживание и выезды могут пересекаться. Их нельзя складывать для подсчёта уникальных людей.</p><p>Реестр ниже — демонстрационные профили с условными номерами, визитами, предпочтениями и ценами. Действия не меняют PMS, сообщения не отправляются.</p>`+btn('analytics','Открыть аналитику','primary'))
   case 'log':return card('Журнал смены',stat('Время по нормативам',minutes()+' мин')+stat('Оплачено в модели',rub(earned()))+history())
   case 'trip':return card('Вид гостя · '+g.name,`<p>${g.cat} · ${day(g.start)} — ${day(g.end)}</p>`+lines(ts.filter(t=>['sent','booked','paid','done'].includes(t.status)&&!['privacy','gift'].includes(t.key)).map(t=>stat(t.title,t.status==='sent'?'Нужно ваше согласие':status[t.status])),'В плане пока только проживание.')+btn('guest:'+id,'Вернуться в профиль','link'))
   case 'rules':return card('Самостоятельность агента',`<p>Уровень L${pol.mode} · лимит услуги ${rub(pol.limit)}. ${pol.stop?'Автоматизация остановлена в «Операциях».':''}</p>`+stat('L1','Ответы по каталогу')+stat('L2','Решает управляющий')+stat('L3','Подтверждённые заказы в лимите')+`<p>Доплаты и переселение требуют согласия. Отказ от промо действует даже на паузе.</p><div class="choices">${btn('pause',s.pause?'Возобновить':'Пауза агента','ghost',disabled)}${btn('toggle',s.auto?'Только с проверкой':'Разрешить по правилам','ghost',disabled)}${opts.nav?btn('nav:8','Полномочия →','link'):''}${btn('reset','Сбросить демо','link',disabled)}</div>`)
   case 'batch':return card('Согласовать выборочно',`<p>Отметьте решения. Платные услуги потребуют ответа гостя. Скрытые позиции передаются сотруднику отдельно.</p>`+lines(batch.map(t=>`<label class="stat"><input type="checkbox" value="${t.id}"><span>${t.g.name} · ${t.action}<small>${t.price?'Цена '+rub(t.price):'Расход '+rub(t.cost)}</small></span></label>`))+`<p id="cost">Ничего не выбрано</p>`+btn('commit','Согласовать выбранные','primary','disabled'))
   case 'audience':return card('Кого можно вернуть',`<p>Из ${matches().length} выбрано ${eligible.length}. Только выехавшие с согласием, без январской брони. Рассылка отключена.</p>`+btn('draft','Сохранить аудиторию','primary',disabled)+eligible.map(g=>row(g)).join(''))
   case 'saved':return card('Черновик · '+s.draft.length,`<p>Сохранены только разрешённые профили. Новые отказы исключат гостя автоматически.</p>`+(opts.nav?btn('nav:12','Перейти в привлечение','primary'):'')+s.draft.map(k=>row(people[k])).join(''))
   case 'reset':return card('Повторить смену?',`<p>Будут сброшены только решения и аудитория этой демонстрации.</p>`+btn('restart','Сбросить сценарий','primary',disabled))
   case 'day':return card('Заезд · '+day(sub),stat('Брони',data.days[sub][0])+stat('Оплачено',data.days[sub][1]??'Нет данных')+stat('В боте',data.days[sub][2])+`<p>Профили для демонстрации</p>`+people.filter(g=>g.start===sub).map(g=>row(g)).join(''))
  }
 }

 root.innerHTML='<style>'+style21+'</style><div class="wrap"></div><dialog aria-label="Гости · детали"></dialog>'
 const el=k=>root.querySelector(k),dialog=el('dialog')
 function draw(){
  el('.wrap').innerHTML=`<div class="line"><h1>Гости</h1><div class="flex">${flag(pol.owner?'Демо · без отправки':'Только просмотр')}${btn('log','Журнал','link')}</div></div><div class="tabs">${['Гости','Сегменты','Аналитика'].map((l,i)=>pick('tab:'+i,l,i===tab)).join('')}</div>`+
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
 function query(text){
  if(!text.trim())return
  const personal=panel==='askguest',ts=personal?all().filter(t=>t.g.id===id):all()
  const t=ts.find(t=>t.status==='open')||ts.find(t=>['booked','sent'].includes(t.status))||ts[0]
  const paid=ts.filter(t=>t.status==='paid').reduce((n,t)=>n+t.price,0)
  const x=text.toLowerCase(),a=ts.filter(t=>t.by==='8ty')
  const answer=/сколько|деньг|выруч|заработ|оплат/.test(x)?'Оплачено за услуги '+rub(paid)+'. Подтверждено без оплаты ещё '+rub(ts.filter(t=>t.status==='booked').reduce((n,t)=>n+t.price,0))+'. Это модель, проживание отдельно.':
   /предлож|продать|подход/.test(x)&&personal?(offers21(people[id],s,pol,ts).map(([name,price,,why])=>name+' · '+rub(price)+' — '+why).join('. ')||'Сейчас не предлагаю. Проверяю согласие, статус и открытые вопросы.'):
   /сам|выполн/.test(x)?(a.map(t=>t.g.name+' · '+t.title).join('. ')||'Самостоятельных действий пока нет.'):
   /правил|полномоч|лимит/.test(x)?'Действует L'+pol.mode+', предел '+rub(pol.limit)+'. По цене выше лимита спрошу управляющего.':
   !t?'Срочных решений нет. Проверьте пожелания в профиле.':
   /альтер|иначе|другой/.test(x)?(t.alt||'Рекламные сообщения обязательны к отключению.')+'. Изменений не вносил.':
   /почему|объясни/.test(x)?t.why+'. '+t.reason+'. '+(t.cost?'Затраты '+rub(t.cost)+'. ':'')+(t.alt?'Другой вариант — '+t.alt.toLowerCase()+'.':''):
   /сроч|перв|приор|рекоменд|решен|делать|план/.test(x)?t.g.name+' · '+t.why+'. '+label(t)+'. '+status[t.status]+'.':
   'Могу объяснить приоритет, альтернативу, лимит, оплату и действия агента. Для поручения откройте решение в профиле.'
  chat.push([text,answer]);show(panel);dialog.scrollTop=dialog.scrollHeight;el('form input').focus()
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
  if(k==='close')return close()
  if(k==='question')return query(b.innerText)
  if(k==='guest'){id=n;sub=0;return show('guest')}
  if(k==='sub'){sub=n;return show('guest')}
  if(k==='day'){sub=n;return show('day')}
  if(k==='nav'){close();return opts.nav(n)}
  if(k==='commit'){const ids=[...dialog.querySelectorAll('input:checked')].map(x=>+x.value);close();return update('batch',{ids})}
  if(k==='offer')return update('offer',{id,index:n})
  if(k==='draft'){const ids=matches().map(g=>g.id);update('draft',{ids});return show('saved')}
  if(k==='restart'){close();s=initial21();opts.save(s);q='';filter=0;return update('init')}
  if(['next','pause','toggle','agree','alt','hand','pay','refuse','finish','approve','block'].includes(k))return update(k,{id:n})
  if(k==='tab'||k==='analytics'){close();tab=k==='tab'?n:2;return draw()}
  if(['seg','filter','today','clear'].includes(k)){
   q=k==='seg'?segments[n][1]:''
   filter=k==='today'?7:k==='filter'?n:0
   tab=0;limit=12;draw();el('#list').scrollIntoView({block:'start'});return
  }
  if(k==='more'){limit+=24;el('#results').innerHTML=roster();return}
  chat=[];show(k)
 }
 const controller=new AbortController()
 for(const [type,fn] of Object.entries({input,click,submit}))root.addEventListener(type,fn,{signal:controller.signal})
 update('init')
 return ()=>{if(dialog.open)dialog.close();controller.abort();root.replaceChildren()}
}