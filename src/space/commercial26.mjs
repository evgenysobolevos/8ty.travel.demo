import {estimate,blocks,initialGrowth,transitionGrowth,phases} from './growth.mjs'
const num=n=>Math.round(n).toLocaleString('ru-RU'), rub=n=>num(n)+' ₽'
const pct=n=>n.toLocaleString('ru-RU',{maximumFractionDigits:1})+'%'
const amount=n=>Math.abs(n)>=1e6?(n/1e6).toFixed(2).replace('.',',')+' млн ₽':rub(n)
const plus=n=>(n>0?'+':'')+rub(n)
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const gapWeek=w=>/^2026-W(4[2-9])$/.test(w)
const sum=(list,k)=>list.reduce((v,r)=>v+r[k],0)
export function summary26(rows){
 if(!rows?.length||rows.some(r=>['bookings','totalRub','paidRub'].some(k=>!Number.isFinite(r[k]))))return null
 const bookings=sum(rows,'bookings'),total=sum(rows,'totalRub'),paid=sum(rows,'paidRub')
 return {bookings,total,paid,avg:bookings?Math.round(total/bookings):null,diff:total-paid,ratio:total?100*paid/total:null}
}
export function trend26(rows,i,key){
 const a=rows[i-1],b=rows[i]
 if(!a?.[key]||!b||[a,b].some(r=>gapWeek(r.week)||!r.fromDate)||Date.parse(b.fromDate)-Date.parse(a.fromDate)!==604800000)return null
 return (b[key]/a[key]-1)*100
}
export function advise26(g){
 const options=[0,5,10,15,20].map(rate=>{
  const trial={...g,rate},gap=estimate(trial).gap
  const proposed={...trial,extra:trial.extra+gap},p=estimate(proposed)
  const reasons=rate?blocks(proposed):[]
  if(rate&&proposed.extra>60)reasons.push('Резерв смены превышен')
  return {rate,gap,p,reasons,proposed}
 })
 const pick=options.filter(a=>!a.reasons.length).sort((a,b)=>b.p.net-a.p.net||a.rate-b.rate)[0]
 return {pick,options}
}
export function prepare26(g,scenario,version){
 if(g.status!=='draft'||g.version!==version||g.role!=='owner')return g
 const {pick}=advise26({...g,demand:scenario.demand,rate:0,cap:Math.min(g.cap,scenario.cap),robot:scenario.robot,labour:scenario.labour})
 if(!pick.rate)return g
 return transitionGrowth({...pick.proposed,cap:g.cap},'review',version)
}
const dateLabel=d=>new Date(d).toLocaleDateString('ru-RU',{day:'numeric',month:'short',timeZone:'UTC'}).replace('.','')
const range=r=>r.fromDate?dateLabel(r.fromDate)+' – '+dateLabel(Date.parse(r.fromDate)+518400000):esc(r.week)
const metrics={totalRub:'Сумма броней',paidRub:'Оплачено',bookings:'Брони',avg:'Средний чек'}
const field=(v,k)=>v==null?'—':k==='bookings'?num(v):rub(v)
const modelRows=()=>Array.from({length:12},(_,i)=>({fromDate:new Date(Date.UTC(2026,9,5+i*7)).toISOString().slice(0,10),week:'Демо '+(i+1),bookings:40+i*3,totalRub:(40+i*3)*(29000+i%4*3900),paidRub:(40+i*3)*(20000+i%4*3100),quality:'Модель'}))
const row=(k,v)=>'<div class="line"><span>'+k+'</span><b>'+v+'</b></div>'
const button=(id,label,c='',disabled=false)=>'<button type="button" class="'+c+'" data-id="'+id+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
const seg=(map,value,group)=>'<div class="seg">'+Object.entries(map).map(([k,l])=>'<button data-id="'+group+':'+k+'" aria-pressed="'+(value===k)+'">'+l+'</button>').join('')+'</div>'
export function results26(g){
 const seen=new Set(),entries=[]
 for(const event of g.events||[]){
  if(event.status!=='closed'||!Number.isFinite(event.stay?.net)||seen.has(event.id))continue
  seen.add(event.id)
  entries.push({id:event.id,net:event.stay.net,forecast:event.net})
 }
 return {entries,earned:entries.length?sum(entries,'net'):null,latest:entries.find(e=>e.id===g.number)}
}
export function mount26(root,opts){
 const dom=root.shadowRoot||root.attachShadow({mode:'open'})
 const model=!summary26(opts.stats?.arrival)
 const stats=model?{arrival:modelRows()}:opts.stats,d=opts.daily
 let g=opts.g||initialGrowth(),scenario={...g},axis='arrival',key='totalRub',index=-1,span=8,answer='',note='',anchor=null
 const overall=summary26(stats.arrival)
 function signal(){
  if(!d)return ''
  const rows=d.rows.filter(r=>scenario.days.includes(+r[0].slice(-2))&&r[0].startsWith('2027-01-')&&r[1]!=null)
  if(!rows.length)return ''
  const missing=scenario.days.length-rows.length
  const peak=rows.reduce((a,b)=>a[1]>b[1]?a:b)
  return '<p class="signal">В админке на 29 декабря суммарно '+rows.reduce((n,r)=>n+r[1],0)+' заездов на выбранные даты. '+(missing?'Есть даты без данных. ':'')+'Пик заездов '+dateLabel(peak[0])+' — '+peak[1]+'. Сначала сверим свободные ночи по шахматке.</p>'
 }
 dom.innerHTML='<style>'+style26+'</style><section></section><dialog></dialog>'
 const body=dom.querySelector('section'),dlg=dom.querySelector('dialog')
 const now=()=>stats[axis].map(r=>({...r,avg:r.bookings?Math.round(r.totalRub/r.bookings):null}))
 function panel(title,html){
  if(!dlg.open)anchor=dom.activeElement
  dlg.innerHTML='<header><h2>'+title+'</h2>'+button('close','Закрыть ×')+'</header>'+html
  if(!dlg.open)dlg.showModal()
  dlg.scrollTop=0
 }
 dlg.onclose=()=>anchor?.focus()
 function draw(){
  const o=overall,{pick:b}=advise26(scenario),p=b.p
  const chosen=g.status==='draft',active=chosen&&b.rate>0
  const days=scenario.days.join(', '),period=scenario.days.length===7&&scenario.days[6]-scenario.days[0]===6?scenario.days[0]+'–'+scenario.days[6]:days
  const live=estimate(g),result=results26(g)
  const next=active?'Предлагаю скидку '+b.rate+'%':chosen?'Оставить базовый тариф':phases[g.status]
  const detail=active?'По модели получим ещё '+p.nights+' ночей. '+(b.gap?'Для уборки добавьте '+b.gap+' мин из резерва.':'Смена справится без дополнительного времени.'):chosen?(!g.connected?'Сначала сверьте остатки с PMS.':!g.limit?'Нет бюджета на размещение.':'При текущих ограничениях нет выгодного варианта.'):'Скидка '+g.rate+'% · бюджет '+rub(live.spend)+'. '+(g.status==='closed'?(result.latest?'Прогноз был '+plus(live.net)+'.':'Прирост пока не измерен.'):'Новый запуск заблокирован.')
  const card=(k,v,sub)=>button('metric:'+k,'<small>'+metrics[k]+'</small><strong>'+v+'</strong><span>'+sub+'</span>','kpi'+(key===k?' sel':''))
  body.innerHTML=`
  <header><div><small class="eyebrow">${opts.nav?'Коммерческий обзор':'Чепош Парк　/　8ty Business Space'}</small><h1>Продажи</h1></div>
  ${button('source',model?'Демо · источник данных →':'PMS · 27 дек 2026 →','soft')}</header>
  <div class="summary">
  ${card('totalRub',rub(o.total),num(o.bookings)+' подтверждённых броней')}
  ${card('paidRub',rub(o.paid),o.ratio==null?'Нет базы для сравнения':pct(o.ratio)+' суммы броней')}
  ${card('avg',field(o.avg,'avg'),'На одну бронь · весь срез')}
  </div>
  <div class="columns">
   <article><header><h2>Динамика</h2>${stats.created?.length?seg({arrival:'По заезду',created:'По созданию'},axis,'axis'):''}</header>
    <div class="controls"><select aria-label="Показатель" id="metric">${Object.entries(metrics).map(([k,v])=>'<option value="'+k+'" '+(key===k?'selected':'')+'>'+v+'</option>').join('')}</select>
    ${seg({8:'8 недель',99:'Все'},String(span),'span')}</div>
    <div id="chart"></div>
   </article>
   <article class="agent">
   <header><b class="brand"><i></i>8ty Агент</b><small>Сценарий · демо</small></header>
   <p class="date">Отдельный расчёт по номерному фонду · СберПремьер · ${period} января</p>
   <h2>${next}</h2><strong>${chosen?plus(p.net):g.status==='closed'?(result.latest?plus(result.latest.net):'На сверке'):plus(live.net)}</strong>
   <small>${g.status==='closed'?(result.latest?'После сверки · демо':'Оценка после проживания'):'Прогноз прироста маржи'}</small>
   <p>${detail}</p>
   ${button('plan',chosen?'Разобрать решение →':'Проверить решение →','primary')}
   ${button('ask','Обсудить с агентом','ghost')}
   </article>
  </div>
  ${d?`<article class="today"><header><h2>Заезды · 29 декабря</h2>${button('daily','Админка · 29.12.26 →','plain')}</header><div class="facts">${[['Проживают',d.stay],['Заезжают',d.in],['Выезжают',d.out],['В боте из заезда',d.bot+' из '+d.in]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')}</div>
  ${button('daily','29 дек – 4 янв · '+d.next+' броней, '+(d.next-d.nextBot)+' ещё без бота →','plain')}</article>`:''}
  <article class="effect"><header><h2>Вклад агента</h2>${button('effect','Как считаем →','plain')}</header>
  <div class="facts"><div><small>Прирост маржи · демо</small><b>${result.earned==null?'Нет замера':plus(result.earned)}</b></div><div><small>Сэкономил</small><b>Нет замера</b></div><div><small>Возможность · модель</small><b>${chosen?plus(p.net):g.status==='closed'?'Закрыто':'В работе'}</b></div></div></article>
  <footer>${button('weeks','Все недели')}${button('source','Сверка данных')}${opts.nav?button('rooms','Шахматка →')+button('growth','Привлечение →')+button('finance','Услуги и расчёты →'):''}</footer>`
  chart()
 }
 function chart(){
  const rows=now(),weeks=rows.filter(r=>r.fromDate)
  if(!weeks.length){body.querySelector('#chart').innerHTML='Нет недельных данных';return}
  if(index<0||index>=weeks.length){index=weeks.findIndex(r=>r.week===(axis==='arrival'?'2026-W53':'2026-W52'));if(index<0)index=weeks.length-1}
  const start=Math.max(0,Math.min(Math.floor(index/span)*span,weeks.length-span)),list=weeks.slice(start,start+span)
  const r=weeks[index],peak=Math.max(1,...list.map(t=>t[key]||0)),delta=trend26(weeks,index,key)
  const caution=gapWeek(r.week)?axis==='created'?'Создание броней · пропуски событий PMS.':'Для этих заездов сравнение скрыто из-за возможных пропусков.':r.paidRub>r.totalRub?'Оплата выше суммы брони. Нужна сверка.':r.week==='2026-W52'&&axis==='created'?'Срез до 18:25 МСК.':delta==null?'Нет сопоставимой недели.':(delta>0?'+':'')+pct(delta)+' к предыдущей неделе'+(r.fromDate>'2026-12-27'?' · будущие заезды':'')
  body.querySelector('#chart').innerHTML=`
  <div class="read"><div><small>${range(r)}</small><b>${field(r[key],key)}</b></div><div class="arrows">${button('prev','←','',!index)}${button('next','→','',index===weeks.length-1)}</div></div>
  <div class="bars">${list.map((t,i)=>'<button data-id="bar:'+(start+i)+'" aria-label="'+range(t)+' · '+field(t[key],key)+'" aria-pressed="'+(r===t)+'" title="'+range(t)+' · '+field(t[key],key)+'"><span class="'+(axis==='created'&&gapWeek(t.week)?'gap':'')+'" style="height:'+Math.max(1,100*t[key]/peak)+'%"></span><small>'+((span===8||i%4===0)?dateLabel(t.fromDate):'')+'</small></button>').join('')}</div>
  <div class="caption">${caution}</div><div class="sub">${r.bookings} броней · оплачено ${rub(r.paidRub)} ${button('week','Подробнее →','plain')}</div>
  ${!model?'<small>'+(axis==='created'?'Без даты создания ещё 2 подтверждения на 0 ₽. '+(list.some(t=>gapWeek(t.week))?'Штриховка — пропуски PMS.':''):'Срез по заездам. Отмены не учтены, возможны пропуски.')+'</small>':''}`
 }
 function plan(){
  const {pick,options}=advise26(scenario),p=pick.p
  const draft=g.status==='draft'
  const controls=draft?`<div class="grid">
  <label>Скидка до<select id="cap">${[0,5,10,15,20].filter(n=>n<=g.cap).map(n=>'<option '+(scenario.cap===n?'selected':'')+' value="'+n+'">'+n+'%</option>').join('')}</select></label>
  <label>Спрос при 15%<select id="demand">${[...new Set([0,3,6,9,12,15,18,24,scenario.demand])].sort((a,b)=>a-b).map(n=>'<option '+(scenario.demand===n?'selected':'')+' value="'+n+'">'+n+' ноч.</option>').join('')}</select></label>
  <label>Робот на смене<select id="robot"><option value="1">Да</option><option value="0" ${scenario.robot?'':'selected'}>Нет</option></select></label>
  <label>Резерв, ₽/час<select id="labour">${[...new Set([0,600,1200,1800,scenario.labour||0])].map(n=>'<option '+((scenario.labour||0)===n?'selected':'')+'>'+n+'</option>').join('')}</select></label>
  </div>`:''
  const a=draft?pick:options.find(o=>o.rate===g.rate)||pick
  const v=draft?p:estimate(g),alt=options[4]
  panel('Решение агента',`<small>СберПремьер · январь 2027 · симуляция</small>
  <h3>${draft?(a.rate?'Скидка '+a.rate+'% · '+plus(v.net):'Сохранить тариф'):phases[g.status]+' · '+g.rate+'%'}</h3>
  <p>В модели свободно ${v.free} из ${v.fund} доступных номеро-ночей. Без акции ожидаю ещё ${v.organic}. Для продвижения остаётся ${v.capacity}.</p>
  ${signal()}${controls}
  ${draft?'<div class="comparison">'+options.map(o=>'<div class="'+(o===pick?'best':'')+'"><b>'+o.rate+'%</b><span>+'+o.p.nights+' ноч.</span><b>'+plus(o.p.net)+'</b><small>'+(o.reasons.map(esc).join(' · ')||(o===pick?'Мой выбор':'Доступно'))+'</small></div>').join('')+'</div>':''}
  ${draft&&a.rate&&a.rate<20&&v.nights===alt.p.nights&&v.net>alt.p.net?'<p>При 20% столько же ночей. Потеряем '+rub(v.net-alt.p.net)+' на скидке.</p>':''}
  ${a.rate?row('Новые ночи · '+v.nights+' × '+rub(v.price-4500),rub(v.nights*(v.price-4500)))+row('Скидка на базовый спрос',rub(-v.loss))+row('Канал',rub(-v.spend))+row('Доп. ресурсы',rub(-v.resources))+row('Прогноз прироста',plus(v.net))+'<p>Для положительной маржи нужно продать минимум '+v.threshold+' доп. ночей. Уборка займёт '+v.work+' мин. Резерв сверх смены — '+a.proposed.extra+' мин.</p>':'<p>Условия запуска не соблюдаются. Проверьте спрос и лимиты.</p>'}
  <details><summary>Предпосылки и риски</summary><p>Базовый тариф ${rub(v.rackRate)}, переменные затраты 4 500 ₽ за ночь. Чувствительность спроса к скидке — ${(scenario.elasticity??130)/100}. Доля отмен ${scenario.cancellations??0}%. Резерв до 60 мин. Модель использует учебный фонд. Доступность реальных домов, даты уборки и канал необходимо подтвердить отдельно.</p></details>
  <p>${esc(note)}</p>
  ${draft?button('prepare','Подготовить к согласованию','primary',!a.rate||g.role!=='owner')+button('reset','Сбросить условия','ghost'):opts.nav?button('growth','Открыть кампанию →','primary'):button('edit','Вернуть в расчёт','ghost',!['approved','review'].includes(g.status))}
  <small>Демо. Нет отправки, резервирования денег и изменения тарифов.</small>`)
 }
 function ask(){
  panel('Обсудить с 8ty',`<small>Разбор данных и сценариев · локальный режим</small>
  <p>${esc(answer||'Могу разобрать оплату, сравнить скидки или пересчитать решение с ограничением.')}</p>
  <div class="chips">${['Почему не 20%?','Скидка до 10%','Без робота','Что с оплатами?','Спрос вдвое ниже','Вернуть исходные условия'].map((l,i)=>button('q:'+i,l)).join('')}</div>
  <form><input maxlength="180" required placeholder="Например, скидка до 5%" aria-label="Вопрос агенту"><button class="primary">↑</button></form>
  ${button('plan','Посмотреть расчёт →','plain')}`)
 }
 function respond(q){
  const t=q.toLowerCase().replaceAll('ё','е'),n=t.match(/(\d{1,3})\s*%/),o=overall
  const prev=advise26(scenario).pick
  const reset=/исходн|сброс/.test(t)
  const change=reset||/без робот|с робот|вдвое|наполовину|не выше|не больше|максимум|до \d|огранич/.test(t)
  if(/оплат|задолж|разниц|долг/.test(t))answer='Сумма броней минус оплаты — '+rub(o.diff)+'. '+(o.diff<0?'Проверить корректировки.':'Включены будущие заезды. Для проверки просрочки нужны сроки платежей, отмены и выписка.')
  else if(change&&g.status!=='draft')answer='Кампания уже передана на проверку. Сначала верните её в расчёт.'
  else if(change){
   if(reset)scenario={...g}
   else{
    if(n)scenario.cap=Math.min(g.cap,Math.floor(+n[1]/5)*5)
    if(/без робот|с робот/.test(t))scenario.robot=!t.includes('без робот')
    if(/вдвое|наполовину/.test(t))scenario.demand=Math.round(scenario.demand/2)
   }
   const a=advise26(scenario).pick
   answer='В расчёте было '+plus(prev.p.net)+'. '+(a.rate?'Теперь предлагаю '+a.rate+'%. Прирост '+plus(a.p.net)+', новых ночей — '+a.p.nights+'.':'Акцию не предлагаю. Нет доступного варианта с положительной маржой.')+' Лимит скидки '+scenario.cap+'%. Условия отеля не менялись.'
   draw()
  }else if(n||/почему|скидк|сравн/.test(t)){
   const a=advise26(scenario).options.find(a=>a.rate===(n?+n[1]:20))
   answer=a?'При '+a.rate+'% ожидаю '+a.p.nights+' новых ночей и '+plus(a.p.net)+'. '+(a.reasons.length?a.reasons.join('. ')+'. ':'')+'Лучший доступный вариант — '+prev.rate+'% ('+plus(prev.p.net)+'). '+(prev.p.nights===a.p.nights&&a.rate>prev.rate?'Дополнительная скидка не добавит ночей.':''):'Проверяю тарифы от 0 до 20% с шагом 5%.'
  }else if(/уборк|персонал|ресурс/.test(t))answer='Нужно '+prev.p.work+' мин уборки. Смена — '+scenario.staff+' мин. Дополнительный резерв — '+prev.proposed.extra+' мин.'
  else if(/заезд|бот|приглаш/.test(t)&&d)answer='Из '+d.next+' броней на ближайшие семь дней в боте '+d.nextBot+'. Предложите план на стойке после проверки согласия. Массовые приглашения отключены.'
  else answer='Уточните, что сравнить. Я умею считать скидки, спрос, время уборки и разницу между суммой броней и оплатами.'
  ask()
 }
 function daily(){
  panel('План заездов',`<small>Чепош Парк · админка 29 декабря 2026</small>
  ${row('За 7 дней до отчётной даты',d.past+' броней · '+d.pastBot+' в боте')+row('29 декабря – 4 января',d.next+' броней · '+d.nextBot+' в боте')+row('Реестр броней',num(d.registry))+row('Выдано инвайтов',num(d.invites))+row('Активации / уникальные гости',d.activated+' / '+d.unique)}
  <p>На стойке предложите план поездки гостям с согласием. Рассылка отключена. Число броней не показывает занятость домов.</p>
  <p>Самый насыщенный день в этом семидневном плане — 2 января. По 31 брони пока нет входа в бот. Подготовьте стойку к этому пику.</p><small>Дата · брони / из них в статусе PAID / в боте</small>
  ${d.rows.map(([day,n,paid,bot])=>row(dateLabel(day),n==null?'Нет строки':n+' / '+paid+' / '+bot)).join('')}
  <p>На 16 января строка отсутствует. Реестр, инвайты и PMS имеют разные периоды и правила учёта.</p>`)
 }
 function handle(id){
  const [k,v]=id.split(':')
  const rows=now(),weeks=rows.filter(r=>r.fromDate)
  if(k==='close')return dlg.close()
  if(['growth','finance','rooms'].includes(k))return opts.nav?.({growth:12,finance:6,rooms:11}[k])
  if(k==='plan')return plan()
  if(k==='daily')return daily()
  if(k==='ask')return ask()
  if(k==='q')return respond(dlg.querySelector('[data-id="'+id+'"]').textContent)
  if(k==='reset'){scenario={...g};note='';answer='';draw();return plan()}
  if(k==='edit'||k==='prepare'){
   const n=k==='edit'?transitionGrowth(g,'edit'):prepare26(g,scenario,g.version)
   if(n===g||!opts.persist(n,g.version)){note='Параметры изменились или сохранение недоступно. Обновите страницу.';return plan()}
   g=n;scenario={...g};answer='';note=k==='prepare'?'Расчёт передан на согласование в демо. Кампания не запущена.':''
   draw();return plan()
  }
  if(k==='effect')return panel('Как считаем эффект','<p>Принёс — маржа фактических дополнительных продаж за вычетом скидок, расходов канала, обслуживания и возвратов относительно контрольной группы.</p><p>Сэкономил — подтверждённое снижение затрат при том же объёме работ. Минуты сотрудника без снижения расходов в рубли не переводим.</p><p>Все сверки из журнала кампаний учебные. Возможность отражает только модель кампании.</p>'+results26(g).entries.map(e=>row('Кампания № '+e.id+' · прогноз '+plus(e.forecast),plus(e.net))).join('')+button('plan','К расчёту','primary'))
  if(k==='source')return panel('Источники и сверка',model?'<p>Учебная серия. Для данных отеля требуется закрытая сборка с обезличенным срезом PMS.</p>':
  '<p>Срез владельца из PMS · 27 декабря 2026, 18:25 МСК. Включены будущие заезды. Подтверждения PAID и CONFIRMED учтены по одному разу.</p>'+row('Реальные брони',num(stats.declaredUnique||3826))+row('Подтверждено',num(overall.bookings))+row('Сумма броней',rub(overall.total))+row('Оплачено',rub(overall.paid))+row('Разница',rub(overall.diff))+
  '<p>Разница включает будущие проживания. Просрочку без графика платежей определить нельзя. Даты оплат отсутствуют, поэтому график распределяет оплаты по броням.</p><p>Данных об отменах нет. По дате создания за недели 42–49 пропущена часть событий. У двух подтверждений без даты создания сумма нулевая. В разбивке создания недостаёт пяти заявок. Два разреза общей суммы не складываются.</p>'+button('weeks','Открыть недели','plain'))
  if(k==='weeks')return panel('Все недели',seg(stats.created?.length?{arrival:'По заезду',created:'По созданию'}:{arrival:'По заезду'},axis,'table')+'<p>Брони · сумма · оплачено</p>'+rows.map((r,i)=>button('detail:'+i,range(r)+' · '+r.bookings+'<br>'+rub(r.totalRub)+' / '+rub(r.paidRub),'table')).join(''))
  if(k==='week'||k==='detail'){
   const r=k==='week'?weeks[index]:rows[+v]
   return panel(range(r),'<p>'+esc(r.quality||'')+'</p>'+row('Подтверждено',r.bookings)+row('Сумма броней',rub(r.totalRub))+row('Оплачено',rub(r.paidRub))+row('Средний чек',field(r.avg,'avg'))+(r.requests!=null?row('Заявки',r.requests):'')+(r.PAID!=null?row('PAID / CONFIRMED',r.PAID+' / '+r.CONFIRMED):'')+'<p>'+(r.paidRub>r.totalRub?'Оплата выше суммы. Требуется сверка. ': '')+(gapWeek(r.week)?'Период с пропусками событий PMS.':'')+'</p>'+button('weeks','Все недели','plain'))
  }
  if(k==='metric')key=v
  if(k==='axis'||k==='table'){axis=v;index=-1}
  if(k==='span')span=+v
  if(k==='bar')index=+v
  if(k==='prev')index--
  if(k==='next')index++
  draw()
  if(k==='table')return handle('weeks')
  dom.querySelector('[data-id="'+id+'"]')?.focus({preventScroll:true})
 }
 const onClick=e=>{const b=e.target.closest('button[data-id]');if(b&&!b.disabled)handle(b.dataset.id)}
 const onChange=e=>{
  const {id,value}=e.target
  if(id==='metric'){key=value;draw();dom.getElementById('metric').focus();return}
  if(['demand','cap','robot','labour'].includes(id)){scenario[id]=id==='robot'?!!+value:+value;answer='';draw();plan();dom.getElementById(id).focus()}
 }
 const onSubmit=e=>{e.preventDefault();respond(e.target.querySelector('input').value)}
 const events={click:onClick,change:onChange,submit:onSubmit}
 for(const [k,f] of Object.entries(events))dom.addEventListener(k,f)
 draw()
 return ()=>{for(const [k,f] of Object.entries(events))dom.removeEventListener(k,f);dom.replaceChildren()}
}
const style26=`
:host{display:block;--ink:#171928;--muted:#646978;--accent:#4235e9;--line:#e6e8ee;color:var(--ink);font:15px/1.45 Onest,-apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;letter-spacing:-.012em;font-variant-numeric:tabular-nums;container-type:inline-size}
*{box-sizing:border-box}section{max-width:1180px;margin:auto;padding:0 0 36px}
header,.line,.controls,.sub,.read,.facts,.chips,footer,form{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
h1,h2,h3,p{margin:0}h1{font-size:clamp(34px,4.2vw,52px);font-weight:550;letter-spacing:-.055em;line-height:1.15;margin-top:6px}h2,h3{font-size:22px;letter-spacing:-.04em;font-weight:600;line-height:1.22}
b,strong{font-weight:600}small,.kpi span,.caption,.sub,label{font-size:14px;color:var(--muted)}small{display:block}.eyebrow{letter-spacing:.03em}
button,input,select{font:inherit;color:inherit;border:0;border-radius:12px;background:white;padding:10px 15px;cursor:pointer;transition:background .15s,box-shadow .15s;max-width:100%}button:hover,select:hover{background:#eeedff;color:#3329b3}button:disabled{opacity:.42;cursor:default}button:focus-visible,select:focus-visible,input:focus-visible,summary:focus-visible{outline:3px solid #7366ff;outline-offset:2px}
.primary{background:var(--accent);color:white;font-weight:600}.primary:hover{color:white;background:#2c24bf}.soft{border:1px solid var(--line);color:#545767}.ghost,.plain{color:var(--accent);background:transparent;font-weight:500}.plain{padding:5px 0}.summary,.columns,.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-top:22px}
article,.kpi{background:white;border:1px solid var(--line);border-radius:24px;padding:26px;min-width:0}.kpi{text-align:left;padding:21px 24px}.kpi.sel{background:#fdfdff;border-color:#c5c0fa}.kpi small:after{content:'→';float:right;color:#9498aa}
strong{font-size:clamp(25px,3cqw,38px);letter-spacing:-.045em;line-height:1.15;display:block;margin:10px 0;white-space:nowrap}
.columns{grid-template-columns:minmax(0,1.72fr) minmax(314px,1fr);margin-top:16px}
.seg,.arrows{display:flex;gap:3px}.seg{background:#f3f4f8;border-radius:12px;padding:3px}
.seg button,.arrows button{padding:7px 11px;background:transparent;font-size:14px;color:#686b7c;border-radius:10px}.seg [aria-pressed=true]{color:var(--ink);background:white;box-shadow:0 1px 5px #1a185414}.controls{margin-top:18px}select,input{border:1px solid var(--line);padding:9px 10px}.read{margin-top:18px}.read b{font-size:25px;letter-spacing:-.035em}.arrows button{background:#f5f6fa;font-size:18px}
.signal{background:#f2f4ff;padding:14px;border-radius:14px}.bars{display:flex;gap:4px;height:135px;background:repeating-linear-gradient(to top,#ecedf2 0 1px,transparent 1px 33.333%);margin:15px 0 33px}
.bars button{position:relative;flex:1;min-width:0;display:flex;align-items:end;justify-content:center;padding:0;border-radius:0;background:transparent}
.bars span{width:72%;max-width:46px;background:#d7d6fd;border-radius:7px 7px 0 0}.bars span.gap{background:repeating-linear-gradient(130deg,#d9dced 0 4px,#f6f7fa 4px 7px)}
.bars button[aria-pressed=true] span,.bars button:hover span{background:var(--accent)}
.bars small{position:absolute;top:calc(100% + 6px);font-size:12px;white-space:nowrap}.sub{border-top:1px solid var(--line);padding-top:10px;margin-top:12px}
.agent{background:linear-gradient(142deg,#f5f5ff,#edeeff 82%);border-color:#e0e0fc;display:flex;flex-direction:column}.agent .date{margin:22px 0 8px;color:#60618a;font-size:14px}.agent h2{font-size:25px}.agent strong{margin:14px 0 2px;color:#3730d3}.agent p{margin:18px 0 20px;line-height:1.55}.agent .primary{margin-top:auto;padding:14px}.agent .ghost{margin-top:4px}
.brand{font-size:17px;display:flex;align-items:center;gap:10px}.brand i{display:block;width:28px;height:28px;border-radius:50%;background:radial-gradient(circle at 30% 25%,#f0fcff 0%,#94d4ff 15%,#6354ff 47%,#4328cf 68%,#ba97ff);box-shadow:0 3px 11px #574bec40}
.today,.effect{margin-top:16px}.facts{margin-top:20px;justify-content:start}.facts>div{flex:1}.facts b{display:block;font-size:24px;letter-spacing:-.04em;margin-top:3px}.today>.plain{margin-top:14px}footer{margin-top:18px;justify-content:start}
dialog{background:white;color:var(--ink);border:0;border-radius:24px;width:min(590px,96vw);padding:0 26px 26px;max-height:90dvh;box-shadow:0 24px 80px #18143326}dialog::backdrop{background:#12163255;backdrop-filter:blur(4px)}dialog header{position:sticky;top:0;background:white;z-index:2;padding:18px 0 12px;border-bottom:1px solid var(--line);margin-bottom:18px}dialog header button{color:var(--muted);padding:7px}dialog p,details{margin:16px 0}dialog h3{margin-top:10px}summary{cursor:pointer;color:var(--accent)}.line{border-bottom:1px solid var(--line);padding:10px 0}.grid{grid-template-columns:1fr 1fr}.grid select{display:block;width:100%;margin-top:5px}.comparison{margin:16px 0}.comparison>div{display:grid;grid-template-columns:15% 28% auto;gap:4px;padding:9px 12px;border-radius:12px}.comparison small{grid-column:2/4}.comparison .best{background:#edecff;color:#382bd0}.table{display:block;width:100%;border-bottom:1px solid var(--line);text-align:left}form{margin:20px 0}input{flex:1;min-width:0;cursor:text}.chips{justify-content:start;gap:6px}.chips button{background:#f3f4fc;font-size:14px}.chips button:hover{background:#e5e3fd}
@container(max-width:850px){.columns{grid-template-columns:1fr}.agent{grid-row:1}.kpi,article{padding:18px}.kpi strong{font-size:23px}.summary{gap:8px}.agent .date{margin-top:15px}.agent p{margin:10px 0}.facts b{font-size:20px}}
@container(max-width:630px){.summary .kpi:nth-child(2) strong{font-size:clamp(14px,4.6cqw,20px)}.summary{grid-template-columns:1fr 1fr}.kpi:first-child{grid-column:1/3}.kpi{border-radius:17px;padding:14px}.kpi strong{font-size:clamp(18px,5.3cqw,25px)}.kpi:first-child strong{font-size:32px}.kpi small,.kpi span{font-size:13px}.facts>div{min-width:42%}.bars button:nth-child(even) small{display:none}.bars small{font-size:11px}.sub{gap:3px}.agent strong{font-size:32px}.controls{gap:6px}.controls select{font-size:14px;padding:7px}.seg button{padding:7px 8px}.columns{gap:12px}.eyebrow{font-size:13px}dialog{padding:0 16px 18px}.soft{padding:8px 10px;font-size:13px}dialog h2{font-size:19px}}
`

