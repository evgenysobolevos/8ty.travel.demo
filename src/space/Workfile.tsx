import {briefPlan} from './mission.mjs'
import {Plan} from './Studio'
import {greeting} from './today.mjs'
import {Team,Summary} from "./Pulse"
import React,{useState} from 'react'
import {Check,Copy,Download,ArrowRight,ChevronRight,Clock3,Receipt,FileText,CalendarDays,Inbox,PenLine} from 'lucide-react'
import {weekly} from './morning.mjs'
import {evidence} from './evidence.mjs'
import {updateCase,handover} from './cowork.mjs'
import {estimate,blocks,phases} from './growth.mjs'
const rub=(v:number)=>v.toLocaleString('ru-RU')+' ₽'
export function Workfile({ctx,select}:any){
 const {stats,shift,reports,s,g,queue,nav,save,current:c,ask,items}=ctx
 const r=weekly(stats,shift),q=reports?.quotes||[],p=evidence(q,s.quoteRecords)
 const [copied,mark]=useState(false),[fallback,manual]=useState(false)
 const kind=c?.kind
 if(!c)return <Summary ctx={ctx} select={select}/>
 const last=c.turns[0]
 const growth=kind==='growth'
 const rate=last.length>=6&&typeof last[4]==='number'?last[4]:g.rate
 const a=estimate(g,rate)
 const issues=blocks({...g,rate})
 const rows=kind==='payments'&&r?[['Брони',rub(r.week.totalRub)],['Оплаты',rub(r.week.paidRub)],['Разница',rub(r.gap)]]:
 kind==='sales'?q.map((x:any)=>[x.label,rub(x.amount)]):
 growth?[['Свободно ночей',a.free],['Скидка',rate+'%'],['Дополнительные ночи',a.nights],['Расход на показ',rub(a.spend)],['Изменение маржи',rub(a.net)]]:
 kind==='requests'?queue.map((x:any)=>[x.name,x.status==='unknown'?'Сверить статус':'Ждёт ответа']):
 kind==='guests'&&shift?[['Заезды сегодня',shift.arrivals],['Уже в 8ty',shift.arrivalsInBot],['На неделе',shift.next7.bookings]]:
 kind==='rules'?[['Режим','L'+s.mode],['Лимит',rub(s.limit)],['Исключения',Object.keys(s.rights||{}).length]]:[]
 const title:any={welcome:'Приветствие для стойки',payments:'Сверка заездов',sales:'Продажи из диалогов',growth:'Расчёт кампании',handover:'Передача смены',requests:'Очередь заявок',rules:'Полномочия',guests:'Приглашения',finance:'Финансовая сводка',catalog:'Услуги отеля'}
 const source:any={welcome:'Заезды · без рассылки',payments:'PMS · 27 декабря, 18:25 МСК',sales:'Аналитика бота · согласованные цены',growth:'Январь · симуляция',guests:'Отчёт по заездам',requests:'Очередь демо',catalog:'Каталог · '+items.length+' позиций',rules:'Настройки демо',handover:'Срез смены и локальные задачи'}
 const stamp=source[kind]||(kind==='finance'&&last[1].includes('PMS')?'PMS · 27 декабря':'Локальный сценарий')
 const heading=kind==='plan'?'План роста':title[kind]||'Рабочая запись'
 const welcome=kind==='welcome'
 const draft=welcome||kind==='handover'
 const base=kind==='plan'?briefPlan(g,c.plan):welcome?s.frontDesk?.text||greeting:kind==='handover'?handover(ctx):last[1]
 const text=c.notes?.[kind]??(draft?base:'')
 const doc=[heading,stamp,...(c.task?.history||[]).map((e:any)=>e.label+' · '+e.note),c.task?[c.task.owner,c.task.due,c.task.closed?'Закрыто':'В работе'].join(' · '):'',!draft?base:'',...rows.map(([k,v]:any)=>k+' — '+v),text].filter(Boolean).join('\n')
 const patch=(fields:any)=>save(updateCase(s,{...c,...fields}))
 return <div className="cwPaper">
  {c.opsReport&&<details open><summary>Из раздела «Операции»</summary><p>{c.opsReport}</p><button onClick={()=>nav(11,c.opsTab)}>Назад к задаче →</button></details>}
  {kind==="plan"?<Plan ctx={ctx}/>:<><small>{stamp}</small><h2>{heading}</h2>
  {c.task&&<Team key={c.id} ctx={ctx}/>}
  {rows.map(([k,v]:any,i:number)=><div className="cwPair" key={i}>{k}<b>{v}</b></div>)}
  {kind==='sales'&&<p>По ручной сверке · {p.closed} из {q.length}. {p.closed?rub(p.net/100)+' после возвратов.':'Поступление денег не подтверждено.'}</p>}
  {kind==='payments'&&<p>{s.review?.key===r.key?'По ручной сверке просрочено '+rub(s.review.risk):s.inReview?.key===r.key?'Сверка в работе.':'Сроки платежей неизвестны. Для вывода о долге нужна выписка и сверка отмен.'}</p>}
  {growth&&<><p>{issues.join(' · ')||'Препятствий в модели нет.'}</p>
   <div className="cwRates">{[0,10,15,20].map(v=><button key={v} aria-pressed={rate===v} onClick={()=>ask('А если скидка '+v+'%?')}>{v}%</button>)}</div>
   <small>Для сравнения спрос фиксирован. {rate===g.rate?'Текущая скидка в модели.':rate>g.cap?'Выше лимита. Условия не изменены.':'Вариант для сравнения.'}</small>
   {rate!==g.rate&&<button disabled={g.status!=='draft'||rate>g.cap} onClick={()=>save({...s,growth:{...g,rate,version:g.version+1}})}>Применить к черновику</button>}
  </>}
  </>}
  {kind==="plan"&&c.task&&<Team key={c.id} ctx={ctx}/>}
  {c.file&&<details className="proof11" open><summary>{c.file.name}</summary>{c.file.src?<img style={{width:'100%'}} src={c.file.src} alt={c.file.name}/>:<p style={{whiteSpace:'pre-wrap'}}>{c.file.text}</p>}<button onClick={()=>patch({file:null})}>Убрать вложение</button></details>}
  <label><PenLine size={15}/>{draft?'Текст для команды':'Мои заметки'}</label>
  <textarea maxLength={welcome?700:undefined} aria-label="Рабочий документ" rows={draft?10:3} placeholder="Добавьте решение или следующий шаг" value={text} onChange={e=>{mark(false);patch({notes:{...c.notes,[kind]:e.target.value}})}}/>
  {welcome&&<button disabled={!text.trim()||(s.frontDesk?.date===shift.observed&&s.frontDesk.text===text.trim())} onClick={()=>{
   const time=new Date().toISOString()
   save({...s,expiredGreeting:null,frontDesk:{reviewed:true,text:text.trim(),date:shift.observed,time},log:[{ref:'Стойка',time,text:'Приветствие сохранено для смены · без отправки'},...s.log]})
  }}>{s.frontDesk?.date===shift.observed&&s.frontDesk.text===text.trim()?'Сохранено для смены':'Сохранить для стойки'}</button>}
  <div className="cwTools"><button onClick={async()=>{try{await navigator.clipboard.writeText(doc);mark(true)}catch{mark(false);manual(true)}}}>{copied?<Check/>:<Copy/>}{copied?'Скопировано':'Копировать'}</button>
   <a download="8ty-work.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(doc)}><Download/>Скачать</a></div>
  {fallback&&<textarea readOnly value={doc} onFocus={e=>e.target.select()}/>}
  {!c.task&&<Team key={c.id} ctx={ctx}/>}
  <button className="cwFinish"  onClick={()=>patch({done:!c.done})}>{c.done?'Вернуть в работу':'Завершить обсуждение'} <Check size={16}/></button>
  <small>Завершение обсуждения не меняет статус заказа или кампании.</small>
 </div>
}
