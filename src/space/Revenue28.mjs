import {day,cash,signed,calendar,resources,plan,start,advance,command,ask,ledger,forecast,names,market} from './director28.mjs'
const scene=`<svg viewBox="0 0 500 350" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#d0d5ff"/><stop offset="1" stop-color="#fff3db"/></linearGradient><path id="pine" d="M0 0l-7 22h3l-7 17h4l-7 15h28L7 39h4L4 22h3Z"/></defs><rect width="500" height="350" fill="url(#sky)"/><circle cx="358" cy="111" r="44" fill="#fffae7"/><path fill="#bcbff0" d="M0 205L115 135 145 148 228 68 324 155 422 95 500 168V350H0"/><path fill="#e7e8ff" d="M161 132L228 68 281 116 238 95 250 122 210 96Z"/><path fill="#929adf" d="M0 177L92 151 148 188 230 130 271 159 323 148 391 187 500 119V350H0"/><path fill="#6874c7" d="M0 168Q178 182 293 222L500 153V350H0"/><path fill="#d5ddff" d="M0 244Q330 260 500 183V350H0"/><path fill="#fff" d="M0 286Q220 213 500 269V350H0"/>${Array.from({length:42},(_,i)=>'<use href="#pine" fill="#555eac" transform="translate('+(i*13)+' '+(213-Math.max(0,i-18)*2-12*Math.sin(i))+') scale('+(0.4+i%4*.12)+')"/>').join('')}<path fill="#343577" d="M243 291L304 185 373 282 373 298 243 298Z"/><path fill="#514f9f" d="M304 185L406 200 465 285 373 298Z"/><path fill="#fff" d="M236 289L303 176 410 192 473 282 459 282 400 205 310 191 245 294Z"/><path fill="#ffd7a3" d="M264 286L304 213 350 286Z"/><path stroke="#353570" stroke-width="4" d="M304 210V287M282 251H332"/><path fill="#bac5ff" d="M0 285Q280 334 500 273V350H0"/><path fill="#7376cb" d="M55 350Q318 279 500 316V350Z"/><g fill="#303475"><use href="#pine" transform="translate(449 160) scale(3)"/><use href="#pine" transform="translate(497 103) scale(4.5)"/><use href="#pine" transform="translate(188 195) scale(2.4)"/></g></svg>`
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(k,v,c='')=>'<button type="button" class="'+c+'" data-action="'+k+'">'+v+'</button>'
const row=(k,v)=>'<div class="line"><span>'+k+'</span><b>'+v+'</b></div>'
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0)
const tile=(k,v,f)=>'<article><small>'+k+'</small><strong>'+v+'</strong><small>'+f+'</small></article>'
const feed=a=>'<div class="flow">'+a.map(x=>'<div class="event"><small>'+day(x.d)+'</small><div>'+esc(x.text)+'</div></div>').join('')+'</div>'
const select=(k,l,v,a)=>'<label>'+l+'<select name="'+k+'">'+a.map(x=>{const [key,label]=Array.isArray(x)?x:[x,x];return '<option value="'+key+'" '+(+v===key?'selected':'')+'>'+label+'</option>'}).join('')+'</select></label>'
export function mount28(host,opts={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 let s=opts.state||start(),tab=opts.view||'sales',n=7,offset=0,cell=null,error='',timer=null,prompt=null,dialog=[],notice='',old=null
 const ctrl=new AbortController()
 const on=(k,f)=>root.addEventListener(k,f,{signal:ctrl.signal})
 function pause(){clearInterval(timer);timer=null}
 function send(type,extra={}){
  try{
   const next=command(s,{type,v:s.v,...extra})
   if(opts.persist?.(next,s.v)===false)throw Error('План изменён в другой сессии. Обновите страницу.')
   s=next;error='';cell=null;prompt=null
   notice=type==='day'?'':s.events[0].text
  }catch(e){error=e.message;pause()}
 }
 function draw(){
  const p=plan(s),a=s.active||p.best,l=ledger(s),f=opts.facts
  const sorted=p.plans.slice().sort((x,y)=>y.gain-x.gain)
  const pending=!s.active&&a.id!=='hold'&&s.skipped!==s.day
  const title=s.active?'В работе · '+a.title:p.reason|| (s.skipped===s.day?'Решение отложено':a.title)
  const status=s.active?s.active.source+' · выполняю':s.paused?'На паузе':pending?(s.level===1?'Только рекомендация':'Нужно ваше решение'):'Под наблюдением'
  const nav=[['sales','Утро'],['ops','Операции'],['agent','Агент'],['log','Эффект'],['rules','Полномочия']]
  const question=['Почему выбран этот вариант?','Что у конкурентов?','Без робота','Какой риск?','Сколько заработали?']
  let h='<style>'+css28+'</style>'
  if(opts.compact){
   root.innerHTML=h+'<header class="tiny"><div><b>'+title+'</b><small>'+day(s.day)+' · Демо · '+status+'</small></div>'+btn('full','Спрос и тарифы →','ghost')+'</header>';return
  }
  h+='<div class="shell"><header><div class="row"><span class="logo">8ty</span><small>Чепош Парк　/　Спрос и тарифы</small></div><div class="row"><span class="tag">Симуляция · без отправок</span>'+(opts.exit?btn('exit','К разделу','link'):'')+'</div></header>'
  h+='<header><h1>'+({sales:'Доброе утро',ops:'План отеля',agent:'Коммерческий директор',log:'Экономика',rules:'Полномочия'})[tab]+'</h1><div class="row clock"><b>'+day(s.day)+' 2027</b>'+btn('play',timer?'Ⅱ Пауза':'▷ Автоход')+btn('day','Завтра →')+'</div></header>'
  h+='<nav>'+nav.map(([k,v])=>btn('tab:'+k,v,k===tab?'on':'')).join('')+'</nav>'
  if(timer)h+='<small role="status">Каждые 12 секунд проходит один учебный день. Неподтверждённое предложение истекает. Автоматические решения действуют в рамках полномочий.</small>'
  if(error)h+='<div role="alert" class="alert">'+esc(error)+'</div>'
  if(notice)h+='<header class="tag" role="status">'+esc(notice)+btn('clear','Закрыть','link')+'</header>'
  const actions=s.active?btn('pause','Приостановить','ghost'):s.paused?btn('resume','Возобновить','primary'):pending&&s.level>=2?btn('review','Проверить и согласовать','primary')+btn('decline','Пропустить','ghost'):btn('tab:rules','Проверить правила','primary')
  const runner=sorted.find(x=>!x.blocked&&x.id!==a.id)
  const history=s.trials.slice(-5)
  const latest=history.at(-1)
  const description=p.reason?'Кампания не запущена. Подтверждённые заезды сохраняю.':s.skipped===s.day?'Сегодня оставляю обычные продажи. Завтра заново проверю спрос.':a.id==='spa'?'Сохраняю цену номера. Предлагаю включить SPA в стоимость для '+a.slots.length+' заездов. Визит обойдётся отелю в 1 700 ₽.':a.id==='hold'?'У альтернатив нет достаточного прироста в заданных пределах. Оставляю обычные продажи.':a.id==='closed'?'Ограничиваю скидку 10% отдельным предложением. Публичный тариф сохранён.':a.id==='ota'?'Дополнительные продажи покрывают комиссию 18%. Сохраняю общий лимит номеров.':a.id==='raise'?'Спрос позволяет сохранить маржу при меньшем числе гостей.':'Предложение на сайте отеля сохраняет цену и исключает комиссию посредника.'
  if(tab==='sales'){
   h+='<article class="hero">'+scene+'<span class="label">✦　'+status+'　·　'+day(p.from)+' – '+day(p.from+6)+'</span><h2>'+title+'</h2><p>'+description+'</p>'
   if(a.gain&&s.skipped!==s.day&&runner&&a.gain>runner.gain)h+='<p>Преимущество перед '+(runner.id==='ota'?'продажей через OTA':'альтернативой «'+runner.title+'»')+' — '+cash(a.gain-runner.gain)+'.</p>'
   if(a.gain&&s.skipped!==s.day)h+='<div class="col"><div class="value">'+signed(a.gain)+'</div><small>Прогноз прироста маржи к обычным продажам</small></div>'
   h+='<div class="row">'+actions+btn('tab:agent','Обсудить','ghost')+'</div></article>'
   h+='<div class="tiles">'+tile('Маржа по выездам',cash(l.realized),l.done.length+' завершённых броней')+tile('Вклад кампаний',signed(sum(s.trials,x=>x.delta)),'Оценка сверх обычных продаж')+tile('Бюджет продвижения',cash(l.available),'В резерве '+cash(l.reserve))+'</div>'
   h+='<div class="pair"><article><header><h2>Что сделал агент</h2>'+btn('tab:log','История →','link')+'</header>'+feed(s.events.slice(0,4))+'</article><article><h2>Варианты на неделю</h2><small>Прирост маржи относительно обычных продаж</small>'
   const max=Math.max(1,...sorted.map(x=>Math.abs(x.gain)))
   for(const x of sorted)h+='<div class="col"><header><span>'+x.title+'</span><b class="'+(x.id===a.id?'money':'')+'">'+signed(x.gain)+'</b></header><div class="bar"><i class="'+(x.id===a.id?'best':'')+'" style="width:'+Math.abs(x.gain)*100/max+'%"></i></div>'+(x.blocked?'<small>'+x.blocked+'</small>':'')+'</div>'
   h+='</article></div>'
   h+='<details><summary>Как получился прогноз · '+day(p.from)+' – '+day(p.from+6)+'</summary>'+economy(a,p)+'<p>Для каждого предложения я проверяю пересечения ночей и смен, сравниваю маржу с обычными продажами на тех же датах. Расчётная конверсия зависит от цены, рынка и прошлых откликов. Это учебная оценка.</p></details>'
   h+='<details><summary>Рынок · '+cash(p.m.median)+' за ночь　/　наш тариф '+cash(p.m.rack)+'</summary><p>Учебная выборка. Одинаковые даты, два гостя, возвратный тариф без питания со сборами. Медиана шести сравнимых цен влияет на прогноз спроса.</p>'+p.m.quotes.map(q=>row(q.name+(q.reason?' · '+q.reason:''),cash(q.price))).join('')+'</details>'
   if(f)h+='<details><summary>Чепош Парк · срез админки 31 декабря 2026</summary><p>В отеле 63 проживающих, 31 заезд и 4 выезда. На ближайшие семь дней 142 брони. Изменение реестра с 29 по 31 декабря по сопоставимым датам заезда</p>'+[0,7,14].map((j,i)=>{const a=f.series.slice(j+4,j+11).filter(x=>x!=null);return row((4+j)+'–'+(10+j)+' января · '+a.length+' дат',f.weeks[i]+' → '+sum(a,x=>x))}).join('')+'<small>16 января в отчёте отсутствует. По числу броней нельзя восстановить свободные дома. Архив не участвует в учебном ценообразовании.</small></details>'
  }
  if(tab==='ops'){
   const series=forecast(s,n)
   h+='<article><header><h2>Занятость · '+day(s.day)+' – '+day(s.day+n-1)+'</h2><nav>'+[7,30,90].map(x=>btn('len:'+x,x+' дн.',x===n?'on':'')).join('')+'</nav></header><strong>'+sum(series,x=>x.count)+' ночей занято из '+sum(series,x=>x.cap)+' доступных</strong><div class="graph">'+series.map(x=>'<i title="'+day(x.d)+' · '+x.count+' занято, прогноз '+x.projected[1]+'" style="height:'+x.projected[1]*12.5+'%"><b style="height:'+100*x.count/Math.max(1,x.projected[1])+'%"></b></i>').join('')+'</div><small>Синий — занято · светлый — ожидаемые продажи. Три сценария по истории откликов и дням недели — '+[0,1,2].map(i=>sum(series,x=>x.projected[i])).join(' / ')+' ночей. Учебная модель.</small></article>'
   const from=s.day+offset
   h+='<article><header><h2>Шахматка</h2><div class="row">'+btn('prev','←')+'<b>'+day(from)+' – '+day(from+6)+'</b>'+btn('forward','→')+'</div></header><div class="cells"><span></span>'+Array.from({length:7},(_,i)=>'<small>'+parseInt(day(from+i))+'</small>').join('')
   names.forEach((name,room)=>{
    h+='<b>'+name+'</b>'
    for(let d=from;d<from+7;d++){
     const x=calendar(s,d)[room],k=x.kind==='free'&&s.skipped!==s.day&&a.slots.some(o=>o.room===room&&o.in<=d&&o.out>d)?'plan':x.kind
     const label={plan:'План',free:'Свободно',order:'Бронь',base:'Занято',repair:'Ремонт'}[k]
     h+='<button aria-label="'+name+' · '+day(d)+' · '+label+'" data-action="cell:'+room+':'+d+'" class="'+k+'">'+label[0]+'</button>'
    }
   })
   h+='</div><small>З — базовая загрузка · Б — новая бронь · П — план · С — свободно · Р — ремонт. Нажмите ночь для проверки.</small>'
   if(cell){
    const [room,d]=cell,x=calendar(s,d)[room],o=x.o
    h+='<div class="stack"><h3>'+names[room]+' · '+day(d)+'</h3>'+(o?row(day(o.in)+' – '+day(o.out),cash(o.gross))+row('Маржа до общих затрат',cash(o.value)):x.kind==='base'?'Подтверждённое размещение защищено.':btn('repair',x.kind==='free'?'Закрыть ночь на ремонт':'Вернуть ночь в продажу'))+'</div>'
   }
   h+='</article>'
   const real=resources(s),combined=resources(s,s.skipped===s.day||a.id==='hold'?[]:a.slots)
   h+='<article><header><h2>Уборка и кухня</h2><span class="tag">'+(s.robot?'Робот на смене':'Ручная уборка')+'</span></header><div class="scroll"><table><tr><th>Дата</th><th>Выезды</th><th>Уборка</th><th>Порции</th><th>Закупка</th><th>Затраты</th></tr>'
   const days=combined.filter(x=>x.d>=s.day&&x.d<s.day+14)
   for(const x of days){
    const d=real.find(y=>y.d===x.d)
    h+='<tr><td>'+day(x.d)+'</td>'+['checkouts','minutes','portions','packs','cost'].map(k=>{const val=d?.[k]||0;return '<td>'+val+(x[k]!==val?' → '+x[k]:'')+(k==='minutes'?' мин':k==='cost'?' ₽':k==='packs'?' уп.':'')+'</td>'}).join('')+'</tr>'
   }
   h+='</table></div><small>Дополнительная нагрузка новых броней на ближайшие 14 дней сверх базовой смены. Стрелка показывает возможное изменение при продаже всей квоты. Покупки и задания возникают только по броням. Упаковка на 6 порций стоит 740 ₽. Сверхурочные — 10 ₽/мин.</small></article>'
  }
  if(tab==='agent'){
   h+='<article><span class="label">✦　Обсуждение · '+day(s.day)+'</span><h2>'+title+'</h2><p>'+description+'</p><div>'+row('Резерв',cash(l.reserve))+row('Прогноз прироста',signed(a.gain))+'</div>'+dialog.map(([q,v])=>'<div class="bubble user">'+esc(q)+'</div><div class="bubble">'+esc(v)+'</div>').join('')+'<div class="row">'+question.map((x,i)=>btn('ask:'+i,x)).join('')+'</div><form id="chat"><input aria-label="Вопрос агенту" placeholder="Например, почему не скидка 10%?" maxlength="400" required><button class="primary">Спросить</button></form><small>Ответы рассчитываются локально по темам выше. Чат не запускает кампании и не меняет условия.</small><div class="row">'+btn('tab:sales','Вернуться к плану','primary')+btn('tab:rules','Полномочия')+'</div></article>'
  }
  if(tab==='log'){
   h+='<article><h2>Маржа с начала пилота</h2><div>'+row('Выручка по завершённым заездам',cash(sum(l.done,o=>o.gross)))+row('Ночи, комиссия, SPA',cash(-sum(l.done,o=>o.gross-o.value)))+row('Расходы на кампании',cash(-l.spend))+row('Смены и продукты',cash(-l.ops))+row('Маржа после расходов',cash(l.realized))+row('В будущих бронях до общих затрат',cash(l.open))+'</div><small>Учебная модель новых продаж. Базовые проживания и постоянные расходы отеля исключены. Общие расходы учитываются в день возникновения.</small></article>'
   h+='<article><h2>Чему научился агент</h2>'+(latest?'<div class="stack"><p>Последняя кампания · '+p.plans.find(x=>x.id===latest.id).title+'. Получено броней '+latest.bought+' из '+latest.count+'. Отклонение от ожиданий '+signed(latest.delta-latest.estimate)+'.</p><div>'+row('Средняя ошибка эффекта за '+history.length+' кампаний',cash(sum(history,x=>Math.abs(x.estimate-x.delta))/history.length))+row('Смещение прогноза',signed(sum(history,x=>x.estimate-x.delta)/history.length))+'</div></div>':'')+'<p>Отклик считаю отдельно для каждого предложения по последним 12 запускам. Добавляю три условных покупки на пять показов, чтобы один ответ не определял следующий тариф.</p>'
   for(const x of p.plans.filter(x=>x.id!=='hold')){
    const runs=s.trials.filter(t=>t.id===x.id).slice(-12)
    h+=row(x.title,(runs.length?sum(runs,t=>t.bought)+' из '+sum(runs,t=>t.count):'Нет истории')+' · прогноз '+Math.round(x.conversion*100)+'%')
   }
   h+='</article><article><h2>Прогноз и результат</h2><div class="scroll"><table><tr><th>Запуск</th><th>Предложение</th><th>Брони</th><th>Прогноз</th><th>К базе</th></tr>'+s.trials.slice().reverse().map(t=>'<tr><td>'+day(t.d)+'</td><td>'+p.plans.find(x=>x.id===t.id).title+'</td><td>'+t.bought+' / '+t.count+'</td><td>'+signed(t.estimate)+'</td><td>'+signed(t.delta)+'</td></tr>').join('')+'</table></div><small>Оценка против обычных продаж в симуляции, с корректировкой отмен. Не прибавляется к марже. Без контрольной группы причинный эффект не установлен.</small></article><article><h2>Журнал действий</h2>'+feed(s.events)+'</article>'
  }
  if(tab==='rules'){
   h+='<article><h2>Что можно поручить агенту</h2><p>L1 — только анализ. L2 — запуск после вашего решения. L3 — агент сам применяет прямой тариф, промокод и повышение в заданных пределах с резервом до 5 000 ₽. SPA и OTA всегда требуют согласования.</p><form class="stack" id="policy"><div class="filters">'+[
    select('level','Полномочия',s.level,[[1,'L1 · Анализ'],[2,'L2 · Согласование'],[3,'L3 · Автономно']]),
    select('budget','Бюджет пилота, ₽',s.budget,[0,10000,30000,55000,100000,200000]),
    select('cap','Скидка до, %',s.cap,[0,5,10,15]),select('up','Повышение до, %',s.up,[0,5,10]),
    select('cost','Затраты на ночь, ₽',s.cost,[4500,7500,12000,20000]),select('spa','Места SPA',s.spa,[0,2,5,8]),
    select('staff','Резерв смены, мин',s.staff,[0,30,60,90]),select('robot','Робот',s.robot,[[0,'Недоступен'],[1,'В работе']]),
    select('verified','Фонд PMS',s.verified,[[1,'Сверен'],[0,'Нужна сверка']])].join('')+'</div><small>Сохранение изменений отзывает старое разрешение и пересчитывает план. На L3 агент может сразу запустить новую кампанию в пределах правил. Уже принятые брони сохраняются.</small><button class="primary">Применить правила</button></form><div class="row">'+btn(s.paused?'resume':'pause',s.paused?'Возобновить':'Остановить продвижение')+btn('reset','Сбросить демо','link')+'</div></article>'
   if(opts.legacy)h+='<article><h3>Лаборатория v27</h3><p>Отдельный учебный расчёт. Не меняет историю отеля.</p>'+btn('legacy','Открыть расчёт v27')+'</article>'
  }
  h+='<footer><small>Учебная модель · восемь домов · тарифы и события смоделированы</small>'+btn('reset','Сначала','link')+'</footer></div>'
  root.innerHTML=h
  if(prompt){
   const el=document.createElement('dialog')
   el.innerHTML='<div class="stack"><h2>'+a.title+'</h2><p>'+day(p.from)+' – '+day(p.from+6)+' · до '+a.slots.length+' заездов. Базовый тариф '+cash(p.m.rack)+' на первую ночь.</p>'+economy(a,p)+'<small>Только симуляция. Принятые брони сохраняются при остановке. Новые показы прекращаются после квоты или при смене правил.</small><div class="row">'+btn('approve','Согласовать в демо','primary')+btn('cancel','Вернуться')+'</div></div>'
   root.append(el);el.addEventListener('cancel',()=>{prompt=null});el.showModal()
  }
 }
 function economy(a,p){
  return '<div>'+row('Резерв на продвижение и ресурсы',cash(a.reserve))+row('Маржа без изменений',cash(p.plans[0].scenario[1]))+row('С предложением',cash(a.scenario[1]))+row('Прирост маржи',signed(a.gain))+row('От слабого спроса до высокого',signed(Math.min(...a.diff))+' … '+signed(Math.max(...a.diff)))+'</div><details><summary>Посмотреть заезды и цены</summary>'+a.slots.map(o=>row(names[o.room]+' · '+day(o.in)+' – '+day(o.out),cash(o.gross)+' / '+cash(o.value))).join('')+'<small>Цена / остаток до расходов смены, закупки и продвижения.</small></details>'
 }
 function chat(q){dialog.push([q,ask(s,q)]);draw();root.querySelector('input')?.focus()}
 on('submit',e=>{
  e.preventDefault();pause()
  if(e.target.id==='chat')return chat(e.target.querySelector('input').value)
  const patch=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,['verified','robot'].includes(k)?!!Number(v):Number(v)]))
  send('policy',{patch});draw()
 })
 on('click',e=>{
  const action=e.target.closest('button')?.dataset.action
  if(!action)return
  const [k,v,i]=action.split(':')
  const playing=!!timer
  pause();notice='';error=''
  if(k==='exit')return opts.exit()
  if(k==='full')return opts.open()
  if(k==='legacy')return opts.legacy()
  if(k==='tab'){tab=v;cell=null}
  else if(k==='ask')return chat(question[+v])
  else if(k==='play'){
   if(!playing)timer=setInterval(()=>{if(!document.hidden){send('day');draw()}},12000)
  }
  else if(k==='review')prompt=s.v
  else if(k==='cancel')prompt=null
  else if(k==='approve'&&prompt!==s.v){prompt=null;error='Откройте расчёт повторно'}
  else if(k==='cell')cell=[+v,+i]
  else if(k==='repair'&&cell)send(k,{room:cell[0],d:cell[1]})
  else if(k==='prev'||k==='forward'){offset=Math.max(0,Math.min(83,offset+(k==='prev'?-7:7)));cell=null}
  else if(k==='len')n=+v
  else if(k==='reset'){
   if(confirm('Удалить историю учебного отеля и вернуться к первому утру?')){
    const next={...start(),v:s.v+1}
    if(opts.persist?.(next,s.v)!==false){s=next;dialog=[];cell=null;offset=0;tab='sales'}
   }
  }else send(k)
  draw()
  if(k==='tab'||k==='day')host.scrollIntoView({block:'start'})
 })
 on('focusin',e=>{if(e.target.matches('input,select')){pause()}})
 draw()
 return ()=>{pause();ctrl.abort();root.replaceChildren()}
}

const css28=":host{display:block;width:100%;min-width:0;box-sizing:border-box;container-type:inline-size;color:#1c2131;--sub:#626b7e;--accent:#392adc;--line:#e6e9f2;--shade:#f2f4f9;font:16px/1.48 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;font-variant-numeric:tabular-nums}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit;min-width:0}button,select{cursor:pointer;border:none;font-size:15px;line-height:1.35;font-weight:550;border-radius:13px;background:var(--shade);padding:11px 16px}button:hover{filter:brightness(.96);box-shadow:0 0 0 1px #b6bdf0}button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #8380f9;outline-offset:2px}button:disabled{opacity:.6;cursor:default}button.primary{color:white;background:var(--accent);box-shadow:0 3px 8px #4433ec22}.ghost{color:var(--accent);background:#ffffffc9}.link{background:none;color:var(--accent);padding:7px}.tag{color:#4d42b5;font-size:13px;font-weight:600;background:#eeedff;border-radius:25px;padding:5px 10px}.ok{color:#067550}.label{font-size:14px;font-weight:600;color:var(--accent)}header,footer,.row,nav,.line,form{display:flex;flex-wrap:wrap;gap:10px;align-items:center}header,footer,.line{justify-content:space-between}h1,h2,h3,p{margin:0}h1,h2,h3{font-weight:600;letter-spacing:-.04em;line-height:1.16}h1{font-size:clamp(29px,4cqw,42px)}h2{font-size:24px}h3{font-size:19px}p{color:#515b70;max-width:70ch}small,label{color:var(--sub);font-size:14px}.shell,.stack,article,.col{display:flex;flex-direction:column;gap:16px;min-width:0}.shell{gap:20px}.col{gap:6px}.row{gap:8px}article,details,.summary{padding:24px;border:1px solid var(--line);border-radius:24px;background:white}summary{cursor:pointer;line-height:1.45;font-weight:600}details[open] summary{margin-bottom:15px}.hero{position:relative;isolation:isolate;overflow:hidden;padding:32px;background:linear-gradient(112deg,#efefff 4%,#e7eaff 65%,#d1dafa);border-color:#e1e4ff;gap:18px}.hero h2{font-size:clamp(29px,3.8cqw,43px);max-width:710px}.hero p{max-width:64%;color:#424969;font-size:17px}.hero svg{position:absolute;bottom:0;right:0;width:46%;height:100%;z-index:-1;mask-image:linear-gradient(to right,transparent,#000 43%)}.hero .value{color:var(--accent);font-size:clamp(30px,3.8cqw,42px);line-height:1.15;letter-spacing:-.04em;font-weight:620}.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.tiles article{gap:6px;padding:19px 22px}.tiles strong{font-size:clamp(22px,2.8cqw,31px);letter-spacing:-.04em}.pair{display:grid;grid-template-columns:1.15fr 1fr;gap:16px}.line{padding:11px 0;border-bottom:1px solid var(--line);gap:7px}.line:last-child{border-bottom:none}.line b{font-weight:600}.tiny{background:#efefff;border:1px solid #e1e1fa;border-radius:17px;padding:15px 20px;margin-bottom:12px}.tiny small{display:block}.tiny button{background:white;color:var(--accent)}nav{gap:5px;flex-wrap:nowrap;overflow:auto;scrollbar-width:none}nav button{white-space:nowrap;color:var(--sub);background:none}nav .on{background:#e8e7ff;color:var(--accent)}.alert{color:#804913;background:#fff2dc;border-radius:14px;padding:15px}.flow{border-left:2px solid #e0e1fc;margin:3px 0 2px 6px;padding-left:22px;display:grid;gap:18px}.event{position:relative}.event:before{content:'';position:absolute;top:7px;left:-28px;background:#584bee;box-shadow:0 0 0 4px #f1f0ff;width:10px;height:10px;border-radius:50%}.bar{height:7px;background:#f0f1f7;border-radius:9px;overflow:hidden}.bar i{display:block;height:100%;background:#c2c3f6;border-radius:9px}.bar .best{background:#473be5}.cells{display:grid;grid-template-columns:minmax(80px,1.35fr) repeat(7,1fr);gap:5px;align-items:center;text-align:center}.cells b{text-align:left;font-size:14px;font-weight:550}.cells button{min-width:0;padding:13px 0;border-radius:9px;color:#68748b;background:#eff1f7}.cells .order{color:#fff;background:#4b41db}.cells .free{color:#197459;background:#e4f7f0}.cells .plan{color:#4c37b1;background:#e5e3ff}.cells .repair{background:#ffe5cb;color:#87470b}.graph{display:flex;gap:3px;align-items:end;height:145px}.graph i{display:flex;align-items:end;background:#cbc9fc;flex:1;min-width:0;border-radius:5px 5px 0 0;overflow:hidden}.graph i b{width:100%;background:#5144df}.filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px}select{display:block;width:100%;margin-top:5px;color:#181d30}input{flex:1;border:1px solid #cdd2e3;border-radius:13px;padding:12px}form{flex-wrap:nowrap}.bubble{max-width:85%;padding:14px 18px;background:var(--shade);border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere}.user{background:#eae8ff;align-self:flex-end}.logo{font-size:24px;color:var(--accent);font-weight:900;letter-spacing:-.08em}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;white-space:nowrap;border-bottom:1px solid var(--line);padding:12px 12px 12px 0}.money{color:var(--accent);font-weight:600}\n@container(max-width:780px){.hero p{max-width:82%}.pair{grid-template-columns:1fr}.tiles article{padding:14px}.tiles strong{font-size:21px}.hero{padding:23px}.hero svg{opacity:.4}.shell{gap:14px}nav button{padding:10px;font-size:14px}article,details{padding:18px;border-radius:19px}}\n@container(max-width:590px){.tiles{grid-template-columns:1fr;gap:7px}.tiles article{display:grid;grid-template-columns:1fr auto;align-items:center;padding:12px 15px;gap:2px}.tiles article small:last-child{grid-column:span 2}.hero{padding:19px;gap:14px}.hero svg{height:55%;opacity:.25}.hero p{font-size:16px;max-width:none}.hero .row button{flex-grow:1}.cells{grid-template-columns:68px repeat(7,1fr);gap:3px}.cells b{font-size:12px;overflow:hidden;text-overflow:ellipsis}.cells button{font-size:13px;padding:10px 0}.filters{grid-template-columns:1fr 1fr}select{padding:10px 5px;font-size:14px}.line{font-size:15px}.bubble{max-width:96%}nav{flex-wrap:nowrap;gap:2px;justify-content:space-between}nav button{padding:8px 4px;font-size:clamp(11px,3.55cqw,14px)}.graph{gap:1px}.tiny{margin:8px 0}.clock button{font-size:14px;padding:10px 12px}}\ndialog{color:inherit;border:none;border-radius:26px;box-shadow:0 12px 110px #15163838;width:min(560px,94vw);padding:24px;max-height:90dvh;overflow:auto}dialog::backdrop{background:#1b144d44;backdrop-filter:blur(4px)}dialog details{padding:12px}dialog .stack{gap:12px}"
