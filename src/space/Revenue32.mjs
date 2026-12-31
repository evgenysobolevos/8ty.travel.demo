import {day,cash,signed,calendar,resources,plan,start,advance,command,ledger,forecast,names,market,discuss,account,services,actions,report,objectives,perGuest,portfolio,compare,season,converse,learning,persona,guestAnswer,acquisition} from './director32.mjs'
const scene=`<svg viewBox="0 0 500 350" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#d0d5ff"/><stop offset="1" stop-color="#fff3db"/></linearGradient><path id="pine" d="M0 0l-7 22h3l-7 17h4l-7 15h28L7 39h4L4 22h3Z"/></defs><rect width="500" height="350" fill="url(#sky)"/><circle cx="358" cy="111" r="44" fill="#fffae7"/><path fill="#bcbff0" d="M0 205L115 135 145 148 228 68 324 155 422 95 500 168V350H0"/><path fill="#e7e8ff" d="M161 132L228 68 281 116 238 95 250 122 210 96Z"/><path fill="#930adf" d="M0 177L92 151 148 188 230 130 271 159 323 148 391 187 500 119V350H0"/><path fill="#6874c7" d="M0 168Q178 182 303 222L500 153V350H0"/><path fill="#d5ddff" d="M0 244Q330 260 500 183V350H0"/><path fill="#fff" d="M0 286Q220 213 500 269V350H0"/>${Array.from({length:42},(_,i)=>'<use href="#pine" fill="#555eac" transform="translate('+(i*13)+' '+(213-Math.max(0,i-18)*2-12*Math.sin(i))+') scale('+(0.4+i%4*.12)+')"/>').join('')}<path fill="#343577" d="M243 301L304 185 373 282 373 308 243 308Z"/><path fill="#514f9f" d="M304 185L406 200 465 285 373 308Z"/><path fill="#fff" d="M236 289L303 176 410 192 473 282 459 282 400 205 310 191 245 304Z"/><path fill="#ffd7a3" d="M264 286L304 213 350 286Z"/><path stroke="#353570" stroke-width="4" d="M304 210V287M282 251H332"/><path fill="#bac5ff" d="M0 285Q280 334 500 273V350H0"/><path fill="#7376cb" d="M55 350Q318 279 500 316V350Z"/><g fill="#303475"><use href="#pine" transform="translate(449 160) scale(3)"/><use href="#pine" transform="translate(497 103) scale(4.5)"/><use href="#pine" transform="translate(188 195) scale(2.4)"/></g></svg>`
const esc=x=>String(x).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(k,v,c='')=>'<button type="button" class="'+c+'" data-action="'+k+'">'+v+'</button>'
const row=(k,v)=>'<div class="line"><span>'+k+'</span><b>'+v+'</b></div>'
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0)
const tile=(k,v,f)=>'<article><small>'+k+'</small><strong>'+v+'</strong><small>'+f+'</small></article>'
const feed=a=>'<div class="flow">'+a.map(x=>'<div class="event"><small>'+day(x.d)+'</small><div>'+esc(x.text)+'</div></div>').join('')+'</div>'
const select=(k,l,v,a)=>'<label>'+l+'<select name="'+k+'">'+a.map(x=>{const [key,label]=Array.isArray(x)?x:[x,x];return '<option value="'+key+'" '+(String(v)===String(key)?'selected':'')+'>'+label+'</option>'}).join('')+'</select></label>'
const labelOf=k=>services[k]?.label||''
const describe=f=>[f.minimum?'Прирост от '+cash(f.minimum)+' за запуск':'',f.quota?'До '+f.quota+' броней':'',f.horizon?f.horizon+' дней':'',f.shock?'Отклик −'+f.shock+' п.п.':'',objectives[f.goal]||'',f.growth!=null?'Рост '+f.growth+'%':'',f.cap!=null?'Скидка ≤ '+f.cap+'%':'',f.limit!=null?'Резерв ≤ '+cash(f.limit):'',f.direct?'Без OTA':'',...(f.include||[]).map(labelOf),...(f.omit||[]).map(k=>'Без услуги «'+labelOf(k)+'»')].filter(Boolean).join(' · ')||'В пределах правил отеля'
const percent=x=>Math.round(x*100)+'%'
function decision(s,p,interactive=true){
 const choices=compare(p),fast=choices[0].a,slow=choices.find(x=>x.goal==='long').a
 const gap=slow.long-fast.long,bet=fast.gain-slow.gain
 const hurdle=slow.repeatLift>fast.repeatLift?Math.ceil(100*bet/(slow.repeatLift-fast.repeatLift)):0
 const signal=fast.id===slow.id?'Один вариант лидирует и сейчас, и на горизонте '+p.horizon+' дней.':('За '+p.horizon+' дней вариант «'+slow.title+'» опережает лидера на '+cash(gap)+'. Для этого нужно получить хотя бы '+hurdle+'% прогнозной разницы от возвратов. '+(hurdle>75?'Преимущество хрупкое. Смену стратегии оставляю вам.':''))
 const items=[...new Set(choices.map(c=>c.a))]
 const group=portfolio(s,p.horizon).groups
 return '<article class="lens"><header><h2>Сегодня или за '+p.horizon+' дней?</h2><small>К обычным продажам</small></header><div class="matrix"><small>Стратегия</small><small>Сейчас</small><small>С возвратами</small>'+items.map(x=>'<div><b>'+x.title+'</b><small>'+choices.filter(c=>c.a===x).map(c=>objectives[c.goal]).join(' · ')+'</small></div><b class="'+(x===fast?'win':'')+'">'+signed(x.gain)+'</b><b class="'+(x===slow?'win':'')+'">'+signed(x.long)+'</b>').join('')+'</div><p>'+signal+'</p>'+
 (interactive?'<div class="row">'+btn('idea:6','Разобрать в Cowork →','ghost')+btn('tab:guests','Проверить на сезоне','link')+'</div>':'')+
 '<details><summary>Как посчитан возврат</summary><p>Для каждой брони учитываю отклик на тариф, вероятность согласия на контакт 76%, шанс ещё одного визита и маржу двух ночей. Из прогноза вычитаю возвраты обычных продаж.</p>'+Object.values(group).map(g=>row(g.name,percent(g.probability)+' · '+g.repeat+' из '+g.mature)).join('')+'<small>Справа показаны повторные заезды и клиенты, у которых прошёл весь срок наблюдения. При малой выборке преобладают учебные допущения. Вес исходной оценки равен 12 наблюдениям. Суммы не входят в фактическую маржу.</small></details></article>'
}
function race(result,h){
 const names=['Обычные продажи','Маржа сейчас','С повторными визитами']
 if(!result)return '<article class="lens"><h2>Проверить на '+h+' днях</h2><p>Что останется отелю после выездов, отмен, комиссий и затрат на смены? Сравню три стратегии на копиях одного отеля.</p>'+btn('race','Сравнить три стратегии','primary')+'<small>Независимый эксперимент. Никаких изменений в плане.</small></article>'
 if(result.progress)return '<article role="status">Проверяю день '+result.progress+' из '+h+'…</article>'
 const base=result[0].margin,high=Math.max(1,...result.flatMap(x=>x.series.map(n=>Math.abs(n-base))),...result.flatMap(x=>x.series.map(n=>Math.abs(n))))
 const win=result.reduce((a,b)=>a.margin>=b.margin?a:b)
 const spread=result[2].margin-result[1].margin
 const scale=Math.max(1,...result.flatMap(x=>x.series.map((y,i)=>Math.abs(y-result[0].series[i]))))
 const path=x=>['M0 80',...x.series.map((v,i)=>'L'+(520*(i+1)/x.series.length)+' '+(80-70*(v-result[0].series[i])/scale))].join(' ')
 return '<article class="lens"><header><h2>'+h+' дней · '+(spread===0&&win!==result[0]?'Общий результат':names[result.indexOf(win)])+'</h2><small>Учебный эксперимент</small></header><p>'+(spread===0?'Активные стратегии дали одинаковую маржу. Причин менять приоритет пока нет.':'Стратегия с возвратами '+(spread>0?'опередила стратегию текущей маржи':'уступила стратегии текущей маржи')+' на '+cash(Math.abs(spread))+'. Проверьте другой горизонт перед сменой приоритета.')+'</p>'+btn('debrief','Разобрать в Cowork →','ghost')+'<div class="matrix"><small>Стратегия</small><small>Маржа</small><small>К базе</small>'+result.map((x,i)=>'<div><b>'+names[i]+'</b><small>'+x.visits+' выездов · '+x.returns+' повторных</small></div><b>'+cash(x.margin)+'</b><b class="'+(x===win?'win':'')+'">'+signed(x.margin-base)+'</b>').join('')+'</div><small>Прирост маржи к обычным продажам · от 1 до '+h+' дней</small><svg class="trend" viewBox="0 0 520 160" role="img" aria-label="Накопленная разница по неделям"><path d="M0 80H520" stroke="#a9adc0" stroke-dasharray="4 4"/><path d="'+path(result[1])+'" stroke="#4338ca"/><path d="'+path(result[2])+'" stroke="#008267" stroke-dasharray="9 5"/></svg><div class="row"><b style="color:#4338ca">Маржа сейчас</b><b style="color:#008267">С возвратами</b></div><details><summary>Проверить расчёт</summary><p>На трёх копиях начинаю без активных кампаний и поручений, с текущим остатком бюджета отеля. В двух активных вариантах моделирую согласование управляющим раз в неделю и до одного предложения в день. После убытка жду очередного разбора. В базе нет продвижения и допродаж.</p>'+result.map((x,i)=>'<h3>'+names[i]+'</h3>'+row('Кампании · расходы',x.campaigns+' · '+cash(x.spend))+row('Предложения гостям',x.offers)+row('Маржа повторных заездов',cash(x.repeatNet))+row('На гостя за визит',x.guestCount?cash(x.margin/x.guestCount):'—')).join('')+'<small>В марже учтены завершённые брони модели и затраты без броней. Один сценарий спроса. Причинный эффект и прибыль всего отеля по нему определить нельзя.</small></details></article>'
}
function book(s,h){
 const {clients,groups}=portfolio(s,h)
 const observed=Object.values(groups).filter(x=>x.n)
 const mature=sum(observed,x=>x.mature)
 return '<article class="lens"><header><h2>Ценность клиента</h2><nav>'+[30,60,90].map(d=>btn('window:'+d,d+' дн.',h===d?'on':'')).join('')+'</nav></header><small>Один клиент — одна первичная бронь со всеми её гостями. Повторный заезд связан с исходной бронью.</small><div class="matrix"><small>Первые заезды</small><small>Маржа</small><small>От возвратов</small>'+observed.map(g=>'<div><b>'+g.name+'</b><small>'+g.n+' первичных броней</small></div><b>'+cash(g.first)+'</b><b>'+cash(g.real)+'</b>').join('')+'</div><small>Полный срок наблюдения прошли '+mature+' из '+clients.length+'. Учитываю только завершённые возвраты за '+h+' дней после выезда.</small><details><summary>История каждого клиента · '+clients.length+'</summary>'+clients.map(c=>'<div class="lead"><b>'+names[c.room]+' · выезд '+day(c.out)+' · '+c.group+'</b>'+row('Первый визит',cash(c.first))+c.history.slice().reverse().map(x=>row(day(x.d)+' · '+x.title,x.accepted?'Принято':'Отказ')).join('')+(c.returned!=null?row('Возврат · '+day(c.returned),cash(c.again)):c.open!=null?row('Повторная бронь',day(c.open)):c.expected?row('Ожидаемый вклад возврата',cash(c.expected)):'<small>Новый контакт не планирую</small>')+'</div>').join('')+'</details></article>'
}
const prompts=['Увеличь прибыль на 15%, без скидок','Маржа на гостя','Максимизируй загрузку','Допродажи проживающим','Верни гостей на повторный визит','Что изменилось и что предлагаешь взамен?','Учти возвраты за 90 дней','Если спрос упадёт на 20%?','Сравни стратегии','Какой отклик нужен?','Сколько не хватает до цели?','Шаг назад','Обычный спрос','Защити маржу','Начни сначала','Хочу 20 тысяч без скидок','Как сэкономить на запуске?','Убери минимум']
function weekly(s){
 const r=report(s),m=s.mandate,g=r.target-r.current-r.booked
 const pct=r.target?Math.min(100,Math.max(0,100*r.current/r.target)):0
 const projected=r.target?Math.min(100-pct,Math.max(0,100*r.booked/r.target)):0
 return '<article class="weekly"><header><div><small>'+day(r.from)+' – '+day(r.from+6)+' · новые продажи</small><h2>'+(m?(s.day>m.end?'Срок истёк':s.paused?'На паузе':objectives[m.filters.goal||'total']+' · L'+s.level):'Ориентир на неделю')+'</h2></div>'+ (m?btn('revoke','Отозвать цель'):btn('idea:0','Задать цель →','ghost'))+'</header>'+
 (m?'<small>'+esc(describe({...m.filters,limit:m.filters.budget}))+' · до '+day(m.end)+'</small>':'')+
 '<div>'+row('Маржа по выездам',cash(r.current))+row('Ещё в бронях до конца недели',cash(r.booked))+
 (r.target?'<div class="meter"><i style="width:'+pct+'%"></i><i style="width:'+projected+'%"></i></div>'+row('Цель по марже · +'+r.goal+'%',cash(r.target))+'<small>Прошлая неделя '+cash(r.prev)+'. '+(g>0?'До цели с учётом броней осталось '+cash(g)+'.':'Если заезды состоятся, запас составит '+cash(-g)+'.')+'</small>':'<small>Для расчёта роста нужна прибыльная неделя.</small>')+'</div>'+
 '<div class="row">'+btn('idea:3','Предложить услуги')+btn('idea:4','Вернуть гостей')+'</div>'+
 (s.reports.length?'<details><summary>Отчёты по понедельникам</summary>'+s.reports.map(x=>row(day(x.day)+' · закрыто '+cash(x.closed),x.target?'Цель '+cash(x.target):'Нет базы')).join('')+'</details>':'')+'</article>'
}
function personal(s,focus){
 const list=actions(s),allowed=s.orders.filter(o=>!o.cancelled&&o.out>=s.day-14&&(persona(s,o).allowed||s.preferences?.[persona(s,o).client]?.mute))
 const id=o=>[o.created,o.room,o.in,o.out].join('_')
 const o=allowed.find(y=>id(y)===focus)||allowed.find(y=>id(y)===list.find(x=>x.type==='stay')?.id)||allowed.at(-1)
 if(!o)return ''
 const profile=persona(s,o),options=list.filter(x=>x.id===id(o)),x=options[0]
 const fields=[['','Нет'],...Object.entries(services).map(([k,v])=>[k,v.label])]
 return '<article class="lens focus"><header><h2>Что предложить гостю</h2>'+select('visitor','Бронь',id(o),allowed.map(y=>[id(y),names[y.room]+' · '+day(y.in)+' – '+day(y.out)]))+'</header><small>'+profile.group+' · завершённых визитов '+profile.visits+' · '+(profile.allowed?'Есть согласие':'Предложения отключены')+'</small>'+
 (x?'<div class="recommend"><header><h2>'+x.title+'</h2><b>'+cash(x.price)+'</b></header><p>'+x.why+'</p>'+row('Вклад при согласии',cash(x.margin))+row('Вероятность согласия',percent(x.p))+row('Ожидаемый вклад',cash(x.expected))+'<small>До обучения '+percent(x.baseline)+' · похожих ответов '+x.similar+' из '+x.samples+'.</small>'+(s.level>=2?btn('offer:'+x.key,'Проверить предложение','primary'):'')+btn('guestTalk:'+id(o),'Обсудить в Cowork','link')+'</div>':'<p>'+(s.paused?'Работа приостановлена.':!profile.allowed?'Не связываюсь по просьбе гостя.':profile.seen.some(z=>s.day-z.d<3)?'После контакта выдерживаю три дня.':'С учётом дат, лимита, истории и свободных мест подходящих предложений нет.')+'</p>')+
 (options.length>1?'<details><summary>Другие варианты · по ожидаемому вкладу</summary>'+options.slice(1).map(z=>row(z.title+' · '+percent(z.p),cash(z.expected))).join('')+'</details>':'')+
 (s.level>=2?'<details><summary>Уточнить пожелания гостя</summary><form id="preference" data-id="'+id(o)+'">'+select('like','Интерес',profile.like,fields)+select('avoid','Не предлагать',profile.avoid,fields)+'<label>Лимит за предложение, ₽<input type="number" placeholder="Без лимита" min="0" max="1000000" name="limit" value="'+(profile.limit??'')+'"></label><label><input name="mute" type="checkbox" '+(!profile.allowed?'checked':'')+'> Отключить предложения</label><button class="primary">Пересчитать</button></form></details>':'')+
 (profile.seen.length?'<div>'+profile.seen.map(z=>row(day(z.d)+' · '+z.title,z.accepted?'Принято':'Отказ')).join('')+'</div>':'')+'</article>'
}
function lessons(s){
 const data=learning(s).filter(y=>y.n)
 return '<article class="lens"><header><h2>Как меняется прогноз</h2><small>За 90 дней</small></header>'+
 (data.length?data.map(y=>'<div class="lead"><header><b>'+y.label+'</b><small>'+y.hits+' из '+y.n+' согласились</small></header>'+row('Ожидали в среднем',percent(y.predicted))+row('Получили',percent(y.actual))+'<small>'+(y.limited?'Приостановил автоматические предложения. Ошибка выше исходной.':y.n<6?'Пока мало ответов для оценки качества.':y.mse<y.reference?'Средняя квадратичная ошибка снизилась.':'Улучшения пока нет.')+'</small></div>').join(''):'<p>Пока нет ответов. Выберите предложение и задайте реакцию гостя в демо.</p>')+
 '<details><summary>Что влияет на решение</summary><p>Учитываю ответы на конкретную услугу. Совпадение канала, состава гостей и этапа поездки повышает вес ответа. Каждые 21 день вес уменьшается вдвое. Поправка ограничена диапазоном от −26 до +22 п.п. После отказа не повторяю услугу 30 дней. После любого контакта жду три дня.</p><p>Сравниваю ошибку вероятности до и после обучения. При шести и более ответах и ухудшении более чем на 0,015 останавливаю автоматическую допродажу этой услуги.</p></details></article>'
}
function connectModel(){
 return '<form id="connectModel" autocomplete="off"><h2>Свободный диалог</h2><p>OpenRouter получит ваш вопрос, до восьми последних реплик с ответами и сводку учебных расчётов. Не вводите персональные данные. Каждый вопрос использует до двух платных запросов по вашему тарифу.</p><label>Модель<input name="model" required value="openai/gpt-4.1-mini" maxlength="100" autocomplete="off"></label><label>Ключ OpenRouter<input type="password" name="token" autocomplete="off" required minlength="12" placeholder="Только для этой сессии"></label><small>Ключ хранится в памяти вкладки до отключения или перезагрузки. История беседы сохраняется на устройстве. У модели нет прав на запуск.</small><div class="row"><button class="primary">Подключить на сессию</button>'+btn('dismiss','Отмена')+'</div></form>'
}

function leads(s,f,type,focus){
 const all=actions(s,f).filter(x=>focus?x.id===focus:x.type===type)
 const rows=all.filter((x,i)=>all.findIndex(y=>y.id===x.id)===i)
 return '<article class="opps"><h2>'+(type==='stay'?'К существующим броням':'Повторный визит')+'</h2><small>'+(focus?'Выбранная бронь · отклик смоделирован.':'По одному предложению на бронь с согласием. Отклик смоделирован.')+'</small>'+
 (rows.length?rows.slice(0,3).map(x=>'<div class="lead"><small>'+x.stage+' · '+names[x.room]+' · '+day(x.date)+'</small><h3>'+x.title+'</h3>'+row('Гостю',cash(x.price))+row('Вклад при согласии',signed(x.margin))+row('С учётом отклика',cash(x.expected))+'<header><small>Отклик '+Math.round(x.p*100)+'%</small>'+(s.level>=2?btn('offer:'+x.key,'Проверить →','ghost'):'Только анализ')+'</header></div>').join(''):'<p>'+(s.paused?'Поставлено на паузу.':'Нет подходящих предложений по текущим правилам.')+'</p>')+'</article>'
}
function lifecycle(s){
 const r=report(s)
 return '<div class="tiles">'+tile('Допродажи',cash(r.upgrades),'Вклад услуг до общих затрат')+tile('Повторные заезды',cash(r.repeatMargin),r.returns+' завершено')+tile('На клиента',r.clients?cash(r.value):'—',r.clients+' клиентов · все визиты за пилот')+'</div><small>Показатели пересекаются и входят в экономику завершённых заездов.</small><div class="pair">'+leads(s,{},'stay')+leads(s,{},'return')+'</div><details><summary>История предложений · '+s.contacts.length+'</summary>'+s.contacts.map(x=>row(day(x.d)+' · '+names[x.room]+' · '+x.title,x.by+' · '+(x.accepted?'Принято':'Отказ'))).join('')+'</details>'
}
function receipt(x,common=0){
 const data=[['Номера',x.rooms,x.rooms,x.roomCost],...x.rows.map(r=>[r.label,r.guest,r.income,r.cost])]
 return '<div class="mix">'+data.map(([name,guest,income,cost])=>'<div class="col"><header><span>'+name+'</span><b>'+cash(income-cost)+'</b></header><div class="bar"><i class="best" style="width:'+Math.max(0,100*(income-cost)/Math.max(x.margin,1))+'%"></i></div></div>').join('')+'</div><details><summary>Чеки, выплаты и затраты</summary><div class="scroll"><table><tr><th>Направление</th><th>Гости платят</th><th>Отелю</th><th>Затраты</th><th>Вклад</th></tr>'+data.map(([name,guest,income,cost])=>'<tr><td>'+name+'</td><td>'+cash(guest)+'</td><td>'+cash(income)+'</td><td>'+cash(cost)+'</td><td>'+cash(income-cost)+'</td></tr>').join('')+'<tr><th>Всего</th><th>'+cash(x.guest)+'</th><th>'+cash(x.revenue)+'</th><th>'+cash(x.roomCost+x.serviceCost)+'</th><th>'+cash(x.margin)+'</th></tr></table></div></details>'+row('Общие расходы',cash(common))+row('Маржа после расходов',cash(x.margin-common))+row('На одного гостя',x.people?cash((x.margin-common)/x.people):'Нет гостей')+'<small>Трансфер и экскурсия — партнёрские услуги. В доход отеля входит 15% от их цены. Расходы на проживание включают комиссию площадки.</small>'
}
function guestPage(s,a,l){
 const x=account(l.done),common=l.cohort.spend+l.cohort.ops
 const list=s.orders.filter(o=>!o.cancelled&&o.out>s.day)
 const total=account(list)
 return '<div class="tiles">'+tile('Потратили гости',cash(x.guest),x.people+' гостей · '+l.done.length+' выездов')+tile('Доход отеля',cash(x.revenue),'В том числе услуги '+cash(x.extras))+tile('Маржа на гостя',x.people?cash((x.margin-common)/x.people):'—','После общих расходов')+'</div><article><header><h2>Откуда приходит маржа</h2>'+btn('tab:agent','Сравнить в Cowork →','link')+'</header><p>Завершённые заезды с начала пилота. Базовые проживания и постоянные расходы отеля исключены.</p>'+receipt(x,common)+'</article><details><summary>Предстоящие заезды · '+total.people+' гостей, доход '+cash(total.revenue)+'</summary>'+list.map(o=>row(day(o.in)+' · '+names[o.room]+' · '+o.people+' чел. · '+(o.extras.map(e=>e.label).join(', ')||'Только номер'),cash(o.gross))).join('')+'</details><article><h2>Услуги отеля и 8ty Connect</h2><div class="serviceGrid">'+Object.entries(services).map(([k,z])=>'<div class="service"><div class="row"><b>'+z.label+'</b><span class="tag">'+(!s.enabled.includes(k)?'Отключено':k==='spa'&&s.spaOpen===false?'Нет мест':s.auto.includes(k)?'По правилу':'Согласование')+'</span></div><small>'+z.source+'</small>'+row('Цена для гостей',cash(z.price))+row('Вклад отелю',cash(z.income-z.cost))+'<small>На один заказ · до '+(k==='spa'?Math.min(s.spa,z.capacity):z.capacity)+' в день</small></div>').join('')+'</div>'+btn('tab:rules','Управлять услугами','ghost')+'</article>'
}
const jobState={watch:'Наблюдаю',ready:'Нужно решение',active:'Запущено',done:'Завершено',expired:'Срок истёк',stopped:'Снято'}
function tasks(s){
 return '<article><header><h2>Поручения</h2><span class="tag">'+s.jobs.filter(j=>['watch','ready','active'].includes(j.status)).length+' в работе</span></header>'+(s.jobs.length?s.jobs.map(j=>'<div class="task"><header><b>'+jobState[j.status]+'</b><small>№ '+j.id+' · до '+day(j.until)+'</small></header><p>'+esc(describe(j.filters))+' · от '+cash(j.target)+'</p><div>'+esc(j.note)+'</div><div class="row">'+(j.status==='ready'&&!s.active&&s.level>=2&&s.skipped!==s.day?btn('job:'+j.id,'Проверить предложение','primary'):'')+(['ready','watch'].includes(j.status)?btn('discard:'+j.id,'Снять','link'):'')+'</div></div>').join(''):'<p>Задайте условия в диалоге. Агент будет проверять их каждый день и вернётся с предложением.</p>')+'</article>'
}
function cowork(s,thread,p,questions,session,busy){
 const f=thread.filters,scenario=plan({...s,paused:false},f),x=scenario.best
 const comparison=thread.pin?plan({...s,paused:false},thread.pin).best:null
 const diff=comparison?'<div class="col"><small>Сохранённое сравнение · '+esc(describe(thread.pin))+'</small><b>'+comparison.title+' · '+signed(comparison.gain)+'</b>'+row('Разница текущего плана',signed(x.gain-comparison.gain))+row('Изменение резерва',signed(x.reserve-comparison.reserve))+'<small>Оба варианта пересчитаны на сегодня.</small><div class="row">'+btn('restore','Вернуть условия','link')+btn('unpin','Убрать','link')+'</div></div>':btn('pin','Зафиксировать для сравнения','link')
 const cards=thread.messages.map(m=>'<div class="bubble user">'+esc(m.q)+'</div><div class="reply"><small>✦ 8ty · '+(m.model?'ИИ':'Расчёт')+' · '+day(m.d)+'</small><p>'+esc(m.body)+'</p></div>').join('')
 const enabled=!f.shock&&!s.paused&&!s.active&&x.id!=='hold'&&s.level>=2&&s.skipped!==s.day
 return '<div class="workspace"><article><header><h2>'+(thread.acq?'Привлечение':thread.focus?'Предложение гостю':'Коммерческий директор')+'</h2>'+btn('new','Новая тема','link')+'</header><div class="dialogue">'+(cards||'<div class="reply"><small>✦ Коммерческий директор</small><p>Сравнил '+p.plans.length+' вариантов на '+day(p.from)+' – '+day(p.from+6)+'. Можно изменить условия, посмотреть расчёт и поручить мне следить за результатом.</p></div>')+'</div><div class="row">'+(thread.acq?['Каналы','Бюджет','Что с бронями?','Стратегии','Экономика 8ty']:thread.focus?['Почему этот вариант?','Напиши сообщение гостю','Короче']:questions.slice(0,3)).map((v,i)=>btn((thread.acq?'growthAsk:':thread.focus?'guestAsk:':'ask:')+i,v)).join('')+'</div>'+(busy?'<div role="status" class="row"><small>Проверяю условия и считаю варианты…</small>'+btn('stopReply','Остановить','link')+'</div>':'')+'<form id="chat"><input aria-label="Вопрос агенту" placeholder="'+(thread.focus?'Как предложить услугу?':session?'Задайте вопрос об отеле':'Уложись в 5 тысяч')+'" required maxlength="1600"><button class="primary">Спросить</button></form><small>'+(session?'Ответ ИИ. Сверяйте суммы с расчётом 8ty.':'Локальный расчёт по правилам.')+' Запуск требует подтверждения.</small><div class="row">'+(thread.focus||thread.acq?[]:f.shock?[12,11]:[0,6,7,8,11]).map(i=>btn('idea:'+i,prompts[i],'link')).join('')+'</div><details '+(thread.focus||thread.acq?'hidden':'')+'><summary>Ещё вопросы</summary><div class="row">'+prompts.map((v,i)=>btn('idea:'+i,v,'link')).join('')+'</div></details></article><div class="stack">'+(thread.acq?acqSummary(s,thread):thread.focus||thread.intent==='stay'||thread.intent==='return'?f.shock?'<article>Сначала верните обычный спрос.</article>':leads(s,f,thread.intent,thread.focus):'<article class="proposal"><span class="label">'+(f.shock?'Стресс-тест':'Черновик')+' · '+day(s.day)+'</span><h2>'+x.title+'</h2><p>'+esc(describe(f))+'</p><strong class="big">'+signed(x.gain)+'</strong><small>К обычным продажам · '+x.slots.length+' вариантов размещения</small><div>'+row('Приоритет',objectives[f.goal||p.goal||'total'])+row('На гостя при полной продаже',cash(perGuest(x)))+row('С возвратами за '+scenario.horizon+' дн.',signed(x.long))+row('Резерв',cash(x.reserve))+row('При слабом спросе',signed(x.diff[0]))+'</div>'+diff+(f.shock?'<small>Гипотетический сценарий. Запуск отключён.</small>':(enabled?btn('preview','Проверить запуск','primary'):'<small>'+(s.paused?'Это расчёт на случай снятия паузы. Запуск заблокирован.':s.active?'Уже действует кампания. Можно поручить наблюдение.':'Запуск недоступен. Проверьте ограничения и права.')+'</small>')+'<form id="watch"><label>Сообщить при приросте от<select name="target"><option value="10000">10 000 ₽</option><option value="20000">20 000 ₽</option><option value="30000">30 000 ₽</option><option value="50000">50 000 ₽</option></select></label><button>Следить 3 дня</button></form><small>Результат появится в поручениях. Для запуска потребуется ваше согласование.</small>'+(s.level>=2&&!s.active&&!s.paused&&!f.issue&&!f.moneyIssue?btn('mandate',s.mandate?'Заменить цель':'Поручить на 4 недели','ghost'):''))+'</article>')+'</div></div>'+(thread.acq||thread.focus||thread.intent==='stay'||thread.intent==='return'?'':decision(s,scenario,false))+tasks(s)
}

function path34(p,c,f){
 const best=p.chosen,amount=p.need,second=p.alternatives.filter(x=>x.key!==best.key&&x.hit).sort((a,b)=>a.spend-b.spend)[0]
 const summary=!best.steps.length?'Сейчас нет подходящих запусков. Проверьте ограничение в разборе каналов.':!best.hit?'До цели не хватает '+cash(amount-best.gain)+'. Считаю доступный объём без увеличения лимита.':second&&best.spend<second.spend?'Экономия '+cash(second.spend-best.spend)+' по сравнению с планом «'+second.title+'».':best.hit?'Учитываю риск недобора и стоимость достижения цели.':''
 const allocated=acquisition.channels.map(x=>({title:x.title,id:x.id,value:sum(best.steps.filter(y=>y.id===x.id),z=>z.cost)})).filter(x=>x.value)
 return '<article class="lens play34"><header><h2>План на период</h2><small>Осталось до цели '+cash(amount)+'</small></header><div class="plans34">'+p.alternatives.map(x=>'<div class="option34 '+(x===best?'picked34':'')+'"><small>'+(x===best?'✦ ':'')+x.title+'</small><strong>'+signed(x.gain)+'</strong><span>Расход '+cash(x.spend)+'</span><small>При спаде '+signed(x.low)+'</small></div>').join('')+'</div><p>'+summary+'</p>'+
 (best.steps.length?'<div class="stack"><header><b>Распределение средств</b><small>'+cash(best.spend)+' из '+cash(p.remaining)+'</small></header><div class="strip34">'+allocated.map(x=>'<i class="hue34 '+x.id+'" style="width:'+100*x.value/Math.max(1,p.remaining)+'%"></i>').join('')+'</div><div class="row">'+allocated.map(x=>'<small><i class="dot34 hue34 '+x.id+'"></i>'+x.title+' · '+cash(x.value)+'</small>').join('')+'</div></div><details><summary>Когда и куда · '+best.steps.length+' запусков</summary>'+best.steps.map(x=>row(day(x.d)+' · '+x.title+' · '+x.quota+' мест',cash(x.cost)+' → '+signed(x.gain))).join('')+'<small>Одна волна в день, без повторения канала два дня подряд. Для каждой волны выделяю отдельные даты и дома. После продаж перераспределяю свободный остаток.</small></details>':'')+
 '<details><summary>Как выбираю стратегию</summary><p>Сначала проверяю, какой план покрывает цель. При экономии бюджета сравниваю 15% маржи стресс-сценария в пределах цели за вычетом расходов. При приоритете маржи выбираю наибольший прогноз, при защите от спада — лучший результат при слабом спросе. Если при экономии ни один план не достигает цели, сравниваю прогноз плюс 12% маржи при спаде. Коэффициенты учебные.</p><p>В базовом прогнозе сохраняется 87% броней. В стресс-сценарии отклик ниже на 22 п.п., сохраняется 80%. У каждого канала свои даты, комиссия и вероятность обычной продажи. Доход 8ty в выборе не участвует.</p></details></article>'
}
function money34(s,c,t){
 const a=t.app
 const calc=(k,v)=>row(k,cash(v))
 return '<article class="lens"><header><h2>Экономика отеля и 8ty</h2><small>После выезда · учебный расчёт</small></header><div class="duo34"><section><small>Чепош Парк</small><strong>'+signed(t.realized)+'</strong>'+calc('Маржа заездов без бонуса',t.settled-a.reward)+calc('Вознаграждение 8ty',a.reward)+calc('Без продвижения',-t.baseline)+calc('Реклама',-t.spent)+'</section><section><small>8ty</small><strong>'+signed(a.net)+'</strong>'+calc('Бронирование',a.roomFee)+calc('Услуги партнёров',a.partner)+calc('Выплата отелю',-a.reward)+calc('Связь и агент',-a.costs)+'</section></div>'+
 '<h3>Как гости пришли в 8ty</h3>'+row('Приглашены отелем',a.sent)+row('Активировали 8ty',a.joined+(a.sent?' · '+Math.round(100*a.joined/a.sent)+'%':''))+row('Уже были в 8ty',a.existing)+row('Завершённые экскурсии',a.partner/1140)+
 '<small>'+(c.f.invites?'Приглашение при заезде только с согласием.':'Инвайты отеля выключены. ')+'На брони через 8ty Travel комиссия 4% уже вычтена из маржи отеля. Бонус включён в неё один раз. Вклад 8ty считается отдельно от общей суммы платежей гостей.</small>'+
 '<details><summary>Сверить проводки по заездам</summary><p>Модельные условия. Экскурсия 7 600 ₽, комиссия партнёра 1 140 ₽. Отель получает 342 ₽ за первую экскурсию нового активированного гостя. Платформа оплачивает 6 ₽ за приглашение и 42 ₽ за обслуживание активного гостя. Рекламный бюджет уходит на размещения, без дохода 8ty.</p>'+
 a.rows.filter(x=>x.sent||x.existing).map(x=>'<div class="lead"><b>'+day(x.d)+' · '+names[x.room]+'</b><small>'+(x.existing?'Из 8ty':x.joined?'Активация от отеля':'Приглашение')+(x.service?' · экскурсия':'')+(x.closed?' · выезд':' · ожидается выезд')+'</small>'+calc('Комиссия за бронь',x.fee)+calc('Комиссия за услугу',x.closed&&x.service?1140:0)+calc('Выплата отелю',x.reward)+calc('Затраты 8ty',x.cost)+'</div>').join('')+'</details></article>'
}
const signedFit=n=>Math.abs(n)<.001?'Гибкие даты':(n>0?'+':'')+(n*100).toFixed(1)+' п.п. к отклику'
function pitch34(a,x){
 const opening={club:'Будем рады видеть вас снова. Предлагаем',travel:'Для вашей поездки на Алтай подобрали',premium:'Для гостей премиальной программы доступны',partner:'До экскурсии по Алтаю можно провести',ota:'В Чепош Парке свободны'}[a.id]
 return opening+' две ночи в доме «'+names[x.room]+'» с '+day(x.in)+' по '+day(x.out)+' для двоих за '+cash(x.roomPrice)+'.'+(a.discount?' Скидка '+a.discount+'% включена.':'')
}
const acqStatus={watch:'Слежу за отменами',running:'Агент работает',review:'Проверка',paused:'Пауза',stopped:'Остановлено',done:'Завершено'}
const date33=d=>new Date(Date.UTC(2027,0,11+d)).toISOString().slice(0,10)
const range33=f=>day(f.from)+' – '+day(f.from+f.length-1)
function acqPanel(s,f,c,edit,facts){
 const p=acquisition.inspect(s,f,c),a=p.best,t=p.totals
 const locked=c&&!['stopped','done'].includes(c.status)
 const met=t.net>=f.target,live=['running','watch'].includes(c?.status),today=c?.waves.at(-1)?.d===s.day
 const final=!!c&&!locked&&t.valid.length===t.closed.length
 const compare=p.options.filter(x=>!x.stop&&x.id!==a?.id).sort((a,b)=>b.gain-a.gain)[0]
 const reason=p.trouble||(met?'Расходы остановлены до проверки заездов':today?'Следующая волна доступна завтра':'')
 const left=Math.max(0,f.target-t.net)
 const title=c&&!locked?'Итоги продвижения':met?'Цель по броням достигнута':p.trouble||(!c?(p.chosen.hit?p.chosen.title:'Цель под риском'):live?'Привлечение идёт':'Проверить канал «'+a.title+'»')
 const buttons=!edit&&(!c||locked&&!live)&&!reason?btn('acqCheck',!c?'Проверить запуск':'Согласовать волну','primary'):''
 const info=c&&!locked?'Маржа после расходов составила '+cash(t.realized)+'. '+(t.pending?'Ожидается ещё '+signed(t.pending)+'.':t.realized>=f.target?'Цель превышена на '+cash(t.realized-f.target)+'.':'До цели не хватило '+cash(f.target-t.realized)+'.'):c&&live&&!met?'Последний канал — '+c.waves.at(-1).title+'. До цели по броням '+cash(left)+'. Завтра проверю отмены и выберу следующую аудиторию.':(a&&!p.trouble&&!met&&(!c||locked))?'Начну с канала «'+a.title+'». '+a.who+' · '+day(a.slots[0].in)+' · '+(a.discount?'Закрытый тариф −'+a.discount+'%.':'Предлагаю обычный тариф.')+' Публичная цена сохранена.':''
 const occupied=p.cap?Math.round(p.sold/p.cap*100):0
 let h='<article class="campaign"><div class="stack"><header><span class="label">✦　'+(c?acqStatus[c.status]:'План агента')+' · L'+s.level+'</span><small>'+range33(f)+'</small></header><h2>'+esc(title)+'</h2><p>'+esc(info||c?.log[0]?.text||'Проверьте даты, остаток бюджета и условия отбора.')+'</p><div class="row">'+buttons+(live?btn('acqFinish','До итогов →','primary')+btn('acqPause','Пауза','ghost'):'')+(locked?btn('acqStop','Завершить','ghost'):btn('acqEdit',c?'Новая кампания':'Изменить цель','ghost'))+btn('acqExplain','Обсудить','link')+'</div>'+
 (reason&&locked?'<small>'+esc(reason)+'</small>':'')+'</div><div class="pocket"><small>'+(final?'Дополнительная маржа':c?'По броням за вычетом расходов':'Прогноз за период')+'</small><strong>'+(!c&&!a?'—':signed(c?t.net:p.chosen.gain))+'</strong><div class="meter"><i style="width:'+Math.min(100,Math.max(0,(c?t.net:p.chosen.gain)*100/f.target))+'%"></i></div>'+row('Цель',cash(f.target))+row(c?'Потрачено':'План расходов',cash(c?t.spent:p.chosen.spend))+(c?row('Осталось в резерве',cash(c.reserve)):a?row('Резерв при запуске',cash(s.level===3?p.remaining:a.cost)):'')+'<small>'+(final?'Все заезды сверены. Расходы вычтены.':c?'Открытые брони могут отмениться.':'Лимит '+cash(f.budget)+'. '+(s.level===3?'Резерв включает все волны. Неиспользованная часть вернётся при остановке.':'Оплата каждой волны требует согласования.'))+'</small></div></article>'
 if(!c&&!edit)h+='<div class="row">'+btn('demo34','Пример с инвайтами и 8ty Connect','ghost')+'<small>Только симуляция · без отправки</small></div>'
 if(edit){
  h+='<article class="lens"><h2>Поручение агенту</h2><form id="goal33"><div class="inputs33"><label>Начало заездов<input type="date" name="from" min="'+date33(s.day+2)+'" max="'+date33(s.day+84)+'" value="'+date33(f.from)+'" required></label>'+select('length','Дней',f.length,[7,14,28])+'<label>Прирост маржи, ₽<input type="number" required min="1" max="10000000" name="target" value="'+f.target+'"></label><label>Бюджет, ₽<input type="number" required min="0" max="1000000" name="budget" value="'+f.budget+'"></label>'+select('discount','Закрытая скидка до, %',f.discount,[0,5,10,15])+select('audience','Аудитория',f.audience||'all',[['all','Выбирает агент'],['new','Только новые гости'],['repeat','Вернуть гостей'],['weekday','Гибкие будни'],['weekend','Заезд в пт или сб']])+select('priority','Если цель достижима',f.priority||'efficient',[['efficient','Беречь бюджет'],['margin','Увеличить маржу'],['risk','Защитить от спада']])+'</div><div class="row">'+acquisition.channels.map(x=>'<label class="choice"><input type="checkbox" name="channel" value="'+x.id+'" '+(f.channels.includes(x.id)?'checked':'')+'>'+x.title+'</label>').join('')+'</div><label class="choice"><input name="invites" type="checkbox" '+(f.invites?'checked':'')+'> Приглашать в 8ty при заезде при наличии согласия</label><label class="choice"><input name="guided" type="checkbox" '+(f.guided?'checked':'')+'> Разрешить оформление экскурсии по выбору гостя на L3 в этой кампании</label><small>Публичная цена фиксирована. Доступно по правилам отеля '+cash(ledger(s).available)+', предельная скидка '+s.cap+'%.</small><div class="row"><button class="primary">Пересчитать план</button>'+btn('acqCancel','Отмена')+'</div></form></article>'
 }
 if(c){
  if(final)h+='<div class="tiles">'+tile('Завершено заездов',t.closed.length,'Отменено · '+(t.orders.length-t.valid.length))+tile('ROMI',t.romi==null?'—':t.romi+'%','На весь рекламный расход')+tile('Стоимость привлечения',t.cac==null?'—':cash(t.cac),'На новую бронь с выездом')+'</div>'
  else h+='<div class="tiles">'+tile('Закрыто после расходов',signed(t.realized),t.closed.length+' завершённых заездов · весь расход учтён')+tile('Ожидается по броням',signed(t.pending),t.valid.length-t.closed.length+' предстоящих или текущих')+tile('Резерв',cash(c.reserve),'Свободно отелю '+cash(ledger(s).available))+'</div>'
 }
 if(live&&c.status==='running')h+='<div class="row"><small>Проверить реакцию агента</small>'+btn('acqShock',c.stress?'Спад запланирован':'Нет отклика','ghost')+btn('acqCut','Сократить остаток вдвое','ghost')+'</div>'
 if(final&&c.origin)h+='<article class="lens"><h2>План и результат</h2>'+row('Исходный прогноз',signed(c.origin.gain))+row('Отклонение маржи',signed(t.realized-c.origin.gain))+row('Расход сверх плана',signed(t.spent-c.origin.spend))+'<p>Провёл '+c.waves.length+' запусков вместо '+c.origin.steps.length+'. Отменено броней — '+(t.orders.length-t.valid.length)+'. Осталось от лимита '+cash(c.f.budget-t.spent)+'.</p></article>'
 if(c&&!final)h+='<article class="lens"><h2>Последнее решение</h2><p>'+esc(c.log[0]?.text||'')+'</p>'+c.log.filter(x=>/Изменил план|снова не хватает|Отключил/.test(x.text)&&x!==c.log[0]).slice(0,2).map(x=>row(day(x.d),esc(x.text))).join('')+'</article>'
 if(!final&&!edit&&!met&&(!c||locked))h+=path34(p,c,f)
 if(c)h+=money34(s,c,t)
 if(!final){
 h+='<article class="lens"><header><div><small>Номерной фонд · '+occupied+'% занято</small><h2>'+p.gap+' '+plural33(p.gap)+' для привлечения</h2></div>'+btn('acqOps','Открыть шахматку →','link')+'</header><div class="graph33">'
 for(let i=0;i<f.length;i+=7){
  const week=p.days.slice(i,i+7)
  h+='<button data-action="acqOps:'+week[0].d+'"><header><small>'+day(week[0].d)+'</small><b>'+sum(week,x=>x.gap)+'</b></header><div class="week33">'+week.map(x=>'<div title="'+day(x.d)+' · '+x.gap+' доступно"><i style="height:'+x.gap*12.5+'%"></i><i style="height:'+(x.cap-x.count-x.gap)*12.5+'%"></i><i style="height:'+x.count*12.5+'%"></i></div>').join('')+'</div></button>'
 }
 h+='</div><div class="row key33"><small>Занято · '+p.sold+'</small><small>Защищено · '+(p.cap-p.sold-p.gap)+'</small><small>Можно продвигать · '+p.gap+'</small></div><small>Защищаю обычный спрос, активные квоты и ближайшие двое суток. Ремонт исключён. Предлагаю только две свободные ночи подряд.</small></article>'
 }
 if(!c||locked&&!met){
 h+='<article class="lens"><header><h2>Куда направить бюджет</h2><small>Одна волна · до четырёх броней</small></header>'+
 (a?'<p>'+a.title+' даёт '+signed(a.gain)+' дополнительной маржи'+(compare?'. Альтернатива «'+compare.title+'» даёт '+signed(compare.gain):'')+'. При слабом отклике ожидаю '+signed(a.low)+'.</p>':'')+
 p.options.slice().sort((x,y)=>Number(!!x.stop)-Number(!!y.stop)||y.gain-x.gain).map(x=>'<details class="channel33"><summary><span class="mark33 '+x.id+'">'+({club:'Б',travel:'8ty',premium:'С',partner:'П',ota:'О'})[x.id]+'</span><span><b>'+x.title+'</b><small>'+x.who+'</small></span><b class="'+(x===a?'win':'')+'">'+(x.stop||signed(x.gain))+'</b></summary>'+'<p>'+esc(x.slots?.length?pitch34(x,x.slots[0]):x.offer)+'</p>'+row('Соответствие датам',signedFit(x.fit))+row('Эффект скидки к обычному тарифу',signed(x.gain-x.plain))+row('Расход за волну',cash(x.cost))+row('Аудитория в демо',x.reach)+row('Комиссия',x.fee+'%')+row('Закрытая скидка',x.discount+'%')+row('Отклик на предложение',Math.round(x.p*100)+'%')+row('Доля обычной маржи в расчёте',Math.round(x.organic*100)+'%')+row('Отклик до поправки на даты',Math.round(x.prior*100)+'%')+row('Принятые брони после отмен',x.booked+' из '+x.attempts)+'<small>Аудитории и доступ к каналам смоделированы. Отклик относится к отобранным запросам после перехода. Количество показов моделируется отдельно.</small></details>').join('')+'</article>'
 }
 if(c){
 const waves=c.waves
 h+='<article class="lens"><header><h2>Что принесли кампании</h2><small>За вычетом отмен</small></header><div class="matrix"><small>Канал</small><small>Брони</small><small>Расход</small>'+acquisition.channels.filter(x=>waves.some(w=>w.channel===x.id)).map(x=>'<b>'+x.title+'</b><b>'+t.valid.filter(o=>o.channel===x.id).length+'</b><b>'+cash(sum(waves.filter(w=>w.channel===x.id),w=>w.cost))+'</b>').join('')+'</div>'+
 row('Показы → переходы',sum(waves,w=>w.reach)+' → '+sum(waves,w=>w.clicks))+row('Брони → отмены → выезды',t.orders.length+' → '+(t.orders.length-t.valid.length)+' → '+t.closed.length)+row('Маржа выездов до рекламы',cash(t.settled))+row('Оценка без продвижения',cash(t.baseline))+row('Расходы на продвижение',cash(t.spent))+row('Дополнительная маржа',signed(t.realized))+row('ROMI по выездам',t.romi==null?'Пока нет выездов':t.romi+'%')+row('CAC по новым заездам',t.cac==null?'Нет новых заездов':cash(t.cac))+
 '<small>ROMI — дополнительная маржа после рекламы, делённая на затраты. CAC — расходы на новые аудитории на одну завершённую первичную бронь. Собственная база исключена. Привлечение в приложение и продажа проживания учитываются отдельно.</small>'+
 '<details><summary>Проверить брони</summary>'+t.orders.map(o=>row(names[o.room]+' · '+day(o.in)+' · '+acquisition.channels.find(x=>x.id===o.channel).title,o.cancelled?'Отмена':cash(o.roomPrice))).join('')+'</details></article>'+
 '<article class="lens"><h2>Решения агента</h2>'+c.log.slice(0,3).map(x=>row(day(x.d),esc(x.text))).join('')+'<details><summary>Весь журнал · '+c.log.length+'</summary>'+c.log.map(x=>row(day(x.d),esc(x.text))).join('')+'</details><details><summary>Все волны · '+waves.length+'</summary>'+waves.map(w=>row(day(w.d)+' · '+w.title+' · −'+w.discount+'%',w.booked+' из '+w.quota+' · '+cash(w.cost))).join('')+'</details></article>'
 }
 h+='<details><summary>Границы поручения и источники</summary><p>Все кампании и канал Сбера смоделированы. Внешних отправок нет. Восемь домов учебной модели связаны с «Операциями».'+(facts?' Срез PMS на 27 декабря 2026 года содержит '+facts.pms.confirmed+' подтверждённых броней на '+cash(facts.pms.totalRub)+'. В нём нет полной истории отмен. Он не определяет доступность на февраль.':'')+'</p><p>L1 — анализ. L2 — согласование каждой волны. L3 — ежедневный выбор канала в рамках разрешённого бюджета. Не более одной волны в день. При нулевых продажах, потере доступа или исчерпании фонда расходы прекращаются.</p>'+btn('tab:rules','Проверить полномочия','link')+'</details>'
 if(s.archive33?.length)h+='<details><summary>Архив кампаний</summary>'+s.archive33.map(z=>row(range33(z.f),signed(acquisition.result(s,z).net)+' по броням')).join('')+'</details>'
 return h
}
function plural33(n){return n%100>=11&&n%100<=14?'ночей':n%10===1?'ночь':n%10>=2&&n%10<=4?'ночи':'ночей'}
function review33(s,f,c){
 const p=acquisition.inspect(s,f,c),a=p.best
 if(!a||p.trouble)return '<p>Пересчитайте условия.</p>'+btn('acqBack','Закрыть')
 const x=a.slots[0],txt=pitch34(a,x)
 return '<div class="stack"><small>Подтверждение · L'+s.level+' · только демо</small><h2>'+a.title+'</h2><p>'+a.who+'</p><div class="recommend33">'+txt+'</div>'+row('Публичная цена за две ночи',cash(x.rack))+row('Общий резерв',cash(s.level===3?p.remaining:a.cost))+row('Из него на эту волну',cash(a.cost))+row('Остаток после запуска',cash(s.level===3?p.remaining-a.cost:0))+row('Прогноз волны',signed(a.gain))+'<details><summary>Проверить квоту · '+a.slots.length+'</summary>'+a.slots.map(o=>row(names[o.room]+' · '+day(o.in)+' – '+day(o.out),cash(o.roomPrice))).join('')+'</details><small>'+(s.level===3?'Разрешаете агенту ежедневно выбирать из каналов «'+acquisition.channels.filter(x=>f.channels.includes(x.id)).map(x=>x.title).join('», «')+'». Закрытая скидка до '+Math.min(f.discount,s.cap)+'%.':'Подтверждаете одну волну.')+' Цель '+cash(f.target)+'. Публичные цены остаются прежними. '+(f.invites?'Приглашения в 8ty включены с согласием. ':'Приглашения выключены. ')+(f.guided?'На L3 разрешена экскурсия по выбору гостя.':'')+'</small><div class="row">'+btn('acqGo','Запустить в демо','primary')+btn('acqBack','Вернуться')+'</div></div>'
}

export function mount32(host,opts={}){
 const root=host.shadowRoot||host.attachShadow({mode:'open'})
 let s=opts.state||start(),tab=opts.view||'sales',n=7,offset=0,cell=null,error='',timer=null,prompt=null,dialog=[],notice='',old=null
 let experiment=null,horizon=90,confirm32=null,draft=null,jobId=null
 const threadKey='8ty.revenue32.threads'
 let threads=[{filters:{},messages:[]}],selected=0
 try{const saved=JSON.parse(localStorage.getItem(threadKey));if(saved?.length){threads=saved;selected=Math.max(0,Math.min(saved.length-1,Number(localStorage.getItem(threadKey+'.selected'))||0))}}catch{}
 const remember=()=>{try{localStorage.setItem(threadKey,JSON.stringify(threads));localStorage.setItem(threadKey+'.selected',String(selected))}catch{}}
 const ctrl=new AbortController()
 const on=(k,f)=>root.addEventListener(k,f,{signal:ctrl.signal})
 function pause(){clearInterval(timer);timer=null}
 function send(type,extra={}){
  try{
   cancelReply();const next=command(s,{type,v:s.v,...extra})
   if(opts.persist?.(next,s.v)===false)throw Error('План изменён в другой сессии. Обновите страницу.')
   experiment=null;s=next;error='';cell=null;prompt=null
   notice=type==='day'?'':s.events[0].text
  }catch(e){error=e.message;pause()}
 }
 let goal33=null,edit33=false,reviewing=null
 const current33=()=>goal33?null:s.acquisition
 const config33=()=>goal33||s.acquisition?.f||acquisition.defaults(s)
 let question=[]
 function draw(){
  const p=plan(s),a=s.active||p.best,l=ledger(s),f=opts.facts
  const sorted=p.plans.slice().sort((x,y)=>y.gain-x.gain)
  const pending=!s.active&&a.id!=='hold'&&s.skipped!==s.day
  const title=s.active?'В работе · '+a.title:p.reason|| (s.skipped===s.day?'Решение отложено':a.title)
  const status=s.active?s.active.source+' · выполняю':s.paused?'На паузе':pending?(s.level===1?'Только рекомендация':'Нужно ваше решение'):'Под наблюдением'
  const nav=[['sales','Утро'],['attract','Привлечение'],['ops','Операции'],['guests','Доход с гостя'],['agent','Cowork'],['log','Эффект'],['rules','Полномочия']]
  question=[s.paused?'Почему убыток?':'Почему этот вариант?','Без скидок','Бюджет до 5 000 ₽','Добавь ужин','А если без SPA?','Маржа на гостя']
  let h='<style>'+css32+'</style>'
  if(opts.compact){
   root.innerHTML=h+'<header class="tiny"><div><b>'+title+'</b><small>'+day(s.day)+' · Демо · '+status+'</small></div>'+btn('full','Спрос и тарифы →','ghost')+'</header>';return
  }
  h+='<div class="shell"><header><div class="row"><span class="logo">8ty</span><small>Чепош Парк　/　'+(tab==='attract'?'Коммерция':'Спрос и тарифы')+'</small></div><div class="row"><span class="tag">Демо · гостям не пишем</span>'+(opts.exit?btn('exit','К разделу','link'):'')+'</div></header>'
  h+='<header><h1>'+({sales:'Доброе утро',attract:'Привлечение',ops:'План отеля',guests:'Доход с гостя',agent:'Cowork',log:'Экономика',rules:'Полномочия'})[tab]+'</h1><div class="row clock"><b>'+day(s.day)+' 2027</b>'+btn('play',timer?'Ⅱ Пауза':'▷ Автоход')+btn('day','Завтра →')+'</div></header>'
  h+='<nav>'+nav.map(([k,v])=>btn('tab:'+k,v,k===tab?'on':'')).join('')+'</nav>'
  if(timer)h+='<small role="status">Каждые 12 секунд проходит один учебный день. Неподтверждённое предложение истекает. Автоматические решения действуют в рамках полномочий.</small>'
  if(error)h+='<div role="alert" class="alert">'+esc(error)+'</div>'
  if(notice)h+='<header class="tag" role="status">'+esc(notice)+btn('clear','Закрыть','link')+'</header>'
  const actions=['running','watch'].includes(s.acquisition?.status)?btn('tab:attract','Управлять привлечением','primary'):s.active?btn('pause','Приостановить','ghost'):s.paused?btn('resume','Возобновить','primary'):pending&&s.level>=2?btn('review','Проверить и согласовать','primary')+btn('decline','Пропустить','ghost'):btn('tab:rules','Проверить правила','primary')
  const runner=sorted.find(x=>!x.blocked&&x.id!==a.id)
  const history=s.trials.slice(-5)
  const latest=history.at(-1)
  const shortlist=[a,...sorted.filter(x=>x.id!==a.id&&!x.blocked&&x.id!=='hold').slice(0,3),...(a.id==='hold'?[]:[p.plans[0]])]
  const loss=s.paused&&latest?.delta<0
  const plain=p.plans.find(x=>a.keys.length&&x.keys.join()===a.keys.join()&&x.delta===0)
  const description=loss?'Гости выбрали '+latest.bought+' из '+latest.count+' предложений «'+latest.title+'». Продвижение стоило '+cash(latest.spend)+'. Брони сохранены. Перед новым запуском сравните варианты без скидки.':p.reason?'Кампания не запущена. Подтверждённые заезды сохраняю.':s.skipped===s.day?'Сегодня оставляю обычные продажи. Завтра заново проверю спрос.':a.keys.length?'Квота на заезды с платными услугами — '+a.slots.length+'. При полной продаже останется '+cash((a.info.margin-a.costs-a.spend)/a.info.people)+' на гостя.':a.id==='hold'?'У альтернатив нет достаточного прироста в заданных пределах. Оставляю обычные продажи.':a.delta<0?'Ограничиваю скидку по промокоду отдельным предложением. Публичный тариф сохранён.':a.id==='ota'?'Дополнительные продажи покрывают комиссию 18%. Сохраняю общий лимит номеров.':a.delta>0?'Спрос позволяет сохранить маржу при меньшем числе гостей.':'Предложение на сайте отеля сохраняет цену и исключает комиссию посредника.'
  if(s.jobs.some(j=>j.status==='ready')&&tab!=='agent')h+='<header class="alert">Cowork нашёл предложение по вашему поручению.'+btn('tab:agent','Проверить →','ghost')+'</header>'
  if(tab==='attract')h+=acqPanel(s,config33(),current33(),edit33,f)
  if(tab!=='attract'&&s.acquisition)h+='<header class="tag"><span>Привлечение · '+acqStatus[s.acquisition.status]+' · по броням '+signed(acquisition.result(s).net)+'</span>'+btn('tab:attract','К кампании →','link')+'</header>'
  if(tab==='sales'){
   h+='<article class="hero">'+scene+'<span class="label">✦　'+status+'　·　'+day(p.from)+' – '+day(p.from+6)+'</span><h2>'+(loss?'Остановил продвижение':title)+'</h2><p>'+description+'</p>'
   if(loss)h+='<div class="col"><div class="value">'+signed(latest.delta)+'</div><small>К обычным продажам · ожидалось '+signed(latest.estimate)+'</small></div>'
   if(plain&&a.delta&&pending)h+='<p>При обычной цене ожидаю '+Math.round(plain.conversion*100)+'% отклика, при '+(a.delta>0?'+':'')+a.delta+'% на номер — '+Math.round(a.conversion*100)+'%. Разница по марже '+signed(a.gain-plain.gain)+'.</p>'
   else if(a.gain&&s.skipped!==s.day&&runner&&a.gain>runner.gain)h+='<p>Преимущество перед '+(runner.id==='ota'?'продажей через OTA':'альтернативой «'+runner.title+'»')+' — '+cash(a.gain-runner.gain)+'.</p>'
   if(a.gain&&s.skipped!==s.day)h+='<div class="col"><div class="value">'+signed(a.gain)+'</div><small>Прогноз прироста маржи к обычным продажам</small></div>'
   h+='<div class="row">'+actions+btn('tab:agent','Обсудить в Cowork','ghost')+'</div></article>'
   h+=(!s.active&&!s.paused&&s.skipped!==s.day?decision(s,p):'')+weekly(s)
   h+='<div class="tiles">'+tile('Маржа на гостя',account(l.done).people?cash(l.realized/account(l.done).people):'—','Завершённые заезды · '+account(l.done).people+' чел.')+tile('Вклад кампаний',signed(sum(s.trials,x=>x.delta)),'Оценка сверх обычных продаж')+tile('Бюджет продвижения',cash(l.available),'В резерве '+cash(l.reserve))+'</div>'
   h+='<div class="pair"><article><header><h2>Что сделал агент</h2>'+btn('tab:log','История →','link')+'</header>'+feed(s.events.slice(0,4))+'</article><article><h2>Варианты на неделю</h2><small>Прирост маржи относительно обычных продаж</small>'
   const max=Math.max(1,...shortlist.map(x=>Math.abs(x.gain)))
   for(const x of shortlist)h+='<div class="col"><header><span>'+x.title+'</span><b class="'+(x.id===a.id?'money':'')+'">'+signed(x.gain)+'</b></header><div class="bar"><i class="'+(x.id===a.id?'best':'')+'" style="width:'+Math.abs(x.gain)*100/max+'%"></i></div>'+(x.blocked?'<small>'+x.blocked+'</small>':'')+'</div>'
   h+='</article></div>'
   h+='<details><summary>Все варианты · '+sorted.length+'</summary><div class="scroll"><table><tr><th>Предложение</th><th>Брони до</th><th>Прирост</th><th>Резерв</th><th>Ограничение</th></tr>'+sorted.map(x=>'<tr><td>'+x.title+'</td><td>'+x.slots.length+'</td><td>'+signed(x.gain)+'</td><td>'+cash(x.reserve)+'</td><td>'+(x.blocked||'—')+'</td></tr>').join('')+'</table></div></details>'
   h+='<details><summary>Как получился прогноз · '+day(p.from)+' – '+day(p.from+6)+'</summary>'+economy(a,p)+'<p>Для каждого предложения я проверяю пересечения ночей и смен, сравниваю маржу с обычными продажами на тех же датах. Расчётная конверсия зависит от цены, рынка и прошлых откликов. Это учебная оценка.</p></details>'
   h+='<details><summary>Рынок · '+cash(p.m.median)+' за ночь　/　наш тариф '+cash(p.m.rack)+'</summary><p>Учебная выборка. Одинаковые даты, два гостя, возвратный тариф без питания со сборами. Медиана шести сравнимых цен влияет на прогноз спроса.</p>'+p.m.quotes.map(q=>row(q.name+(q.reason?' · '+q.reason:''),cash(q.price))).join('')+'</details>'
   if(f)h+='<details><summary>Чепош Парк · срез админки 31 декабря 2026</summary><p>В отеле '+f.today.inhouse+' проживающих, '+f.today.arrivals+' заезд и '+f.today.departures+' выезда. На ближайшие семь дней '+f.plan7.bookings+' брони. Изменение реестра с 30 по 31 декабря по сопоставимым датам заезда</p>'+[0,7,14].map((j,i)=>{const a=f.series.slice(j+4,j+11).filter(x=>x!=null);return row((4+j)+'–'+(10+j)+' января · '+a.length+' дат',f.weeks[i]+' → '+sum(a,x=>x))}).join('')+'<small>16 января в отчёте отсутствует. По числу броней нельзя восстановить свободные дома. Архив не участвует в учебном ценообразовании.</small><h3>Срез PMS · 27 декабря 2026</h3>'+row('Подтверждённые брони',f.pms.confirmed)+row('Сумма броней',cash(f.pms.totalRub))+row('Оплачено',cash(f.pms.paidRub))+'<small>Включены будущие заезды. История отмен неполная. Из этих сумм нельзя вывести доход на гостя.</small></details>'
  }
  if(tab==='guests')h+=personal(s,visitor)+lessons(s)+race(experiment,horizon)+book(s,horizon)+lifecycle(s)+guestPage(s,a,l)
  if(tab==='ops'){
   const series=forecast(s,n)
   h+='<article><header><h2>Занятость · '+day(s.day)+' – '+day(s.day+n-1)+'</h2><nav>'+[7,30,90].map(x=>btn('len:'+x,x+' дн.',x===n?'on':'')).join('')+'</nav></header><strong>'+sum(series,x=>x.count)+' ночей занято из '+sum(series,x=>x.cap)+' доступных</strong><div class="graph">'+series.map(x=>'<i title="'+day(x.d)+' · '+x.count+' занято, прогноз '+x.projected[1]+'" style="height:'+x.projected[1]*12.5+'%"><b style="height:'+100*x.count/Math.max(1,x.projected[1])+'%"></b></i>').join('')+'</div><small>Синий — занято · светлый — ожидаемые продажи. Три сценария по истории откликов и дням недели — '+[0,1,2].map(i=>sum(series,x=>x.projected[i])).join(' / ')+' ночей. Учебная модель.</small></article>'
   const closed=s.forecastLog.filter(x=>x.actual!=null).slice(-30)
   if(closed.length)h+='<details><summary>Точность прогноза за 4 дня до заезда · '+closed.length+' дат</summary>'+row('Средняя ошибка, номеров',(sum(closed,x=>Math.abs(x.pred-x.actual))/closed.length).toFixed(2))+row('Если оставить число броней как есть',(sum(closed,x=>Math.abs(x.before-x.actual))/closed.length).toFixed(2))+'<small>Только учебные данные. Проверен горизонт четыре дня. График 7 / 30 / 90 дней — сценарная оценка.</small></details>'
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
    h+='<div class="stack"><h3>'+names[room]+' · '+day(d)+'</h3>'+(o?row(day(o.in)+' – '+day(o.out),cash(o.gross))+row('Маржа до общих затрат',cash(o.value))+(o.wave?row('Привлечение',acquisition.channels.find(y=>y.id===o.channel).title):''):x.kind==='base'?'Подтверждённое размещение защищено.':btn('repair',x.kind==='free'?'Закрыть ночь на ремонт':'Вернуть ночь в продажу'))+'</div>'
   }
   h+='</article>'
   const serviceOrders=s.orders.filter(o=>!o.cancelled).flatMap(o=>o.extras.filter(x=>x.d>=s.day&&x.d<s.day+14).map(x=>({...x,room:o.room}))).sort((a,b)=>a.d-b.d)
   h+='<details><summary>Заказы службам и партнёрам · '+serviceOrders.length+'</summary>'+serviceOrders.map(x=>row(day(x.d)+' · '+names[x.room]+' · '+x.label,x.source)).join('')+'<small>Только подтверждённые в модели услуги на ближайшие 14 дней. Отменённые брони сняты.</small></details>'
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
   if(loss)h+='<article><h3>Разобрал отклонение</h3><p>'+esc(discuss(s,'Почему убыток?').body)+'</p></article>'
   if(threads.length>1)h+='<nav>'+threads.map((t,i)=>btn('topic:'+i,esc(t.label||t.messages[0]?.q.slice(0,25)||'Новая тема'),selected===i?'on':'')).join('')+'</nav>'
   h+='<header class="provider"><small>'+(session?'Модель · '+esc(session.model):'Локальный расчёт · без модели')+'</small>'+ (session?btn('disconnect','Отключить модель','link'):btn('setup','Подключить ИИ','ghost'))+'</header>'
   h+=cowork(s,threads[selected],p,question,session,busy)
  }
  if(tab==='log'){
   h+=lessons(s)
   if(latest)h+='<article><header><h2>Последняя кампания</h2><span class="tag">'+day(latest.d)+'</span></header><b>'+latest.title+'</b><p>Ожидал '+Math.round(latest.expected*100)+'% отклика. Получено '+latest.bought+' из '+latest.count+' броней.</p><div>'+row('Вклад по броням после переменных затрат',cash(latest.booked))+row('Продвижение',cash(-latest.spend))+row('Без кампании · броней '+latest.baseline,cash(-latest.usual))+row('Разница к базе',signed(latest.delta))+'</div><small>Отклик симулируется независимо от прогноза агента. Отмены корректируют результат. Одна кампания не доказывает причинную связь.</small></article>'
   h+='<article><h2>Маржа с начала пилота</h2><div>'+row('Выручка по завершённым заездам',cash(sum(l.done,o=>o.gross)))+row('Ночи, комиссия и услуги',cash(-sum(l.done,o=>o.gross-o.value)))+row('Расходы на кампании',cash(-l.cohort.spend))+row('Смены и продукты',cash(-l.cohort.ops))+row('Маржа после расходов',cash(l.realized))+row('Расходы открытых броней',cash(l.cohort.deferred))+row('Затраты без броней',cash(l.cohort.unassigned))+row('Итог с затратами без броней',cash(l.realized-l.cohort.unassigned))+row('В будущих бронях до общих затрат',cash(l.open))+'</div><small>Учебная модель новых продаж. Базовые проживания и постоянные расходы отеля исключены. Общие затраты распределены по заездам. Расходы открытых броней войдут в маржу после выезда.</small></article>'
   h+='<article><h2>Чему научился агент</h2>'+(latest?'<div class="stack"><p>Последняя кампания · '+latest.title+'. Получено броней '+latest.bought+' из '+latest.count+'. Отклонение от ожиданий '+signed(latest.delta-latest.estimate)+'.</p><div>'+row('Средняя ошибка эффекта за '+history.length+' кампаний',cash(sum(history,x=>Math.abs(x.estimate-x.delta))/history.length))+row('Смещение прогноза',signed(sum(history,x=>x.estimate-x.delta)/history.length))+'</div></div>':'')+'<p>Отклик считаю отдельно для каждого предложения по последним 12 запускам. Добавляю три условных покупки на пять показов, чтобы один ответ не определял следующий тариф.</p>'
   for(const x of p.plans.filter(x=>x.n>0)){
    const runs=s.trials.filter(t=>t.id===x.id).slice(-12)
    h+=row(x.title,(runs.length?sum(runs,t=>t.bought)+' из '+sum(runs,t=>t.count):'Нет истории')+' · прогноз '+Math.round(x.conversion*100)+'%')
   }
   h+='</article><article><h2>Прогноз и результат</h2><div class="scroll"><table><tr><th>Запуск</th><th>Предложение</th><th>Брони</th><th>Прогноз</th><th>К базе</th></tr>'+s.trials.slice().reverse().map(t=>'<tr><td>'+day(t.d)+'</td><td>'+t.title+'</td><td>'+t.bought+' / '+t.count+'</td><td>'+signed(t.estimate)+'</td><td>'+signed(t.delta)+'</td></tr>').join('')+'</table></div><small>Оценка против обычных продаж в симуляции, с корректировкой отмен. Не прибавляется к марже. Без контрольной группы причинный эффект не установлен.</small></article><article><h2>Журнал действий</h2>'+feed(s.events)+'</article>'
  }
  if(tab==='rules'){
   h+='<article><h2>Что можно поручить агенту</h2><p>L1 — только анализ. L2 — запуск после вашего решения. L3 — агент сам применяет прямой тариф, промокод и повышение в заданных пределах с резервом до 5 000 ₽. По понедельникам проверка управляющего обязательна. Остальные дни L3 допускает изменение от −10% до +5%. OTA требует согласования.</p><form class="stack" id="policy"><div class="filters">'+[
    select('level','Полномочия',s.level,[[1,'L1 · Анализ'],[2,'L2 · Согласование'],[3,'L3 · Автономно']]),
    select('budget','Бюджет пилота, ₽',s.budget,[0,10000,30000,55000,100000,200000]),
    select('cap','Скидка до, %',s.cap,[0,5,10,15]),select('up','Повышение до, %',s.up,[0,5,10]),
    select('cost','Затраты на ночь, ₽',s.cost,[4500,7500,12000,20000]),select('spa','Места SPA',s.spa,[0,2,5,8]),
    select('staff','Резерв смены, мин',s.staff,[0,30,60,90]),select('robot','Робот',s.robot,[[0,'Недоступен'],[1,'В работе']]),
    select('verified','Фонд PMS',s.verified,[[1,'Сверен'],[0,'Нужна сверка']])].join('')+'</div><h3>8ty Connect · доступ к услугам</h3><div class="filters">'+Object.entries(services).map(([k,z])=>select('svc-'+k,z.label,s.enabled.includes(k)?s.auto.includes(k)?2:1:0,[[0,'Отключено'],[1,'Согласование'],[2,'Авто в L3']])).join('')+'</div><small>Сохранение изменений отзывает старое разрешение и пересчитывает план. На L3 агент может сразу запустить новую кампанию в пределах правил. Уже принятые брони сохраняются.</small><button class="primary">Применить правила</button></form><div class="row">'+btn(s.paused?'resume':'pause',s.paused?'Возобновить':'Остановить продвижение')+btn('reset','Сбросить демо','link')+'</div></article>'
   if(opts.legacy)h+='<article><h3>Лаборатория v27</h3><p>Отдельный учебный расчёт. Не меняет историю отеля.</p>'+btn('legacy','Открыть расчёт v27')+'</article>'
  }
  h+='<footer><small>Учебная модель · восемь домов · тарифы и события смоделированы</small>'+btn('reset','Сначала','link')+'</footer></div>'
  root.innerHTML=h
  if(tab==='agent'){const d=root.querySelector('.dialogue');d.scrollTop=d.scrollHeight}
  if(reviewing){
   const el=document.createElement('dialog')
   el.innerHTML=review33(s,config33(),current33());root.append(el);el.addEventListener('cancel',()=>{reviewing=null});el.showModal()
  }
  if(setup){
   const el=document.createElement('dialog');el.innerHTML=connectModel();root.append(el);el.addEventListener('cancel',()=>{setup=false});el.showModal()
  }
  if(confirm32){
   const el=document.createElement('dialog'),x=confirm32.item,f=confirm32.filters
   el.innerHTML='<div class="stack"><small>Учебная симуляция · без внешней отправки</small>'+(x?'<h2>'+x.title+'</h2>'+row(names[x.room],day(x.date))+row('Цена',cash(x.price))+row('Вклад при согласии',signed(x.margin)):'<h2>'+objectives[f.goal||'total']+'</h2><p>'+esc(describe(f))+'</p>'+row('28 дней',day(s.day)+' – '+day(s.day+27))+row('Рост недельной маржи',(f.growth??15)+'%')+row('Доступно на продвижение',cash(Math.min(f.limit??Infinity,l.available)))+'<small>Скидка до '+Math.min(f.cap??s.cap,s.cap)+'%. '+(s.level===3?'Агент сможет запускать кампании и предлагать до одной разрешённой услуги в день.':'Каждый запуск согласуем.')+' Возврат гостей только вручную. Новая цель заменяет прежнюю.</small>')+'<div class="row">'+btn('confirm32',x?'Предложить':'Подтвердить цель','primary')+btn('back32','Назад')+'</div>'+(x?'<details><summary>Задать ответ гостя в демо</summary><div class="row">'+btn('confirm32:yes','Согласие')+btn('confirm32:no','Отказ')+'</div></details>':'')+'</div>'
   root.append(el);el.addEventListener('cancel',()=>{confirm32=null});el.showModal()
  }
  if(prompt){
   const offer=draft?.offer||a
   const el=document.createElement('dialog')
   el.innerHTML='<div class="stack"><h2>'+offer.title+'</h2><p>'+day(p.from)+' – '+day(p.from+6)+' · до '+offer.slots.length+' заездов. Базовый тариф '+cash(p.m.rack)+' на первую ночь.</p>'+economy(offer,p)+'<small>Только симуляция. Принятые брони сохраняются при остановке. Новые показы прекращаются после квоты или при смене правил.</small><div class="row">'+btn('approve','Согласовать в демо','primary')+btn('cancel','Вернуться')+'</div></div>'
   root.append(el);el.addEventListener('cancel',()=>{prompt=null;draft=null;jobId=null});el.showModal()
  }
 }
 function economy(a,p){
  return '<div>'+row('Резерв на продвижение и ресурсы',cash(a.reserve))+row('Маржа без изменений',cash(p.plans[0].scenario[1]))+row('С предложением',cash(a.scenario[1]))+row('Прирост маржи',signed(a.gain))+row('От слабого спроса до высокого',signed(Math.min(...a.diff))+' … '+signed(Math.max(...a.diff)))+'</div><details><summary>Посмотреть заезды и цены</summary>'+a.slots.map(o=>row(names[o.room]+' · '+day(o.in)+' – '+day(o.out),cash(o.gross)+' / '+cash(o.value))).join('')+'<small>Доход отеля / вклад до общих затрат.</small></details><details><summary>Доход всех гостей при полной продаже квоты</summary>'+receipt(a.info,a.costs+a.spend)+'</details>'
 }
 let session=null,busy=null,setup=false,visitor='',retry=''
 function cancelReply(){busy?.abort();busy=null}
 async function chat(q){
  if(!q.trim())return
  if(/sk-(?:or-|proj-)|Bearer\s+\S{16}/i.test(q)||session&&q.includes(session.token)){error='Ключ нужно вводить только в окне подключения.';draw();return}
  cancelReply()
  const t=threads[selected],version=s.v,run=session?new AbortController():null,ex=Array.isArray(experiment)?experiment:null
  error='';retry=''
  let x
  if(run){
   busy=run;retry=q;draw()
   const auth=session
   const timeout=setTimeout(()=>run.abort(),45000)
   try{
    x=await converse(s,q,t,async(messages,json)=>{
     const r=await fetch('https://openrouter.ai/api/v1/chat/completions',{method:'POST',signal:run.signal,redirect:'error',credentials:'omit',referrerPolicy:'no-referrer',headers:{Authorization:'Bearer '+auth.token,'Content-Type':'application/json'},body:JSON.stringify({model:auth.model,messages,temperature:json?0:.35,max_tokens:json?300:900,...(json?{response_format:{type:'json_object'}}:{})})})
     if(!r.ok)throw Error(String(r.status))
     const value=(await r.json()).choices?.[0]?.message?.content
     if(typeof value!=='string'||value.includes(auth.token))throw Error('format')
     return value
    },ex)
    if(busy!==run||ctrl.signal.aborted||s.v!==version||threads[selected]!==t)return
    busy=null;retry=''
   }catch(e){
    if(busy!==run||ctrl.signal.aborted)return
    busy=null;error=({'401':'Проверьте ключ OpenRouter.','402':'Недостаточно средств на счёте модели.','429':'Лимит запросов модели. Повторите позже.'})[e.message]||'Модель не ответила или не смогла безопасно разобрать условия. Черновик сохранён. Повторите запрос или отключите модель.'
    draw();root.querySelector('#chat input').value=q;return
   }finally{clearTimeout(timeout)}
  }else{
   x=discuss(s,q,t.filters,{...t,experiment:ex,horizon})
   if(t.acq){x.body=acqReply(s,t,q);x.filters=t.filters}
   if(t.focus){x.body=guestAnswer(s,t.focus,q,x.filters);x.intent=t.intent}
  }
  if(JSON.stringify(x.filters)!==JSON.stringify(t.filters))t.undo=structuredClone(t.filters)
  t.messages.push({q,body:x.body,d:s.day,model:!!x.model})
  t.intent=x.intent;t.filters=x.filters;remember();draw()
  root.querySelector('#chat input')?.focus({preventScroll:true})
 }
 on('change',e=>{if(e.target.name==='visitor'){visitor=e.target.value;pause();draw()}})
 on('submit',e=>{
  e.preventDefault();pause()
  if(e.target.id==='goal33'){
   const fd=new FormData(e.target)
   const f={from:(Date.parse(fd.get('from'))-Date.UTC(2027,0,11))/86400000,length:+fd.get('length'),budget:+fd.get('budget'),target:+fd.get('target'),discount:+fd.get('discount'),audience:fd.get('audience'),priority:fd.get('priority'),invites:fd.has('invites'),guided:fd.has('guided'),channels:fd.getAll('channel')}
   try{acquisition.check(s,f);goal33=f;edit33=false;error='';notice='План обновлён. Показы не запущены.'}catch(e){error=e.message}
   draw();host.scrollIntoView({block:'start'});return
  }
  if(e.target.id==='connectModel'){
   const fd=new FormData(e.target),model=String(fd.get('model')).trim(),token=String(fd.get('token')).trim()
   if(!/^[a-zA-Z0-9._:/-]+$/.test(model)||token.length<12||model.includes(token)){error='Проверьте название модели и ключ.';setup=false;draw();return}
   session={model,token};setup=false;error='';draw();return
  }
  if(e.target.id==='preference'){
   const fd=new FormData(e.target);visitor=e.target.dataset.id
   send('profile',{id:visitor,settings:{like:fd.get('like'),avoid:fd.get('avoid'),limit:fd.get('limit')===''?null:Number(fd.get('limit')),mute:fd.has('mute')}})
   draw();return
  }
  if(e.target.id==='chat')return chat(e.target.querySelector('input').value)
  if(e.target.id==='watch'){
   const f=threads[selected].filters
   send('delegate',{target:Number(new FormData(e.target).get('target')),draft:{v:s.v,filters:f}})
   draw();root.querySelector('.workspace + article')?.scrollIntoView({block:'center'});return
  }
  const patch=Object.fromEntries([...new FormData(e.target)].map(([k,v])=>[k,['verified','robot'].includes(k)?!!Number(v):Number(v)]))
  patch.enabled=[];patch.auto=[]
  for(const k of Object.keys(services)){
   const v=patch['svc-'+k];delete patch['svc-'+k]
   if(v)patch.enabled.push(k)
   if(v===2)patch.auto.push(k)
  }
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
  if(busy)cancelReply()
  if(k==='demo34'){goal33={...config33(),invites:true,guided:true};edit33=true}
  else if(k==='acqShock'||k==='acqCut')send(k)
  else if(k==='acqEdit'){if(current33())goal33=acquisition.defaults(s);edit33=true}
  else if(k==='acqCancel'){edit33=false;goal33=null}
  else if(k==='acqOps'){
   const f=config33()
   offset=Math.min(83,Math.max(0,(v==null?f.from:+v)-s.day));n=90;tab='ops';cell=null
  }
  else if(k==='acqCheck'){
   const p=acquisition.inspect(s,config33(),current33())
   if(p.best&&!p.trouble)reviewing={v:s.v,pick:p.best.id}
  }
  else if(k==='acqGo'&&reviewing){
   const f=config33()
   send(current33()?'acqResume':'acqStart',{f,...reviewing});reviewing=null
   if(!error){goal33=null;edit33=false}
  }
  else if(k==='acqBack')reviewing=null
  else if(k==='acqFinish'){if(confirm('Провести учебные дни до последнего выезда? Время изменится для всех разделов демо. При необходимости согласования остановлюсь.'))send(k)}
  else if(k==='acqStop'||k==='acqPause')send(k)
  else if(k==='acqExplain'){
   const f=config33(),c=current33(),p=acquisition.inspect(s,f,c),a=p.best
   const body='Стратегия «'+p.chosen.title+'». Ожидаю ещё '+signed(p.chosen.gain)+' при расходе '+cash(p.chosen.spend)+'. Цель '+cash(f.target)+' за '+range33(f)+'. После защиты обычного спроса осталось '+p.gap+' '+plural33(p.gap)+'. '+(p.trouble|| (p.totals.net>=f.target?'По броням цель достигнута, останавливаю расходы.':a.title+' · за '+cash(a.cost)+' ожидаю '+signed(a.gain)+' дополнительной маржи. При падении отклика на 22 п.п. останется '+signed(a.low)+'.'))+' Доступно '+cash(p.remaining)+'. '+(c?'Маржа завершённых заездов за вычетом всех расходов '+signed(p.totals.realized)+'.':'')
   threads.unshift({label:'Привлечение · '+day(f.from),acq:f,acqId:c?.id,filters:{},messages:[{q:'Как выполнить цель привлечения?',body,d:s.day}]});selected=0;remember();tab='agent'
  }
  else if(k==='setup')setup=true
  else if(k==='dismiss')setup=false
  else if(k==='disconnect'){session=null;retry=''}
  else if(k==='stopReply'){draw();root.querySelector('#chat input').value=retry;return}
  else if(k==='tab'){tab=v;cell=null}
  else if(k==='idea'){
   if(tab!=='agent'&&threads[selected].messages.length){threads.unshift({messages:[],filters:{}});selected=0;tab='agent'}
   tab='agent';chat(prompts[+v]);host.scrollIntoView({block:'start'});return
  }
  else if(k==='guestTalk'){
   threads=threads.filter(t=>t.messages.length);threads.unshift({focus:v,label:names[actions(s).find(x=>x.id===v)?.room]||'Гость',messages:[],filters:{},intent:actions(s).find(x=>x.id===v)?.type||'stay'});selected=0;tab='agent'
   const t=threads[0],q='Что предложить этому гостю?'
   t.messages.push({q,body:guestAnswer(s,v,q),d:s.day});remember();draw();host.scrollIntoView({block:'start'});return
  }
  else if(k==='growthAsk')return chat(['Сравни каналы','Остаток бюджета','Что с бронями?','Стратегии','Экономика 8ty'][+v])
  else if(k==='guestAsk')return chat(['Почему этот вариант?','Напиши сообщение гостю','Короче'][+v])
  else if(k==='offer'){const item=actions(s).find(x=>x.key===v);if(item)confirm32={item,v:s.v};else error='Предложение устарело'}
  else if(k==='mandate')confirm32={filters:threads[selected].filters,v:s.v}
  else if(k==='back32')confirm32=null
  else if(k==='confirm32'&&confirm32){
   const {item,filters,v}=confirm32;confirm32=null
   if(item){visitor=item.id;send('serve',{key:item.key,v,response:action.endsWith(':yes')?true:action.endsWith(':no')?false:undefined})}
   else{send('mandate',{filters,v});if(!error)tab='sales'}
   host.scrollIntoView({block:'start'})
  }
  else if(k==='window'){horizon=+v;experiment=null}
  else if(k==='debrief'){
   tab='agent';threads.unshift({messages:[],filters:{}});selected=0
   chat('Почему такой итог сезона?');host.scrollIntoView({block:'start'});return
  }
  else if(k==='race'){
   const it=season(s,horizon),marker=experiment={progress:1}
   function run(){
    if(experiment!==marker||ctrl.signal.aborted)return
    try{
     let r=it.next()
     if(r.done)experiment=r.value
     else{marker.progress=r.value.day;setTimeout(run,0)}
    }catch(e){error=e.message;experiment=null}
    if(tab==='guests'&&!confirm32)draw()
   }
   run();return
  }
  else if(k==='ask')return chat(question[+v])
  else if(k==='play'){
   if(!playing)timer=setInterval(()=>{if(!document.hidden){send('day');draw()}},12000)
  }
  else if(k==='review'){draft=null;jobId=null;prompt=s.v}
  else if(k==='new'){threads.unshift({messages:[],filters:{}});selected=0;remember()}
  else if(k==='topic'){selected=+v;remember()}
  else if(k==='pin'){threads[selected].pin=structuredClone(threads[selected].filters);remember()}
  else if(k==='restore'){threads[selected].filters=structuredClone(threads[selected].pin);remember()}
  else if(k==='unpin'){delete threads[selected].pin;remember()}
  else if(k==='discard')send('discard',{job:+v})
  else if(k==='preview'||k==='job'){
   jobId=k==='job'?+v:null
   const filters=jobId?s.jobs.find(j=>j.id===jobId).filters:threads[selected].filters
   draft={v:s.v,offer:plan(s,filters).best,filters}
   if(draft.offer.id==='hold'){error='Условия изменились. Обновите поручение.';draft=null}
   else prompt=s.v
  }
  else if(k==='cancel')prompt=null
  else if(k==='approve'&&prompt!==s.v){prompt=null;error='Откройте расчёт повторно'}
  else if(k==='approve'&&draft){send('apply',{draft,job:jobId});draft=null;jobId=null;prompt=null}
  else if(k==='cell')cell=[+v,+i]
  else if(k==='repair'&&cell)send(k,{room:cell[0],d:cell[1]})
  else if(k==='prev'||k==='forward'){offset=Math.max(0,Math.min(83,offset+(k==='prev'?-7:7)));cell=null}
  else if(k==='len')n=+v
  else if(k==='reset'){
   if(confirm('Удалить историю учебного отеля и вернуться к первому утру?')){
    const next={...start(),v:s.v+1}
    if(opts.persist?.(next,s.v)!==false){goal33=null;edit33=false;visitor='';experiment=null;s=next;threads=[{messages:[],filters:{}}];selected=0;remember();cell=null;offset=0;tab=opts.view==='attract'?'attract':'sales'}
   }
  }else send(k)
  draw()
  if(k==='tab'||k==='day'||k.startsWith('acq'))host.scrollIntoView({block:'start'})
 })
 on('focusin',e=>{if(e.target.matches('input,select')){pause()}})
 draw()
 return ()=>{cancelReply();session=null;pause();ctrl.abort();root.replaceChildren()}
}





function acqSnapshot(s,t){
 const c=t.acqId?[s.acquisition,...(s.archive33||[])].find(x=>x?.id===t.acqId):null
 return acquisition.inspect(s,t.acq,c)
}
function acqSummary(s,t){
 const p=acqSnapshot(s,t)
 return '<article class="proposal"><h2>'+range33(t.acq)+'</h2>'+row('Цель',cash(t.acq.target))+row('По броням',signed(p.totals.net))+row('Остаток',cash(p.remaining))+'<small>Снимок поручения, показатели пересчитаны на сегодня. Управление доступно в разделе кампании.</small>'+btn('tab:attract','К привлечению →','primary')+'</article>'
}
function acqReply(s,t,q){
 const p=acqSnapshot(s,t),r=p.totals
 if(/8ty|платформ|комисси|пригла/i.test(q))return 'Вклад 8ty '+signed(r.app.net)+'. Бонус отеля '+cash(r.app.reward)+'. Активаций от отеля '+r.app.joined+'. Доход платформы не участвует в выборе канала.'
 if(/стратег|риск|сценар/i.test(q))return p.alternatives.map(x=>x.title+' · '+signed(x.gain)+' при расходе '+cash(x.spend)+', при спаде '+signed(x.low)).join('\\n')
 if(/бюдж|потрат|остат/i.test(q))return 'Из '+cash(t.acq.budget)+' потрачено '+cash(r.spent)+'. С учётом лимита отеля доступно '+cash(p.remaining)+'.'
 if(/брон|заезд|доход|марж/i.test(q))return 'Действующих броней '+r.valid.length+', завершено '+r.closed.length+'. Оценка по броням '+signed(r.net)+', закрыто с учётом всех затрат '+signed(r.realized)+'.'
 if(/канал|сравн|почему|лучш/i.test(q))return p.options.map(x=>x.title+' · '+(x.stop||signed(x.gain)+' при расходе '+cash(x.cost))).join('\\n')
 return 'Могу сравнить каналы, объяснить остаток бюджета и результат по броням. Чтобы изменить условия, откройте «Привлечение».'
}



const css32=":host{display:block;width:100%;min-width:0;box-sizing:border-box;container-type:inline-size;color:#1c2131;--sub:#626b7e;--accent:#392adc;--line:#e6e9f2;--shade:#f2f4f9;font:16px/1.48 -apple-system,BlinkMacSystemFont,\"Segoe UI\",sans-serif;font-variant-numeric:tabular-nums}*{box-sizing:border-box}button,select,input{font:inherit;color:inherit;min-width:0}button,select{cursor:pointer;border:none;font-size:15px;line-height:1.35;font-weight:550;border-radius:13px;background:var(--shade);padding:11px 16px}button:hover{filter:brightness(.96);box-shadow:0 0 0 1px #b6bdf0}button:focus-visible,input:focus-visible,select:focus-visible,summary:focus-visible{outline:3px solid #8380f9;outline-offset:2px}button:disabled{opacity:.6;cursor:default}button.primary{color:white;background:var(--accent);box-shadow:0 3px 8px #4433ec22}.ghost{color:var(--accent);background:#ffffffc9}.link{background:none;color:var(--accent);padding:7px}.tag{color:#4d42b5;font-size:13px;font-weight:600;background:#eeedff;border-radius:25px;padding:5px 10px}.ok{color:#067550}.label{font-size:14px;font-weight:600;color:var(--accent)}header,footer,.row,nav,.line,form{display:flex;flex-wrap:wrap;gap:10px;align-items:center}header,footer,.line{justify-content:space-between}h1,h2,h3,p{margin:0}h1,h2,h3{font-weight:600;letter-spacing:-.04em;line-height:1.16}h1{font-size:clamp(29px,4cqw,42px)}h2{font-size:24px}h3{font-size:19px}p{color:#515b70;max-width:70ch}small,label{color:var(--sub);font-size:14px}.shell,.stack,article,.col{display:flex;flex-direction:column;gap:16px;min-width:0}.shell{gap:20px}.col{gap:6px}.row{gap:8px}article,details,.summary{padding:24px;border:1px solid var(--line);border-radius:24px;background:white}summary{cursor:pointer;line-height:1.45;font-weight:600}details[open] summary{margin-bottom:15px}.hero{position:relative;isolation:isolate;overflow:hidden;padding:32px;background:linear-gradient(112deg,#efefff 4%,#e7eaff 65%,#d1dafa);border-color:#e1e4ff;gap:18px}.hero h2{font-size:clamp(29px,3.8cqw,43px);max-width:710px}.hero p{max-width:64%;color:#424969;font-size:17px}.hero svg{position:absolute;bottom:0;right:0;width:46%;height:100%;z-index:-1;mask-image:linear-gradient(to right,transparent,#000 43%)}.hero .value{color:var(--accent);font-size:clamp(30px,3.8cqw,42px);line-height:1.15;letter-spacing:-.04em;font-weight:620}.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:13px}.tiles article{gap:6px;padding:19px 22px}.tiles strong{font-size:clamp(22px,2.8cqw,31px);letter-spacing:-.04em}.pair{display:grid;grid-template-columns:1.15fr 1fr;gap:16px}.line{padding:11px 0;border-bottom:1px solid var(--line);gap:7px}.line:last-child{border-bottom:none}.line b{font-weight:600}.tiny{background:#efefff;border:1px solid #e1e1fa;border-radius:17px;padding:15px 20px;margin-bottom:12px}.tiny small{display:block}.tiny button{background:white;color:var(--accent)}nav{gap:5px;flex-wrap:nowrap;overflow:auto;scrollbar-width:none}nav button{white-space:nowrap;color:var(--sub);background:none}nav .on{background:#e8e7ff;color:var(--accent)}.alert{color:#804913;background:#fff2dc;border-radius:14px;padding:15px}.flow{border-left:2px solid #e0e1fc;margin:3px 0 2px 6px;padding-left:22px;display:grid;gap:18px}.event{position:relative}.event:before{content:'';position:absolute;top:7px;left:-28px;background:#584bee;box-shadow:0 0 0 4px #f1f0ff;width:10px;height:10px;border-radius:50%}.bar{height:7px;background:#f0f1f7;border-radius:9px;overflow:hidden}.bar i{display:block;height:100%;background:#c2c3f6;border-radius:9px}.bar .best{background:#473be5}.cells{display:grid;grid-template-columns:minmax(80px,1.35fr) repeat(7,1fr);gap:5px;align-items:center;text-align:center}.cells b{text-align:left;font-size:14px;font-weight:550}.cells button{min-width:0;padding:13px 0;border-radius:9px;color:#68748b;background:#eff1f7}.cells .order{color:#fff;background:#4b41db}.cells .free{color:#197459;background:#e4f7f0}.cells .plan{color:#4c37b1;background:#e5e3ff}.cells .repair{background:#ffe5cb;color:#87470b}.graph{display:flex;gap:3px;align-items:end;height:145px}.graph i{display:flex;align-items:end;background:#cbc9fc;flex:1;min-width:0;border-radius:5px 5px 0 0;overflow:hidden}.graph i b{width:100%;background:#5144df}.filters{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:16px}select{display:block;width:100%;margin-top:5px;color:#181d30}input{flex:1;border:1px solid #cdd2e3;border-radius:13px;padding:12px}form{flex-wrap:nowrap}.bubble{max-width:85%;padding:14px 18px;background:var(--shade);border-radius:16px;white-space:pre-wrap;overflow-wrap:anywhere}.user{background:#eae8ff;align-self:flex-end}.logo{font-size:24px;color:var(--accent);font-weight:900;letter-spacing:-.08em}.scroll{overflow:auto}table{border-collapse:collapse;width:100%;font-size:15px}th,td{text-align:left;white-space:nowrap;border-bottom:1px solid var(--line);padding:12px 12px 12px 0}.money{color:var(--accent);font-weight:600}\n@container(max-width:780px){.hero p{max-width:82%}.pair{grid-template-columns:1fr}.tiles article{padding:14px}.tiles strong{font-size:21px}.hero{padding:23px}.hero svg{opacity:.4}.shell{gap:14px}nav button{padding:10px;font-size:14px}article,details{padding:18px;border-radius:19px}}\n@container(max-width:590px){.tiles{grid-template-columns:1fr;gap:7px}.tiles article{display:grid;grid-template-columns:1fr auto;align-items:center;padding:12px 15px;gap:2px}.tiles article small:last-child{grid-column:span 2}.hero{padding:19px;gap:14px}.hero svg{height:55%;opacity:.25}.hero p{font-size:16px;max-width:none}.hero .row button{flex-grow:1}.cells{grid-template-columns:68px repeat(7,1fr);gap:3px}.cells b{font-size:12px;overflow:hidden;text-overflow:ellipsis}.cells button{font-size:13px;padding:10px 0}.filters{grid-template-columns:1fr 1fr}select{padding:10px 5px;font-size:14px}.line{font-size:15px}.bubble{max-width:96%}nav{flex-wrap:nowrap;gap:2px;justify-content:space-between}nav button{padding:8px 4px;font-size:clamp(11px,3.55cqw,14px)}.graph{gap:1px}.tiny{margin:8px 0}.clock button{font-size:14px;padding:10px 12px}}\n\n.mix{display:grid;gap:12px;margin:12px 0}.mix .bar{height:9px}.mix .best{background:linear-gradient(90deg,#5346de,#8986f4)}.workspace{display:grid;grid-template-columns:1.55fr 1fr;gap:16px;align-items:start}.workspace article{gap:16px}.workspace form{width:100%}.workspace form label{flex:1;min-width:0}.workspace form button{align-self:flex-end}.dialogue{display:flex;flex-direction:column;gap:14px;max-height:405px;overflow:auto;min-height:165px}.reply{display:grid;gap:6px;max-width:95%}.reply p{color:#30364b}.reply small{font-weight:600;color:var(--accent)}.proposal{background:linear-gradient(145deg,#f0efff,#fff)}.proposal .big{font-size:32px;letter-spacing:-.04em;color:var(--accent)}.task,.service{display:grid;gap:10px;border:1px solid var(--line);border-radius:16px;padding:16px}.serviceGrid{display:grid;grid-template-columns:1fr 1fr;gap:14px}.task p{font-size:15px}.service .line{padding:5px 0}.hero p{max-width:60%}.hero .value{letter-spacing:-.045em}nav{scrollbar-width:thin}\n@container(max-width:850px){.workspace{grid-template-columns:1fr}.dialogue{min-height:0;max-height:330px}.hero p{max-width:84%}.workspace .row button{font-size:14px;padding:9px 10px}}\n@container(max-width:600px){.serviceGrid{grid-template-columns:1fr}.hero p{max-width:100%}.shell>nav:first-of-type{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}.shell>nav:first-of-type button{font-size:14px;padding:8px 1px}.workspace form button{padding:10px}.workspace input{font-size:16px}.workspace{gap:12px}.workspace article{padding:16px}}\n\n.weekly,.opps,.lead{display:grid;gap:14px;align-content:start}.lead{border-top:1px solid var(--line);padding-top:16px;gap:6px}.meter{display:flex;height:10px;background:var(--shade);border-radius:8px;overflow:hidden;margin:12px 0}.meter i{background:var(--accent)}.meter i+i{background:#aaa5f9}.workspace .link{font-size:14px;padding:4px 6px}.weekly h2,.lead h3{margin:0}.lens{display:grid;gap:16px}.lens .matrix{display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:0 20px;align-items:stretch}.matrix>*{padding:14px 0;border-bottom:1px solid var(--line);align-content:center}.matrix>:nth-child(3n),.matrix>:nth-child(3n + 2){text-align:right}.matrix b{font-weight:550}.matrix .win{color:var(--accent);font-weight:700}.matrix small{display:block}.reply p{white-space:pre-line}.lens .lead{margin-top:14px}.workspace .dialogue{max-height:430px}.workspace .reply p{line-height:1.55}.workspace details{padding:12px}.workspace article{min-width:0}@container(max-width:580px){.lens .matrix{gap:0 8px;font-size:14px}.lens .matrix small{font-size:12px}.matrix>*{padding:10px 0}.matrix>div{overflow-wrap:anywhere}.lens nav{max-width:100%}.lens nav button{padding:8px}.lens h2{font-size:21px}}\n.trend{width:100%;max-width:660px;fill:none;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.trend path:first-child{stroke-width:1}@container(max-width:500px){.lens .matrix b{font-size:13px}}\n.focus .recommend{display:grid;grid-template-columns:1fr;gap:8px;background:linear-gradient(110deg,#f1f0ff,#fafbff);padding:22px;border-radius:20px}.recommend button{justify-self:start;margin-top:8px}.focus h2{margin:0}.focus select{max-width:100%}.focus form,#connectModel{display:grid;gap:16px;margin-top:16px}.focus form{grid-template-columns:repeat(auto-fit,minmax(170px,1fr));align-items:end}.focus input[type=checkbox]{width:20px;height:20px}.focus label:has(input[type=checkbox]){display:flex;align-items:center;gap:8px}.provider{padding:0 6px}.dialogue p{overflow-wrap:anywhere}#connectModel label{display:grid;gap:6px}#connectModel input{width:100%}@container(max-width:500px){.focus .recommend{padding:14px}.focus label{max-width:100%}.focus header{flex-wrap:wrap}}\n\n.campaign{display:grid;grid-template-columns:1.55fr 1fr;gap:32px;background:linear-gradient(112deg,#e9eaff,#f6f7ff 72%,#eeecff);padding:30px}\n.campaign h2{font-size:clamp(28px,3.8cqw,42px);line-height:1.12}.campaign p{color:#454b70;font-size:17px}.pocket,.recommend33{background:#ffffffcf;border-radius:20px;display:grid;gap:8px;align-content:center;padding:20px}.pocket strong{font-size:clamp(26px,3.2cqw,36px);color:var(--accent);letter-spacing:-.04em}.pocket .meter{margin:4px 0}.pocket .line{padding:3px 0}\n.graph33{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}.graph33 button{background:#f7f8fc;padding:14px}.week33{display:flex;gap:4px;height:104px;margin-top:12px}.week33>div{flex:1;display:flex;flex-direction:column;justify-content:end}.week33 i{display:block;border-top:1px solid white}.week33 i:first-child{border-radius:5px 5px 0 0}.week33 i:first-child,.key33 small:last-child:before{background:#36b898}.week33 i:nth-child(2),.key33 small:nth-child(2):before{background:#d7dcf3}.week33 i:last-child,.key33 small:first-child:before{background:#4941d8}.key33 small:before{content:'';display:inline-block;width:10px;height:10px;margin-right:6px;border-radius:3px}.key33{gap:16px}\n.channel33{border:0;border-top:1px solid var(--line);border-radius:0;padding:16px 0 0}.channel33 summary{display:grid;grid-template-columns:44px 1fr auto;align-items:center;gap:14px}.channel33 summary small{display:block;font-weight:400}.channel33 summary>b{font-size:17px;max-width:180px;text-align:right}.mark33{display:grid;place-items:center;width:44px;height:44px;border-radius:15px;background:#edf0ff;color:#413bc5;font-weight:700;font-size:18px}.mark33.travel{background:#3228e9;color:white}.mark33.premium{background:#dcf7ed;color:#086345}.mark33.partner{background:#fff1d9;color:#895809}.mark33.ota{background:#ffe5ef;color:#a43462}.win{color:#067550}\n#goal33{display:grid;gap:16px}.inputs33{display:grid;grid-template-columns:repeat(auto-fit,minmax(155px,1fr));gap:12px}.inputs33 label{display:grid;gap:7px}.inputs33 input,.inputs33 select{width:100%}.choice{display:flex;align-items:center;gap:6px;padding:8px;background:#f5f6fc;border-radius:9px}.choice input{width:17px;height:17px;accent-color:var(--accent)}.recommend33{background:#f1f0ff}\n@container(max-width:740px){.campaign{grid-template-columns:1fr;padding:18px;gap:14px}.pocket{padding:16px}.graph33{grid-template-columns:repeat(2,minmax(0,1fr))}.week33{height:68px}.graph33 button{padding:9px}.channel33 summary{gap:8px;grid-template-columns:34px 1fr minmax(0,28%)}.mark33{width:34px;height:34px;border-radius:11px;font-size:15px}.channel33 summary>b{font-size:14px;overflow-wrap:anywhere}.key33{gap:8px}.channel33 summary small{font-size:13px}.channel33 summary span{overflow-wrap:anywhere}.shell>nav:first-of-type{display:flex;flex-wrap:wrap;justify-content:start}.shell>nav:first-of-type button{padding:8px 9px}}\n\n\n.plans34,.duo34{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}.duo34{grid-template-columns:repeat(2,minmax(0,1fr))}.option34,.duo34 section{display:grid;gap:7px;background:#f6f7fb;padding:18px;border-radius:18px;align-content:start}.picked34,.duo34 section:last-child{background:#eeedff}.picked34{box-shadow:inset 0 0 0 1.5px #847cff}.option34 strong,.duo34 strong{font-size:clamp(21px,2.4cqw,29px);letter-spacing:-.045em}.picked34 strong,.duo34 section:last-child strong{color:var(--accent)}.option34 span{font-size:15px}.strip34{display:flex;height:13px;border-radius:10px;overflow:hidden;background:#eceef6;gap:1px}.dot34{display:inline-block;width:10px;height:10px;margin-right:5px;border-radius:10px}.hue34.travel{background:#5250e5}.hue34.club{background:#40afab}.hue34.partner{background:#e8a84a}.hue34.ota{background:#d7688a}.hue34.premium{background:#23854f}.play34 .stack{gap:10px}.duo34 .line{font-size:14px}.duo34 section .line{border-color:#dce1ed}\n@container(max-width:720px){.plans34,.duo34{grid-template-columns:1fr}.option34{grid-template-columns:1fr auto;padding:13px;gap:6px;align-items:center}.option34 strong{font-size:18px}.option34 small,.option34 span{font-size:13px}.duo34 section{padding:14px}.option34 small:last-child{text-align:right}}\n\ndialog{color:inherit;border:none;border-radius:26px;box-shadow:0 12px 110px #15163838;width:min(560px,94vw);padding:24px;max-height:90dvh;overflow:auto}dialog::backdrop{background:#1b144d44;backdrop-filter:blur(4px)}dialog details{padding:12px}dialog .stack{gap:12px}"
