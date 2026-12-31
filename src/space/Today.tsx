import React,{useEffect,useRef,useState} from 'react'
import {ArrowRight,ArrowUpRight,CalendarDays,ChevronRight,Check,Clock3,Copy,Info,Inbox,Menu,MessagesSquare,Sparkles,Users,X,LogIn,LogOut,CalendarRange,ShieldCheck,BookOpen,History,LayoutGrid} from 'lucide-react'
import {snapshotTotals,brief,greeting,inviteCheck,sample} from './today.mjs'
import {estimate} from './growth.mjs'
import {Evidence,cash} from './Evidence'
import {evidence} from './evidence.mjs'
import Value from './Value'
import './today.css'
import {weekly,managerTasks} from './morning.mjs'
import {Week,Review,Trend} from './Morning'
import './morning.css'

const n=(x:number)=>x.toLocaleString('ru-RU')
const rub=(v:number)=>n(v)+' ₽'
const date=(s:string)=>new Date(s.slice(0,10)+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'}).replace('.','')
const icons:any={balance:ShieldCheck,week:CalendarDays,growth:CalendarRange,request:Inbox,menu:BookOpen,pms:ShieldCheck,welcome:MessagesSquare,channel:Clock3,unknown:Clock3,fulfil:Check}

function Drawer({title,close,children}:any){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current!;el.showModal();return()=>el.close()},[])
 return <dialog className="dayDetail" aria-label={title} ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}>
  <section><div className="dayFlex"><h2>{title}</h2><button aria-label="Закрыть" onClick={close}><X size={19}/></button></div>{children}</section>
 </dialog>
}
function Score({stats,open,nav}:any){
 const [axis,set]=useState('arrival'),[idx,pick]=useState(7)
 const rows=stats[axis].filter((r:any)=>r.fromDate&&r.week<='2026-W52').slice(-8)
 const row=rows[idx],max=Math.max(...rows.flatMap((r:any)=>[r.totalRub,r.paidRub]))
 const short=axis==='created'&&idx<5
 return <section className="dayCard dayScore">
  <div className="dayFlex"><h2>Бронирования</h2><button onClick={()=>nav(14)} aria-label="Открыть продажи"><ArrowUpRight size={19}/></button></div>
  <div className="daySwitch">{[['arrival','По заезду'],['created','По созданию']].map(([id,l])=><button key={id} aria-pressed={axis===id} onClick={()=>set(id)}>{l}</button>)}</div>
  <div className="dayAmount" aria-live="polite"><strong>{rub(row.totalRub)}</strong><small>{row.bookings} броней</small></div>
  <div className="dayPeriod">Неделя с {date(row.fromDate)} · {short?'неполные данные':idx===7?'до 27 дек., 18:25':'2026'}</div>
  <div className="dayPlot">{rows.map((r:any,i:number)=><button key={r.week} onClick={()=>pick(i)} aria-pressed={i===idx} aria-label={'Неделя с '+date(r.fromDate)+', '+rub(r.totalRub)} title={date(r.fromDate)+' · '+rub(r.totalRub)} className={axis==='created'&&i<5?'partial':''}>
    <span><i style={{height:r.totalRub/max*100+'%'}}/><i style={{height:r.paidRub/max*100+'%'}}/></span>
    <small>{date(r.fromDate).split(" ")[0]} <em className="dayMonth">{date(r.fromDate).split(" ")[1]}</em></small>
   </button>)}</div>
  <div className="dayKey"><span>Брони</span><span>Оплачено {rub(row.paidRub)}</span><button aria-label="Качество данных" onClick={()=>open('sources')}><Info size={16}/></button></div>
  <div className="dayNote">{axis==='created'?'Штриховка — пропуски в данных за 2 ноября – 6 декабря. ':'Срез по датам заезда. '}Отмены не учтены.</div>
 </section>
}

export default function Today({stats,reports,shift,hotel,g,nav,queue,items,write,s,save,open,toggleMenu,discuss}:any){
 const saved=s.frontDesk
 const offer=items.find((x:any)=>x.ref===saved?.ref)
 const stale=!saved&&!!s.expiredGreeting
 const readyText=stale?greeting:saved?.text||greeting
 const [source,bind]=useState<any>(stale?null:offer)
 const [panel,set]=useState(''),[text,edit]=useState(readyText)
 const [copied,mark]=useState(''),[tested,test]=useState(false)
 const reception=s.homeFocus==='shift'
 const pending=open.filter((j:any)=>j.status==='confirmed')
 const prepared=!!saved&&!stale
 const base=brief({queue,shift,g,draft:s.menuDraft,prepared,reception,unconfirmed:pending})
 const report=weekly(stats,shift)
 const manager=!!report&&!reception
 const review=report&&s.review?.key===report.key?s.review:null
 const progress=report&&s.inReview?.key===report.key?s.inReview:null
 const plan=report&&s.weekGoal?.day===report.week.fromDate?s.weekGoal.value:0
 const tasks=managerTasks(base,report,review||progress,reception)
 const lead=tasks[0]
 const record=(fields:any,message:string)=>{
   save({...s,...fields,log:[{ref:'Сверка',text:message,time:new Date().toISOString()},...s.log]})
   set('')
 }
 const model=estimate(g)
 const totals=stats&&snapshotTotals(stats.arrival)
 const broken=items.filter((x:any)=>x.mediaCheck==='failed').length
 const entries=[...g.events.map((e:any)=>({...e,target:12})),...s.log.map((e:any)=>({...e,target:e.ref==='Стойка'?0:9}))].sort((a,b)=>+new Date(b.time)-+new Date(a.time))
 const title:any={proof:'Продажи из диалогов',handover:'Передача смены',mix:'Заезды с 28 декабря по 3 января',balance:'Сверка оплат',trend:'Динамика и план',welcome:'Приветствие для стойки',week:'Заезды на семь дней',sources:'Откуда данные',growth:'Свободные ночи',shift:'Сводка смены',agent:'Обращения к агенту',actions:'План смены'}
 const action=(task:any)=>task.page===null?set(task.key):task.key==='growth'&&g.status==='draft'?set('growth'):nav(task.page)
 const close=()=>{set('');mark('');test(false);edit(readyText);bind(stale?null:offer)}
 const prepare=(meal:any)=>{
  bind(meal)
  edit('Добро пожаловать в Чепош Парк! Давайте проверим, входит ли завтрак в ваш тариф. Если нет, могу предложить «'+meal.name+'» за '+rub(meal.price)+'. Показать меню и план поездки в 8ty?')
  set('welcome')
 }
 const saveGreeting=()=>{
  const value=text.trim()
  if(!value)return
  const time=new Date().toISOString()
  save({...s,expiredGreeting:null,frontDesk:{reviewed:true,text:value,date:shift?.observed,time,ref:source?.ref,price:source?.price},log:[{ref:'Стойка',time,text:'Приветствие сохранено для смены · без отправки'},...s.log]})
  set('');mark('')
 }
 async function copy(){
   try{await navigator.clipboard.writeText(text.trim());mark('Скопировано')}
   catch{document.querySelector<HTMLTextAreaElement>('.dayDetail textarea')?.select();mark('Текст выделен. Выберите «Копировать».')}
 }
 const data=shift||{inhouse:26,arrivals:8,departures:4}
 const metrics=[[Users,'В отеле',data.inhouse],[LogIn,'Заезды',data.arrivals],[LogOut,'Выезды',data.departures]]
 const shortcuts=[
   [Inbox,'Заявки',queue.length?queue.length+' ждут ответа':'Нет ожидающих в демо',2],
   [MessagesSquare,'Приглашения',shift?shift.next7.bookings+' броней · на паузе':'Рассылка на паузе',3],
   [BookOpen,'Каталог',n(items.length)+' записей'+(broken?' · проверить фото '+broken:''),4],
   [ShieldCheck,'Полномочия',write?'Есть право записи':'Проверить PMS',8]
 ]
 const counts=stats?.allTime
 const faq=reports?.topics?.find((r:any)=>r[0]==='FAQ')?.[2]

 const quotes=reports?.quotes||[]
 const records=s.quoteRecords||{}
 const proof=evidence(quotes,records)
 const openProof=()=>set('proof')
 const changeProof=(id:string,row:any,label:string)=>{
  const updated={...records}
  if(row)updated[id]=row
  else delete updated[id]
  const note=!row?'Возвращено на проверку':row.state==='excluded'?'Исключено из сверки':'Сверено вручную · '+cash(row.paid-row.back)
  save({...s,quoteRecords:updated,log:[{ref:'Сверка',text:label+' · '+note,time:new Date().toISOString()},...s.log]})
 }
 const handover=[
   'Чепош Парк · '+(shift?.observed||'учебная смена'),
   'В отеле '+data.inhouse+' · заезды '+data.arrivals+' · выезды '+data.departures,
   'В первую очередь — '+(lead?.title||'нет срочных задач'),
   manager&&(review?'По ручной сверке просрочено '+rub(review.risk):'Разница по PMS за неделю '+rub(report.gap)+'. Сроки оплаты требуют проверки.'),
   manager&&quotes.length>0&&('Диалоги · осталось проверить '+proof.open+' на '+cash(proof.pending)+(proof.closed?'. По ручной сверке оплачено за вычетом возвратов '+cash(proof.net):'')),
   prepared?'Приветствие для стойки готово.':'Приветствие требует проверки.', 'Рассылка приглашений на паузе.',
   'Демо · в очереди '+queue.length+', ждут исполнения '+pending.length+'.'
 ].filter(Boolean).join('\n')
 const result=s.jobs.filter((j:any)=>j.status==='done'&&j.level===3).length
 return <div className="day">
   <div className="dayBanner">
    <img alt="" src={hotel}/>
    <div className="dayIdentity">
     <button className="dayStamp" onClick={()=>set('sources')}><CalendarDays size={16}/>{shift?'Пн, 28 декабря 2026':'Учебная смена'}<Info size={14}/></button>
     <h1>Чепош Парк</h1>
     <span>{shift?'Снимок смены · МСК':'Демонстрационные данные'}　·　Без отправки</span>
    </div>
    <div className="dayShift">{metrics.map(([Icon,l,v]:any)=><button key={l} onClick={()=>nav(3)}><span><Icon size={16}/>{l}</span><b>{v}</b></button>)}</div>
   </div>
   <div className="dayFlex dayMode"><h2>Сегодня</h2><div className="daySwitch" aria-label="Фокус главной страницы">{[['owner','Управление'],['shift','Ресепшен']].map(([v,l])=><button key={v} aria-pressed={reception===(v==='shift')} onClick={()=>save({...s,homeFocus:v})}>{l}</button>)}</div></div>
   <section className={'dayCard dayLead mBrief'+(manager?' withWeek':'')}>
   <div className="mBriefBody">
    <div className="dayFlex"><span className="dayAgent"><i/>Сводка 8ty</span><button className="dayDiscuss" onClick={()=>lead?discuss(lead):nav(1)}>Обсудить <ArrowUpRight size={16}/></button></div>
    {lead?<div className="dayFocus">
     <h2>{lead.title}</h2>
     <p>{lead.detail}</p>
     <button className="bsPrimary" onClick={()=>action(lead)}>{lead.label}<ArrowRight size={17}/></button>
    </div>:<div className="dayFocus"><h2>Нет срочных задач</h2><button onClick={()=>nav(3)}>Открыть гостей</button></div>}
    {manager&&<button className="mChange" onClick={()=>set('trend')}>
      <span className={report.change<0?"down":""}>{report.pct!=null?(report.pct>0?'+':'')+report.pct.toLocaleString('ru-RU',{maximumFractionDigits:1})+'%':'—'}</span>
      <span>Сумма броней · 21–27 и 14–20 дек.<small>{plan?'План недели · '+Math.round(100*report.week.totalRub/plan)+'% · '+rub(plan):'Задать план на эту неделю'}</small></span><ChevronRight size={16}/>
    </button>}
   </div>
   {manager&&<Week {...{report,review,progress,open:set}}/>}
   <div className="mTrace"><Check size={16}/><span>{manager?'PMS · 27 декабря, 18:25 МСК':'Сводка смены · без отправки'}{prepared?' · Приветствие готово':''}{manager&&review?' · Ручная сверка сохранена':''}</span>{manager&&quotes.length>0&&<button className="evQuick" onClick={openProof}>{proof.open?'Проверить продажи · '+cash(proof.pending):proof.closed?'По сверке · '+cash(proof.net):'Все позиции исключены'}<ChevronRight size={15}/></button>}<button onClick={()=>set('sources')}>Источники <Info size={14}/></button></div>
   </section>
   <div className="dayMain">
   <section className="dayCard mQueue">
    <div className="dayFlex"><h2>Задачи смены</h2><button onClick={()=>set('handover')}>Передать смену <ChevronRight size={15}/></button></div>
    {manager&&(review||progress)&&<button className="mResume" onClick={()=>set('balance')}>{review?'По ручной сверке просрочено '+rub(review.risk):'Продолжить сверку · '+progress.checks.filter(Boolean).length+' из 3'}<ChevronRight size={16}/></button>}
    <div className="dayNext">{tasks.slice(1).map((task:any)=>{
      const Icon=icons[task.key]||Inbox
      return <button key={task.key} onClick={()=>action(task)}><i><Icon size={20}/></i><span><b>{task.title}</b><small>{task.hint} · {task.due}</small></span><ChevronRight size={17}/></button>
    })}</div>
    {tasks.length<2&&<p>Других задач пока нет.</p>}
    <div className="mShiftFoot"><span>{queue.length?'Ожидают ответа · '+queue.length:'Нет заявок в очереди'} · демо</span><button onClick={()=>nav(9)}>Журнал <ChevronRight size={14}/></button></div>
   </section>
   {!reception&&stats?<Value {...{stats,shift,items,s,nav,Drawer,faq,prepare,proof,openProof,quotes}}/>:<section className="dayCard">
    <h2>{reception?'Работа на стойке':'Работа отеля'}</h2>
    <p>{reception?'Передайте следующей смене актуальный текст и проверьте заявки.':'Подключите PMS, чтобы проверить работу с бронями.'}</p>
    {shift&&<button className="daySub" onClick={()=>set('welcome')}>{prepared?'Открыть приветствие':'Подготовить текст для стойки'} <ArrowRight size={16}/></button>}
    {shortcuts.slice(0,2).map(([Icon,l,h,to]:any)=><button className="dayJump" key={l} onClick={()=>nav(to)}><Icon/><span>{l}<small>{h}</small></span><ChevronRight/></button>)}
    <button className="dayJump" onClick={()=>nav(11)}><CalendarRange/><span>Шахматка<small>Открыть учебную неделю</small></span><ChevronRight/></button>
   </section>}
   </div>
   {stale&&<div className="dayPrepared dayPaused" role="status"><span>Условия изменились. Проверьте приветствие перед началом смены.</span><button onClick={()=>set('welcome')}>Проверить текст</button></div>}
   {prepared&&<div className="dayPrepared"><Check size={18}/><span>Приветствие готово · сохранено на этом устройстве</span><button onClick={()=>set('welcome')}>Открыть</button></div>}
   <div className={!reception&&stats?'dayMain valSecond':''}>
   {!reception&&stats&&<Score stats={stats} open={set} nav={nav}/>}
   <section className="dayCard dayDone">
    <div className="dayFlex"><h2>Работа агента</h2><button onClick={()=>nav(9)}>Журнал <ChevronRight size={16}/></button></div>
    {counts&&<div className="dayRecord"><div><strong>{counts.bot} из {counts.requests}</strong><p>обращений с меткой «бот» за всё время</p></div><div><div className="dayProgress"><i style={{width:100*counts.bot/counts.requests+'%'}}/></div><small>С меткой «сотрудник» · {counts.staff}</small></div><button onClick={()=>set('agent')}>Разобрать <ArrowUpRight size={15}/></button></div>}
    <div className="dayEvents"><small>В этой демонстрации · автономно исполнено {result}</small>
    {entries.filter(e=>!reception||e.ref!=='Сверка').slice(0,3).map((e,i)=><button key={i} onClick={()=>e.target?nav(e.target):set('welcome')}><History size={16}/><span>{e.text}</span><small>{new Date(e.time).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</small></button>)}
    {!entries.length&&<p>Пока нет выполненных действий. Первая запись появится после работы с поручением.</p>}
    </div>
   </section>
   </div>
   {!reception&&totals&&<section className="dayCard"><div className="dayFlex"><h2>Итоги по PMS</h2><button onClick={()=>set('sources')}>27 дек. · 18:25 <Info size={16}/></button></div>
    <div className="dayFigures">{[['Сумма броней',totals.total,14],['Оплачено',totals.paid,6],['Средний чек',Math.round(totals.total/totals.count),14]].map(([l,v,to]:any)=><button key={l} onClick={()=>nav(to)}><small>{l}</small><b>{rub(v)}</b></button>)}</div>
    <small>Весь срез · {n(totals.count)} подтверждённых броней · до сверки отмен</small></section>}
   <div className="dayShortcuts">{shortcuts.map(([Icon,l,h,to]:any)=><button className="dayJump" key={l} onClick={()=>nav(to)}><Icon size={18}/><span>{l}<small>{h}</small></span><ChevronRight size={16}/></button>)}</div>
   <div className="dayBottom"><button onClick={()=>nav(11)}>Открыть шахматку</button><button onClick={()=>nav(14)}>Продажи и тарифы</button><button onClick={()=>nav(1)}>Рабочий стол агента</button><button onClick={()=>set('sources')}>Источники</button></div>
   <div className="dayMobile">{[[LayoutGrid,'Сегодня',0],[Sparkles,'Агент',1],[CalendarRange,'Операции',11],[Menu,'Ещё',-1]].map(([Icon,l,to]:any)=><button key={l} onClick={()=>to<0?toggleMenu():to?nav(to):window.scrollTo(0,0)}><Icon size={20}/>{l}</button>)}</div>
   {panel&&<Drawer title={title[panel]} close={close}>
    {panel==='proof'&&manager&&<Evidence {...{quotes,records,stats}} save={changeProof}/>}
    {panel==='handover'&&<><div className="evHandover">{handover}</div><button className="bsPrimary" onClick={async()=>{try{await navigator.clipboard.writeText(handover);mark('Скопировано')}catch{mark('Выделите и скопируйте текст выше')}}}>Копировать сводку</button><p role="status">{copied||'Сводка остаётся на устройстве. Сообщения не отправляются.'}</p></>}
    {panel==='mix'&&manager&&<>
      <p>По PMS на 27 декабря, 18:25 МСК. Брони сгруппированы по дате первого заезда.</p>
      <div className="moneyRows"><div>Подтверждено всего<b>{report.week.bookings}</b></div><div>Статус PAID<b>{report.week.PAID}</b></div><div>Статус CONFIRMED<b>{report.week.CONFIRMED}</b></div></div>
      <p>Статус брони не показывает сумму просрочки. Для сверки нужны договорные сроки и выписка.</p>
      <p>В отчёте приглашений за семь дней — {shift.next7.bookings} броней. Это отдельная выборка за 28 декабря. Без списка идентификаторов причину расхождения установить нельзя.</p>
      <button className="bsPrimary" onClick={()=>set('balance')}>Сверить оплаты</button>
    </>}
    {panel==='balance'&&manager&&<Review {...{report,review,progress}} update={(checks:boolean[],amount:string)=>record({inReview:{key:report.key,checks,amount}},'Сверка оплат в работе · локально')} finish={(risk:number)=>record({inReview:null,review:{key:report.key,risk}},'Ручная сверка · просрочено '+rub(risk))}/>}
    {panel==='trend'&&manager&&<Trend {...{report,plan}} store={(value:number)=>{save({...s,weekGoal:{day:report.week.fromDate,value}});close()}}/>}
    {panel==='growth'&&<>
     <p>Учебная шахматка · январь. Свободно {model.free} из {model.fund} ночей. Из них {model.organic} ожидаются без акции.</p>
     <div className="valBig">Изменение маржи · модель<b>{rub(model.net)}</b></div>
     <div className="moneyRows"><div>Дополнительные ночи<b>{model.nights} × {rub(model.price)}</b></div><div>Обслуживание<b>−{rub(4500*model.nights)}</b></div><div>Скидка на базовый спрос<b>−{rub(model.loss)}</b></div><div>Кампания<b>−{rub(model.spend)}</b></div>{model.resources>0&&<div>Доп. ресурсы<b>−{rub(model.resources)}</b></div>}</div>
     <p>{!g.rate?'Скидка отключена.':model.net<=0?'При этих условиях акцию запускать не стоит.':'Для положительной маржи нужно продать дополнительных ночей — минимум '+model.threshold+'.'} {model.gap>0?'До запуска нужно найти ещё '+model.gap+' мин на уборку.':'Проверьте доступность и лимит перед запуском.'}</p>
     <button className="bsPrimary" onClick={()=>nav(11)}>К расчёту загрузки</button>
    </>}
    {panel==='welcome'&&<>
     <p>Для устного приветствия на стойке. Рассылка отключена. Текст останется на этом устройстве.</p>
     {stale&&<details><summary>Предыдущая версия · снята с использования</summary><p>{s.expiredGreeting.text}</p></details>}
     <textarea aria-label="Текст приветствия" maxLength={700} value={text} onChange={e=>{edit(e.target.value);mark('')}}/>
     <div className="dayFlex"><button onClick={()=>{edit(greeting);bind(null);mark('')}}>Вернуть пример</button><small>{text.length} / 700</small></div>
     <div className="bsRow"><button className="bsPrimary" disabled={!text.trim()} onClick={saveGreeting}>Сохранить для смены</button><button disabled={!text.trim()} onClick={copy}><Copy size={16}/>Копировать</button></div>
     <small role="status">{copied}</small>
    </>}
    {panel==='week'&&shift&&<>
     <p>По отчёту отеля на 28 декабря. Брони считаются отдельно от числа гостей.</p>
     <div className="opRows"><div>Брони на неделю<b>{shift.next7.bookings}</b></div><div>Уже в 8ty<b>{shift.next7.inBot}</b></div><div>До проверки<b>{shift.next7.candidatesBeforeChecks}</b></div></div>
     <p>Для проверки нет списка броней. На примере шести учебных записей можно увидеть, кого агент исключит. Приглашения не отправятся.</p>
     {!tested?<button className="bsPrimary" onClick={()=>test(true)}>Проверить учебную группу</button>:<div className="opRows">{inviteCheck(sample).map(r=><div key={r.ref}>Демо · {r.ref}<b>{r.reason}</b></div>)}</div>}
     <div className="bsRow"><button onClick={()=>nav(3)}>Открыть приглашения <ArrowRight size={16}/></button></div>
    </>}
    {panel==='agent'&&counts&&<><p>В отчёте за всё время {counts.bot} обращений с меткой «бот». Это классификация, она не подтверждает, что агент закрыл каждое обращение самостоятельно.</p><div className="opRows"><div>Активации<b>{counts.activated} из {n(counts.base)}</b></div><div>Начали диалог<b>{counts.dialog}</b></div><div>С признаком покупки<b>{counts.buyersClassified}</b></div></div><p>Покупки требуют сверки с оплатой. Действия в демо в эти цифры не входят.</p><button onClick={()=>nav(3)}>По темам обращений</button></>}
    {panel==='sources'&&<>{stats?<><h3>Смена</h3><p>«Заселения и конверсия» · 28 декабря 2026 года, МСК. Время обновления в срезе не указано. Прямого подключения нет.</p><h3>Бронирования</h3><p>PMS · 27 декабря 2026 года, 18:25 МСК. В отчёте нет отмен. С 12 октября по 6 декабря часть событий не поступала. Оплаты в PMS требуют сверки с выпиской.</p></>:<p>Доступны учебные данные. Сводка PMS доступна в закрытой версии.</p>}<h3>Симуляция</h3><p>Январская шахматка, прогноз маржи, заказы и действия команды относятся только к демонстрации. Переключатель «Ресепшен» меняет состав главной страницы и не управляет правами доступа.</p></>}
   </Drawer>}
 </div>
}
