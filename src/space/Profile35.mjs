const esc=v=>String(v??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';')
const rub=n=>n==null?'По запросу':n.toLocaleString('ru-RU')+' ₽'
const norm=s=>s.trim().toLowerCase().replaceAll('ё','е').replace(/[«»"]/g,'').replace(/\s+/g,' ')
const faq=['Йога, мастер-классы, волейбол и парения. Расписание уточняйте в канале отеля.','Банные дворы работают с 10:00 до 22:00. Акционные условия проверяем на дату.','Для пикников есть зоны на берегу Катуни.','Шведский стол 08:30–11:30. Заранее 1 950 ₽, на месте 2 490 ₽. До 12 лет бесплатно при покупке взрослого завтрака. В номер не доставляется.','Проверьте срок до заезда и условия тарифа перед расчётом возврата.','Движение автомобилей ограничено в водоохранной зоне.','Для большинства домов заезд с 15:00, для тентхауса у реки с 19:00. Ранний заезд требует согласования.','До 6 лет без отдельного места бесплатно.','Для ребёнка до 14 лет проверьте документы сопровождающего.','Ежедневно с 10:00 до 17:30 с учётом тихого часа.','Служба заботы доступна круглосуточно.','Обратитесь к администратору отеля.','Проживание с собакой требует согласования до бронирования.','Поездки организует экскурсионный центр отеля.','Соблюдайте правила проживания. Полный текст уточните на ресепшене.','Уточните систему отопления для выбранной категории.','Пожелание по номеру не гарантирует его выдачу.','Полные условия уточните у администратора.','Указан летний сезон 2026. Новый график нужно подтвердить.','В зоне хорошего приёма указаны Билайн, Tele2 и Тинькофф.','Лес на берегу Катуни. Возможны перебои электроснабжения.','У верхней стойки регистрации есть бесплатная охраняемая парковка.','Для заселения подготовьте оригинал паспорта.','По согласованию с отелем, собака до 15 кг, возраст от 8 месяцев.','Осенние предложения требуют проверки срока действия.','Стоимость зависит от категории и состава гостей. Нужен актуальный тариф.','Алтайская и сибирская кухня. Меню 12:00–23:00, обслуживание номеров 11:30–22:30.','Бассейн и сауна для проживающих бесплатно, запись не нужна.','Wi-Fi есть в номерах, исключения — тентхаусы и Типи.']
const jobs={'Меню':'Заказать еду','Номера':'Выбрать размещение','СПА':'Записаться на процедуру','Бани':'Забронировать баню','Экскурсии':'Выбрать экскурсию','Трансфер':'Добраться до места','FAQ':'Уточнить правила','Видео':'Посмотреть окрестности','Маршруты':'Спланировать поездку','Ресторан':'Узнать часы работы','Корпус':'Изучить территорию','Афиша':'Выбрать занятие'}
const titles={'Меню':'Меню ресторана','FAQ':'База знаний','Корпус':'Территория','Видео':'Видеогиды','СПА':'Спа'}
const scenes={'Меню':'В ресторане','СПА':'Свободный вечер','Трансфер':'Перед приездом','Экскурсии':'Свободный день','Бани':'После прогулки','Номера':'До бронирования'}
const art={'Меню':'breakfast','Номера':'room','Ресторан':'restaurant','СПА':'spa','Бани':'pool','Корпус':'hero'}
export function parse35(text,rows){
 const seen=new Set()
 return text.split(/\r?\n/).filter(v=>v.trim()).map(line=>{
 const m=line.trim().match(/^(.+?)[\s,;:=—–]+(стоп|вернуть|\d[ \u00a0\d]*)\s*₽?$/i)
 if(!m||/[-−]\s*\d[ \d]*\s*₽?$/u.test(line))return {line,error:'Укажите название и цену или «стоп»'}
 const key=norm(m[1]),found=rows.filter(x=>[norm(x.name),norm(x.ref)].includes(key))
 if(found.length!==1)return {line,error:found.length?'Несколько совпадений. Введите код позиции':'Нет точного совпадения'}
 const x=found[0],op=norm(m[2]),price=Number(op.replace(/\s/g,''))
 if(seen.has(x.ref))return {line,error:'Повтор позиции в прайсе'}
 seen.add(x.ref)
 if(!x.sell)return {line,error:'Информационная карточка'}
 if(!['стоп','вернуть'].includes(op)&&!(Number.isInteger(price)&&price>0&&price<1e7))return {line,error:'Проверьте сумму'}
 return {ref:x.ref,name:x.name,patch:op==='стоп'?{hidden:true}:op==='вернуть'?{hidden:false}:{price},before:x.price,hidden:!!x.hidden}
 })
}
export function result35(orders){
 const done=orders.filter(o=>o.status==='Выполнено')
 return {count:done.length,total:done.reduce((a,b)=>a+b.price,0),margin:done.reduce((a,b)=>a+b.price-b.cost,0)}
}
export function mount35(host,data,commit=(_snapshot)=>{},more=null){
 const root=host.shadowRoot||host.attachShadow({mode:'open'}),pics=data.pics,priv=data.privateData,key='8ty.hotel35.'+(priv?'private':'example')
 const base=data.items.map(x=>({...x,price:x.priceKop==null?null:x.priceKop/100,...data.overrides?.[x.ref],sell:['Меню','СПА','Бани','Трансфер','Экскурсии'].includes(x.group)}))
 if(priv)base.push({ref:'BUFFET',group:'Меню',category:'ЗАВТРАКИ',name:'Шведский стол',price:1950,sell:true,info:faq[3]},{ref:'EVENT',group:'Афиша',name:'Йога у Катуни',info:'Пример расписания · суббота, 10:00. Уточнить участие у администратора.'})
 const get=()=>{try{return JSON.parse(localStorage.getItem(key))}catch{return null}}
 let st=(data.embedded?structuredClone(data.profile):get())||{changes:{},orders:[],events:[],allow:false,clarified:false,views:{},auto:false}
 if(data.overrides)for(const [k,v] of Object.entries(data.overrides))st.changes[k]={...st.changes[k],...v}
 if(data.embedded)st.orders=data.orders
 st.misses??=[]
 let importId=0;let group='',query='',id='',tab='Отель',draft=[],msg='',slide=0,scenario='Обычный',page=24,copy='',volatile=false
 const $=s=>root.querySelector(s),rows=()=>base.map(x=>({...x,...st.changes[x.ref]})),find=r=>rows().find(x=>x.ref===r)
 if(data.query&&find(data.query)){id=data.query;tab='Каталоги'}
 const btn=(act,label,c='',v='')=>'<button class="'+c+'" data-a="'+act+'" data-v="'+esc(v)+'">'+esc(label)+'</button>'
 function save(label){
 if(label)st.events.unshift({time:new Date().toLocaleString('ru-RU'),label})
 if(!data.embedded)try{localStorage.setItem(key,JSON.stringify(st))}catch{volatile=true}
 commit(st)
 }
 function patch(x,p){st.changes[x.ref]={...st.changes[x.ref],...p}}
 function review(text){copy=text;draft=parse35(text,rows());tab='Агент';id='';msg=''}
 const num=x=>Number(x.ref.slice(3)),name=g=>titles[g]||g
 const photo=(k,alt='',cls='')=>pics[k]?'<img class="'+cls+'" src="'+esc(pics[k])+'" alt="'+esc(alt)+'">':''
 const groups=()=>[...new Set(rows().map(x=>x.group))]
 const prompt=()=>priv&&!st.clarified?'Уточните начало завтрака':'Проверить услуги по запросу'
 const time=x=>x.ref==='BUFFET'?'08:30–11:30':x.category==='ЗАВТРАКИ'?(st.clarified?'08:00–11:30':'Начало уточняется'):scenes[x.group]||jobs[x.group]
 const level=x=>!x.sell?1:!x.price?2:x.level||2
 const cost=x=>x.cost??Math.round(x.price*.55)
 function reason(x){
 if(x.hidden)return 'Позиция в стоп-листе. Предложение снято.'
 if(!x.sell)return ''
 if(data.embedded&&x.category==='ЗАВТРАКИ'&&['Включён','Уточнить'].includes(data.meal))return data.meal==='Включён'?'Завтрак входит в тариф гостя.':'Питание по тарифу не подтверждено.'
 if(data.byCar&&x.group==='Трансфер')return 'Гость едет на машине. Предложу парковку.'
 if(data.embedded&&!x.price)return 'Сначала уточню цену у отеля. Оплата недоступна.'
 if(scenario==='Включён завтрак'&&x.category==='ЗАВТРАКИ')return 'Завтрак уже включён в тариф. Повторную покупку убрал.'
 if(scenario==='Приезд на авто'&&x.group==='Трансфер')return 'Гость едет на машине. Вместо трансфера предложу бесплатную парковку.'
 if(scenario==='Нет мест')return 'Нет свободных мест. Запрошу другое время.'
 if(scenario==='В номер'&&x.category==='ЗАВТРАКИ')return 'Во время шведского стола доставка недоступна. Предложу ресторан.'
 return ''
 }
 function overview(){
 const a=rows(),r=result35(st.orders),cards=['Номера','Меню','СПА','Бани','Трансфер','Экскурсии','Маршруты','Видео','Афиша','FAQ','Корпус','Ресторан'].filter(g=>groups().includes(g))
 const images=['hero','room','restaurant','pool','spa','barnhouse','breakfast'].filter(k=>pics[k])
 return '<section class="hero">'+photo(images[slide],'Чепош Парк')+'<div><small>Республика Алтай · село Чепош</small><h1>Чепош Парк</h1><p>На берегу Катуни</p>'+btn('next',(slide+1)+' / '+images.length+'　→','glass')+'</div></section>'+
 '<section class="box flex"><div><small class="blue">✦　8ty Business Agent</small><h2>'+prompt()+'</h2><p>'+(priv&&!st.clarified?'В ресторане указано 08:00, в FAQ для шведского стола — 08:30. До уточнения я не обещаю гостям завтрак в 08:00.':'Проверил каталог. '+a.filter(x=>x.sell&&!x.price).length+' позиций без фиксированной цены. Для них доступно только согласование.')+'</p></div>'+btn('tab','Проверить','primary','Агент')+'</section>'+
 advice()+'<div class="flex"><h2>Каталоги</h2>'+btn('tab','Обновить прайс ↗','link','Агент')+'</div><div class="grid">'+cards.map(g=>{
 const l=a.filter(x=>x.group===g),n=l.filter(x=>x.hidden).length
 return '<button class="cat" data-a="group" data-v="'+g+'">'+(art[g]&&pics[art[g]]?photo(art[g],g):'<b class="glyph">'+({'Трансфер':'↗','Экскурсии':'△','FAQ':'?','Видео':'▷','Афиша':'◷','Маршруты':'⌖'}[g]||'◇')+'</b>')+'<span><strong>'+name(g)+'</strong><small>'+l.filter(x=>!['BUFFET','EVENT'].includes(x.ref)).length+(g==='Афиша'?' · демо':g==='Меню'&&priv?' блюдо + шведский стол':n?' · скрыто '+n:' · '+jobs[g])+'</small></span></button>'
 }).join('')+'</div><section class="box flex"><div><small>Маржа по выполненным заказам · демо</small><h2>'+rub(r.margin)+'</h2></div>'+btn('tab','К результатам →','','Результат')+'</section>'+
 '<section class="box"><h2>Сведения и источники</h2><p>'+(priv?'12 категорий · 124 фото по данным CMS · 11 уникальных обложек в демо. Стойка регистрации круглосуточно. Ресторан, банные дворы, бассейн, охраняемая парковка.':'Пример каталога для знакомства с разделом.')+'</p><a href="https://cheposhpark.ru/" target="_blank" rel="noopener">Сайт отеля ↗</a> '+(more?btn('more','Сведения об отеле','link'):'')+'</section>'
 }
 function list(){
 const a=rows().filter(x=>(!group||group===x.group)&&norm([x.name,x.category,x.ref,x.group].join(' ')).includes(norm(query)))
 return '<div class="flex"><h2>'+esc(name(group)||'Все позиции')+' · '+a.length+'</h2>'+btn('tab','Обновить через агента','link','Агент')+'</div><section class="box list">'+a.slice(0,page).map(x=>'<button class="line" data-a="detail" data-v="'+x.ref+'">'+photo(x.pic,x.name)+'<span><strong>'+esc(x.name)+'</strong><small>'+esc([x.category,x.portionRaw,x.capacity?'До '+x.capacity+' гостей':'',x.hidden?'Стоп-лист':x.sell?'L'+level(x):'',x.mediaCheck==='failed'?'Проверить фото':''].filter(Boolean).join(' · '))+'</small></span><b>'+(x.sell?rub(x.price):'↗')+'</b></button>').join('')+(!a.length?'<p>Совпадений нет. Измените запрос или выберите другой каталог.</p>':'')+(page<a.length?btn('moreRows','Ещё '+Math.min(24,a.length-page)):'')+'</section>'
 }
 function advice(){
 const ranked=rows().filter(x=>x.sell).map(x=>{
 const requests=st.orders.filter(o=>o.ref===x.ref),lost=st.misses.filter(o=>o.ref===x.ref)
 const done=requests.filter(o=>o.status==='Выполнено')
 let title='',weight=0
 if(lost.length){weight=4;title=lost.length+' отказов из-за отсутствия мест. Проверьте дополнительный слот или подключите партнёра в 8ty Connect.'}
 else if(x.price&&cost(x)>=x.price){weight=5;title='При текущих затратах продажа не приносит маржу. Проверьте цену до продвижения.'}
 else if(requests.some(o=>o.status==='Запрос отправлен'&&(x.hidden||o.price!==x.price))){weight=6;title='Открытый запрос расходится с витриной. Уточните условия у гостя до подтверждения.'}
 else if(done.length>=2&&level(x)===2){weight=2;title='Уже выполнено '+done.length+' заказов. Проверьте подключение расписания и переход на L3.'}
 else if(requests.some(o=>o.status==='Запрос отправлен')){weight=3;title='Сотруднику нужно подтвердить запрос'+(!x.price?' и уточнить цену':'')+'.'}
 return {x,title,weight}
 }).filter(r=>r.weight).sort((a,b)=>b.weight-a.weight)
 return ranked.length?'<section class="box"><small class="blue">✦　Приоритет агента</small>'+ranked.slice(0,3).map(({x,title})=>'<h3>'+esc(x.name)+'</h3><p>'+title+'</p>'+btn('detail','Разобрать →','link',x.ref)).join('')+'</section>':''
 }
 function agent(){
 const a=rows(),bad=a.filter(x=>x.mediaCheck==='failed'),unknown=a.filter(x=>x.sell&&!x.price),dirty=draft.some(x=>x.error)
 return advice()+(st.undo?btn('undo','Отменить публикацию · '+st.undo.length+' поз.','link'):'')+'<section class="box"><small class="blue">✦　Работа с агентом</small><h2>Что изменилось в отеле?</h2><p>Вставьте строки прайса или загрузите CSV / TXT. На каждой строке — название или код и цена, «стоп» или «вернуть». PDF, Excel и фото доступны в симуляции.</p><textarea aria-label="Обновление каталога" placeholder="Сила Чепоша 1490">'+esc(copy)+'</textarea><div class="actions">'+btn('review','Сравнить','primary')+btn('example','Пример обновления')+'<label>Файл<input type="file" accept=".txt,.csv,.tsv,.pdf,.xlsx,.jpg,.png"></label></div>'+
 (draft.length?'<h3>Проверка изменений</h3>'+draft.map(d=>'<p class="diff">'+esc(d.error?d.line+' · '+d.error:d.name+'　'+(d.patch.price?rub(d.before)+' → '+rub(d.patch.price):d.patch.hidden?'Снять с продажи':'Вернуть в каталог'))+'</p>').join('')+(dirty?'<p>Исправьте отмеченные строки. Ничего не опубликовано.</p>':btn('publish','Опубликовать в демо','primary'))+btn('clear','Отменить'):'')+'</section>'+
 '<section class="box"><h2>Что я проверил</h2>'+(priv?'<h3>Ресторан и шведский стол</h3><p>'+(st.clarified?'В демо подтверждено разное время для меню и шведского стола.':'Меню ресторана с 08:00, шведский стол с 08:30 по FAQ. Подтвердите, что речь о двух форматах.')+'</p>'+btn('clarify',st.clarified?'Отозвать подтверждение':'Подтвердить в демо')+'<h3>Сезонные предложения</h3><p>Летний клуб и осенние акции исключены из зимних рекомендаций до обновления дат.</p>':'')+'<h3>Без фиксированной цены · '+unknown.length+'</h3>'+unknown.map(x=>btn('detail',x.name,'link',x.ref)).join('')+'<h3>Проверка фото · '+bad.length+'</h3>'+bad.map(x=>btn('detail',x.name,'link',x.ref)).join('')+'</section>'+
 '<section class="box"><h2>Полномочия агента</h2><p>Цены требуют проверки. Стоп-лист можно применять автоматически по точному совпадению. L3 разрешается отдельно для каждой услуги в демо.</p>'+btn('auto',st.auto?'Автостоп включён':'Разрешить автостоп',st.auto?'on':'')+'</section>'
 }
 function preview(x){
 let block=reason(x),o=st.orders.find(o=>o.ref===x.ref&&!['Отменено','Выполнено'].includes(o.status))
 const alt=x.group==='Трансфер'?'Такси · 5 400 ₽ по модели, цена может измениться. Проверить подачу.':x.category==='ЗАВТРАКИ'?'Кафе поблизости · 1 200 ₽ по модели, 20 минут пешком.':x.group==='Экскурсии'?'Альтернатива — самостоятельный маршрут.':'Другие варианты можно уточнить у консьержа.'
 return '<section class="box guest"><small>План гостя · моделирование</small><select aria-label="Сценарий гостя" class="scene">'+['Обычный','Включён завтрак','Приезд на авто','В номер','Нет мест'].map(s=>'<option '+(scenario===s?'selected':'')+'>'+s+'</option>').join('')+'</select><h3>'+esc(time(x))+'</h3><h2>'+esc(x.name)+'</h2><p>'+(block||esc(x.note||x.info||jobs[x.group]))+'</p>'+
 (!block?'<h2>'+rub(x.price)+'</h2>'+(x.ref==='BUFFET'&&x.price<2490?'<p>Экономия '+rub(2490-x.price)+' при покупке заранее.</p>':'')+'<p>'+alt+'</p>':'')+
 (o?order(o):block?(scenario==='Нет мест'?btn('miss','Смоделировать отказ','',x.ref):''):btn('order',['','Открыть сайт ↗','Запросить у отеля','Подтвердить заказ'][level(x)],'primary',x.ref))+'</section>'
 }
 function order(o){
 return '<div class="diff"><strong>'+esc(o.name)+' · '+rub(o.price)+'</strong><p>№ '+o.id+' · '+o.status+' · L'+o.level+'</p>'+(['Выполнено','Отменено','Возврат'].includes(o.status)?'':data.embedded?btn('requests','В заявки →','link'):btn('advance',o.status==='Запрос отправлен'?'Подтвердить за отель':'Отметить выполнение','',o.id)+btn('cancel','Отменить','link',o.id))+'</div>'
 }
 function detail(x){
 const room=x.group==='Номера',i=num(x),info=x.note||x.info||faq[i-257]||(room?'До '+x.capacity+' гостей. '+([178,181].includes(i)?'Время заезда уточняется.':i===185?'Заезд с 19:00.':'Заезд с 15:00.')+([174,184,185].includes(i)?' Без Wi-Fi.':' Wi-Fi.')+' Ранний заезд по согласованию.':x.group==='Ресторан'?'Завтрак 08:00–11:30 · Основное меню 12:00–23:00 · В номер 11:30–22:30.':jobs[x.group])
 const r=result35(st.orders.filter(o=>o.ref===id))
 return '<div class="split"><div><section class="box">'+(photo(x.pic,x.name,'cover')||photo(art[x.group],x.group,'cover'))+'<small>'+esc(x.group)+'　·　'+esc(x.ref)+(x.pic?' · обложка CMS':art[x.group]?' · фото раздела':'')+'</small><h2>'+esc(x.name)+'</h2><p>'+esc(info)+'</p><p>'+esc([x.category,x.portionRaw,x.duration,x.candidateSolution?'8ty Connect · '+x.candidateSolution:''].filter(Boolean).join(' · '))+'</p>'+
 (x.mediaCheck==='failed'?'<p>Обложка не прошла проверку в снимке CMS.</p>':'')+
 (room&&x.pic?'<p>'+[10,9,7,8,10,8,8,8,12,7,18,18][i-174]+' фото в CMS</p>'+btn('zoom','Открыть фото'):'')+
 '<details><summary>Изменить описание</summary><textarea id="note">'+esc(info)+'</textarea>'+btn('note','Сохранить текст')+'</details>'+
 (x.sell?'<div class="pair"><label>Цена, ₽<input id="price" type="number" value="'+(x.price??'')+'"></label><label>Затраты, ₽ · модель<input id="cost" type="number" value="'+(x.cost??'')+'" placeholder="'+(x.price?cost(x):'—')+'"></label></div><div class="actions">'+btn('price','Сохранить')+btn('hide',x.hidden?'Вернуть в каталог':'В стоп-лист')+'</div><h3>Как оформить</h3><div class="actions">'+[1,2,3].map(l=>btn('level','L'+l+' '+['','Сайт','Сотрудник','Авто'][l],level(x)===l?'on':'',l)).join('')+'</div><p>'+['','Гость открывает сайт отеля. Продажа не засчитывается.','Сотрудник проверяет запрос до подтверждения.','Авто только при подключённом API, доступной сумме и разрешении отеля. Иначе передам сотруднику.'][level(x)]+'</p>'+(data.embedded?btn('rules','Проверить полномочия','link'):''):'')+'</section></div><div>'+
 (x.sell?preview(x)+'<section class="box"><small>Демо · '+r.count+' выполнено</small><h2>'+rub(r.margin)+' маржи</h2><p>Выручка '+rub(r.total)+' · затраты '+rub(r.total-r.margin)+'</p></section>':'<section class="box"><small>Ответ гостю · предпросмотр</small><h2>'+esc(jobs[x.group])+'</h2><p>'+esc(x.hidden?'Скрыто':([275,281].includes(i)?'Запрошу актуальные условия.':info))+'</p>'+btn('hide',x.hidden?'Вернуть в каталог':'Скрыть')+'</section>')+'</div></div>'
 }
 function results(){
 const r=result35(st.orders),cancel=st.orders.filter(x=>x.status==='Отменено')
 return advice()+'<section class="box"><small>Дополнительная маржа · демо</small><h1>'+rub(r.margin)+'</h1><p>'+rub(r.total)+' выполнено − '+rub(r.total-r.margin)+' прямых затрат. Если расходы не заданы, модель берёт 55% цены.</p><div class="meter"><i style="width:'+Math.max(0,100*r.margin/(r.total||1))+'%"></i></div><p>Запросы '+st.orders.length+'　·　Выполнено '+r.count+'　·　Отмены '+cancel.length+'</p><p>Сумма отменённых заказов '+rub(cancel.reduce((n,x)=>n+(x.price||0),0))+'. В выручку не входит.</p><p>Нет мест · '+st.misses.length+' отказов. Объём запросов с известной ценой '+rub(st.misses.reduce((n,x)=>n+(x.price||0),0))+'. Это оценка спроса.</p></section><section class="box"><h2>Заказы</h2>'+(st.orders.map(order).join('')||'<p>Откройте услугу и оформите её в плане гостя.</p>')+'</section><section class="box"><h2>Действия агента и команды</h2>'+st.events.map(e=>'<p><small>'+esc(e.time)+'</small>'+esc(e.label)+'</p>').join('')+'</section>'
 }
 let zoom=false
 function render(){
 root.innerHTML='<style>'+css+'</style><main>'+(data.embedded?'':'<div class="flex"><strong class="brand">8ty <em>Business Space</em></strong><small>'+(priv?'Чепош Парк · CMS 28.12.26 · демо':'Учебные данные · демо')+'</small></div>')+'<nav>'+['Отель','Каталоги','Агент','План гостя','Результат'].map(t=>btn('tab',t,tab===t?'on':'',t)).join('')+'</nav>'+
 (volatile?'<p>Изменения доступны до закрытия страницы.</p>':'')+(msg?'<div role="status">'+esc(msg)+'</div>':'')+
 (id?btn('back','← Назад','link')+detail(find(id)):tab==='Отель'?overview():tab==='Агент'?agent():tab==='Результат'?results():tab==='План гостя'?'<h2>Идеи для поездки</h2><p>Выберите ситуацию гостя в любой карточке. Учитываются доступность, тариф и способ поездки.</p><div class="grid plan">'+['Трансфер','Меню','СПА','Экскурсии','Бани'].map(g=>find(g==='Меню'?'BUFFET':g==='Трансфер'?'UI-233':'')||rows().find(x=>x.group===g&&x.price&&!x.hidden)).filter(Boolean).map(preview).join('')+'</div>':'<input id="query" type="search" placeholder="Поиск по названию, категории или коду" aria-label="Поиск" value="'+esc(query)+'"><div class="chips">'+['',...groups()].map(g=>btn('group',name(g)||'Все',g===group?'on':'',g)).join('')+'</div><div id="list">'+list()+'</div>')+(zoom?'<button class="zoom" data-a="zoom" aria-label="Закрыть фото">'+photo(find(id).pic,'Фото номера')+'</button>':'')+'</main>'
 }
 function publish(){
 if(!draft.length||draft.some(d=>d.error))return
 if(draft.some(d=>find(d.ref).price!==d.before||!!find(d.ref).hidden!==d.hidden)){msg='Данные изменились. Сравните заново.';draft=[];return}
 draft=draft.filter(d=>d.patch.price!=null?d.patch.price!==d.before:d.patch.hidden!==d.hidden)
 if(!draft.length){msg='Этот прайс уже действует. Новая версия не создана.';return}
 st.undo=draft.map(d=>({ref:d.ref,patch:d.patch,was:d.patch.price!=null?{price:d.before}:{hidden:d.hidden}}))
 draft.forEach(d=>patch(find(d.ref),d.patch));msg='Обновлено в демо · '+draft.length;save(msg+' · '+draft.map(d=>d.name+' '+(d.patch.price?rub(d.before)+' → '+rub(d.patch.price):d.patch.hidden?'стоп':'возврат')).join(', '));draft=[];copy=''
 }
 const oninput=e=>{importId++;if(e.target.id==='query'){query=e.target.value;page=24;$('#list').innerHTML=list()}else if(e.target.matches('textarea:not(#note)')){copy=e.target.value;if(draft.length){draft=[];let pos=e.target.selectionStart;render();$('textarea').focus();$('textarea').setSelectionRange(pos,pos)}}}
 const onchange=async e=>{
 if(e.target.matches('.scene')){scenario=e.target.value;render()}
if(e.target.files?.length){
 const f=e.target.files[0],ticket=++importId
 draft=[];copy=''
 if(/\.(pdf|xlsx|jpg|png)$/i.test(f.name))msg='Для этого формата доступен пример распознавания. Нажмите «Пример обновления». Содержимое файла не читалось.'
 else if(f.size>500000||!/[.](csv|txt|tsv)$/i.test(f.name))msg='Нужен CSV, TSV или TXT до 500 КБ'
 else{
   msg='Проверяю файл…';render()
   try{
     const content=await f.text()
     if(ticket!==importId||!host.isConnected)return
     if(!content.trim())msg='Файл пуст. Выберите прайс с позициями.'
     else if(content.split(/\r?\n/).filter(v=>v.trim()).length>500)msg='Разделите прайс на файлы до 500 строк.'
     else review(content)
   }catch{if(ticket!==importId)return;msg='Не удалось прочитать файл. Выберите его заново.'}
 }
 render()
}
 }
 const onclick=e=>{
 const b=e.target.closest('[data-a]');if(!b)return;importId++
 const {a,v}=b.dataset,x=find(id||v);msg=''
 if(a==='tab'){scenario='Обычный';tab=v;group=query=id='';page=24}
 if(a==='requests')return data.openRequests()
 if(a==='more')return more?.()
 if(a==='rules')return data.openRules()
 if(a==='undo'&&st.undo){
 const ok=st.undo.every(u=>Object.keys(u.patch).every(k=>(find(u.ref)[k]??false)===u.patch[k]))
 if(ok){for(const u of st.undo)patch(find(u.ref),u.was);msg='Предыдущая версия восстановлена';st.undo=null;save(msg)}
 else msg='После публикации эти строки изменились. Сравните с текущей версией.'
 }
 if(a==='next'){slide=(slide+1)%['hero','room','restaurant','pool','spa','barnhouse','breakfast'].filter(k=>pics[k]).length}
 if(a==='group'){group=v;tab='Каталоги';query='';page=24}
 if(a==='moreRows')page+=24
 if(a==='detail'){id=v;scenario='Обычный'}
 if(a==='back')id=''
 if(a==='zoom')zoom=!zoom
 if(a==='clarify'){st.clarified=!st.clarified;save('Время завтрака · '+(st.clarified?'подтверждено':'нужна проверка'))}
 if(a==='auto'){st.auto=!st.auto;save('Автостоп '+(st.auto?'разрешён':'отключён'))}
 if(a==='example')review(rows().filter(y=>y.sell&&y.price).slice(0,2).map((y,i)=>y.name+' '+(i?'стоп':y.price+50)).join('\n'))
 if(a==='review'){review($('textarea').value);if(st.auto&&draft.length&&draft.every(d=>d.patch?.hidden===true))publish()}
 if(a==='clear'){draft=[];copy=''}
 if(a==='publish')publish()
 if(a==='note'&&$('#note').value.trim()){patch(x,{note:$('#note').value.trim()});save('Обновлено описание · '+x.name);msg='Описание сохранено'}
 if(a==='price'){
 const p=+$('#price').value,c=$('#cost').value
 if(!Number.isInteger(p)||p<=0||p>=1e7||!Number.isSafeInteger(+c)||+c<0)msg='Проверьте цену и затраты в целых рублях'
 else{patch(x,{price:p,cost:c===''?null:+c});save(x.name+' · '+rub(x.price)+' → '+rub(p));msg='Стоимость обновлена в демо'}
 }
 if(a==='hide'){patch(x,{hidden:!x.hidden});save(x.name+(x.hidden?' · возвращено':' · снято с продажи'))}
 if(a==='level'){if(data.embedded&&+v===3&&!['Меню','Трансфер'].includes(x.group))msg='Нет API для этой услуги. Доступно согласование.';else if(!x.price)msg='Сначала подтвердите стоимость';else{patch(x,{level:+v});save(x.name+' · L'+v)}}
 if(a==='miss'){st.misses.push({ref:x.ref,price:x.price});msg='Отказ учтён в демо';save(x.name+' · нет мест')}
 if(a==='order'&&!reason(x)&&data.embedded){
 if(!x.price){msg='Сначала получите цену от отеля. Оформление без согласованной суммы недоступно.'}
 else try{const res=data.request(x,level(x));st.orders=res.jobs;msg=res.label}catch(err){msg=err.message}
 }else if(a==='order'&&!reason(x)){
 if(level(x)===1){window.open('https://cheposhpark.ru/','_blank','noopener');return}
 if(!st.orders.some(o=>o.ref===v&&!['Выполнено','Отменено','Возврат'].includes(o.status))){
 st.orders.unshift({id:st.orders.length+1,ref:v,name:x.name,price:x.price,cost:cost(x),level:level(x),status:level(x)===3?'Подтверждено':'Запрос отправлен'});save(x.name+' · '+st.orders[0].status);msg=st.orders[0].status+' · демо'}
 }
 if(['advance','cancel'].includes(a)){
 const o=st.orders.find(o=>o.id===+v),y=find(o.ref)
 if(a==='advance'&&o.status==='Запрос отправлен'&&(!o.price||y.hidden||y.price!==o.price))msg='Изменились условия или нет цены. Отмените запрос и согласуйте новый.'
 else if(!['Выполнено','Отменено','Возврат'].includes(o.status)){o.status=a==='cancel'?'Отменено':o.status==='Запрос отправлен'?'Подтверждено':'Выполнено';save(o.name+' · '+o.status);msg=o.status+' · демо'}
 }
 render()
 if(['tab','detail','back','group'].includes(a)||msg)host.scrollIntoView({block:'start'})
 }
 for(const [event,fn] of Object.entries({input:oninput,change:onchange,click:onclick}))root.addEventListener(event,fn)
 render()
 return ()=>{for(const [event,fn] of Object.entries({input:oninput,change:onchange,click:onclick}))root.removeEventListener(event,fn)}
}

const css=`*{box-sizing:border-box} :host{display:block;color:#181a26;font:16px/1.48 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;--b:#3037ec;--m:#606779}
main{max-width:1130px;margin:auto;padding:25px 20px 70px;overflow-wrap:anywhere}
button,label,input,select,textarea{font:inherit;color:inherit}button,label:has([type=file]){background:#f0f2f8;cursor:pointer;border:none;padding:11px 17px;border-radius:22px;font-size:15px;font-weight:550;transition:.18s}button:hover{filter:brightness(.96);color:var(--b)}button.on{color:var(--b);background:#e8eaff}.primary,.primary:hover{color:white;background:var(--b);white-space:nowrap}a,.link{background:none;color:var(--b);padding:10px 4px;text-decoration:none}.flex,.line,.actions,nav,.chips,.pair{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.flex{justify-content:space-between}.flex>div{flex:1 1 415px}.brand{font-size:26px;letter-spacing:-1px;color:#1000ff;font-weight:900}em{font-style:normal;font-size:16px;color:#383c50;letter-spacing:-.3px;font-weight:500;margin-left:6px}small{display:block;color:var(--m);font-size:14px;font-weight:400}.blue{color:var(--b);font-weight:600}nav,.chips{margin:18px 0;gap:6px}nav button{background:transparent}
.hero{height:310px;position:relative;color:white;border-radius:28px;overflow:hidden;background:#303746}.hero img,.hero>div{position:absolute;width:100%;height:100%;object-fit:cover}.hero>div{background:linear-gradient(0deg,#060917bc,transparent 90%);display:flex;flex-direction:column;justify-content:end;padding:34px}.hero p,.hero small{color:white;margin:0}.glass{position:absolute;right:24px;bottom:30px;background:#15151575;color:white;backdrop-filter:blur(14px)}
h1,h2,h3,p{margin:8px 0 14px}h1,h2{font-weight:550;line-height:1.13;letter-spacing:-.04em}h1{font-size:clamp(34px,4vw,54px)}h2{font-size:clamp(23px,2.4vw,30px)}p{color:#545c70;max-width:70ch}.box,.cat{border-radius:23px;background:white;border:1px solid #e8ebf3;padding:25px;margin:17px 0}.box p:last-child{margin-bottom:0}.grid,.split{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,295px),1fr));gap:13px}.split,.plan{grid-template-columns:1fr 1fr}.split>*,.grid>*{min-width:0}.cat,.line{text-align:left;display:flex;align-items:center;gap:16px;margin:0;padding:13px}.cat img,.glyph,.line img{width:80px;height:80px;object-fit:cover;border-radius:15px;flex-shrink:0}.glyph{display:grid;place-items:center;font-size:32px;background:#eef0ff;color:var(--b)}.cat strong,.line strong{font-size:18px;font-weight:600}.cat small{margin-top:4px}.line{background:none;width:100%;border-radius:0;border-bottom:1px solid #edf0f5;padding:16px 0}.line:hover{background:#f8f9ff}.line span{flex:1;min-width:110px}.line b{white-space:nowrap}.line img{width:112px}.cover{width:100%;height:245px;object-fit:cover;border-radius:16px;margin-bottom:12px}.guest{background:linear-gradient(140deg,#f1f3ff,white);margin-bottom:0}.plan .guest{margin-top:0}input,textarea,select{width:100%;display:block;padding:13px;border-radius:15px;border:1px solid #dfe3ef;background:white;margin:10px 0}textarea{min-height:110px;resize:vertical}[type=file]{display:none}.pair label{flex:1;font-size:14px}.diff,details{padding:14px 0;border-top:1px solid #e5e8ef}.meter{height:12px;border-radius:10px;background:#e7eafd;overflow:hidden}.meter i{height:100%;display:block;background:var(--b)}summary{cursor:pointer;color:var(--b)}[role=status]{background:#e6edff;border-radius:16px;padding:14px;margin:14px 0}.zoom{position:fixed;inset:0;background:#111d;z-index:9999;border-radius:0;width:100%}.zoom img{max-width:100%;max-height:90vh}
@media(max-width:730px){main{padding:15px 12px 50px}.hero{height:245px}.hero>div{padding:19px}.glass{bottom:15px;right:12px;padding:7px 10px}.box{padding:18px}.plan,.split{grid-template-columns:1fr}.line img{width:62px;height:60px}.line strong{font-size:16px}.line{gap:9px}nav button,.chips button{font-size:14px;padding:10px}.grid{gap:9px}nav{display:grid;grid-template-columns:repeat(5,auto);gap:0;justify-content:space-between}nav button{font-size:clamp(11px,3.2vw,14px);padding:10px 4px}.flex{gap:7px}}`
