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
 const [assign,taskForm]=useState(false)
 const [owner,chooseOwner]=useState(c?.task?.owner||'Управляющий')
 const [due,chooseDue]=useState(c?.task?.due||'До конца смены')
 const [copied,mark]=useState(false),[fallback,manual]=useState(false)
 const kind=c?.kind
 if(!c)return <div className="cwOverview">
   <div className="cwLine"><b>Сегодня</b><button onClick={()=>nav(0)}>Сводка <ChevronRight size={14}/></button></div>
   {shift&&<><small>Срез отеля · 28 декабря</small><div className="cwCounts">{[['В отеле',shift.inhouse],['Заезды',shift.arrivals],['Выезды',shift.departures]].map(([l,v])=><span key={l}>{l}<b>{v}</b></span>)}</div></>}
   <h3>Требуют внимания</h3>
   {queue.length>0&&<button onClick={()=>select('Поручения')}><i><Inbox/></i><span>Заявки · {queue.length}<small>Ожидают решения · демо</small></span><ChevronRight/></button>}
   {s.menuDraft?.length>0&&<button onClick={()=>select('Сверить меню')}><i><FileText/></i><span>Правки меню · {s.menuDraft.length}<small>До публикации</small></span><ChevronRight/></button>}
   {q.length>0&&<button onClick={()=>ask('Проверь продажи из диалогов')}><i><Receipt/></i><span>{p.open?rub(p.pending/100):'Проверено'}<small>Цены в диалогах · {p.open} к сверке</small></span><ChevronRight/></button>}
   {r&&<button onClick={()=>ask('Сверь оплаты по заездам')}><i><CalendarDays/></i><span>{s.review?.key===r.key?'Сверка записана':rub(r.gap)}<small>{s.review?.key===r.key?'По данным управляющего':'Разница по PMS · заезды недели'}</small></span><ChevronRight/></button>}
   <button onClick={()=>ask('Как увеличить загрузку?')}><i><Clock3/></i><span>{phases[g.status]} · январь<small>Свободные ночи · {estimate(g).free} · модель</small></span><ChevronRight/></button>
   <div className="cwQuiet">Внешние действия отключены. Изменения хранятся в этом браузере.</div>
 </div>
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
 const title:any={payments:'Сверка заездов',sales:'Продажи из диалогов',growth:'Расчёт кампании',handover:'Передача смены',requests:'Очередь заявок',rules:'Полномочия',guests:'Приглашения',finance:'Финансовая сводка',catalog:'Услуги отеля'}
 const source:any={payments:'PMS · 27 декабря, 18:25 МСК',sales:'Аналитика бота · согласованные цены',growth:'Январь · симуляция',guests:'Отчёт по заездам',requests:'Очередь демо',catalog:'Каталог · '+items.length+' позиций',rules:'Настройки демо',handover:'Срез смены и локальные задачи'}
 const stamp=source[kind]||(kind==='finance'&&last[1].includes('PMS')?'PMS · 27 декабря':'Локальный сценарий')
 const heading=title[kind]||'Рабочая запись'
 const base=kind==='handover'?handover(ctx):last[1]
 const text=c.notes?.[kind]??(kind==='handover'?base:'')
 const doc=[heading,stamp,c.task?[c.task.owner,c.task.due,c.task.closed?'Закрыто':'В работе'].join(' · '):'',kind!=='handover'?base:'',...rows.map(([k,v]:any)=>k+' — '+v),text].filter(Boolean).join('\n')
 const patch=(fields:any)=>save(updateCase(s,{...c,...fields}))
 return <div className="cwPaper">
  <small>{stamp}</small><h2>{heading}</h2>
  {rows.map(([k,v]:any,i:number)=><div className="cwPair" key={i}>{k}<b>{v}</b></div>)}
  {kind==='sales'&&<p>По ручной сверке · {p.closed} из {q.length}. {p.closed?rub(p.net/100)+' после возвратов.':'Поступление денег не подтверждено.'}</p>}
  {kind==='payments'&&<p>{s.review?.key===r.key?'По ручной сверке просрочено '+rub(s.review.risk):s.inReview?.key===r.key?'Сверка в работе.':'Сроки платежей неизвестны. Для вывода о долге нужна выписка и сверка отмен.'}</p>}
  {growth&&<><p>{issues.join(' · ')||'Препятствий в модели нет.'}</p>
   <div className="cwRates">{[0,10,15,20].map(v=><button key={v} aria-pressed={rate===v} onClick={()=>ask('А если скидка '+v+'%?')}>{v}%</button>)}</div>
   <small>Для сравнения спрос фиксирован. {rate===g.rate?'Текущая скидка в модели.':rate>g.cap?'Выше лимита. Условия не изменены.':'Вариант для сравнения.'}</small>
   {rate!==g.rate&&<button disabled={g.status!=='draft'||rate>g.cap} onClick={()=>save({...s,growth:{...g,rate,version:g.version+1}})}>Применить к черновику</button>}
  </>}
  <label><PenLine size={15}/>{kind==='handover'?'Текст для команды':'Мои заметки'}</label>
  <textarea aria-label="Рабочий документ" rows={kind==='handover'?10:3} placeholder="Добавьте решение или следующий шаг" value={text} onChange={e=>{mark(false);patch({notes:{...c.notes,[kind]:e.target.value}})}}/>
  <div className="cwTools"><button onClick={async()=>{try{await navigator.clipboard.writeText(doc);mark(true)}catch{mark(false);manual(true)}}}>{copied?<Check/>:<Copy/>}{copied?'Скопировано':'Копировать'}</button>
   <a download="8ty-work.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(doc)}><Download/>Скачать</a></div>
  {fallback&&<textarea readOnly value={doc} onFocus={e=>e.target.select()}/>}
  <div className="cwTask">
  {c.task&&<small>{c.task.owner} · {c.task.closed?'Закрыто':c.task.due}</small>}
  {!assign?<button onClick={()=>taskForm(true)}><FileText size={16}/>{c.task?'Изменить поручение':'Создать поручение'}</button>:
   <div><label>Ответственный<select aria-label="Ответственный" value={owner} onChange={e=>chooseOwner(e.target.value)}>{['Управляющий','Ресепшен','Ресторан','Бухгалтерия','Служба размещения'].map(x=><option key={x}>{x}</option>)}</select></label>
   <label>Срок<select aria-label="Срок" value={due} onChange={e=>chooseDue(e.target.value)}>{['Сейчас','До заезда','До конца смены','К следующей смене'].map(x=><option key={x}>{x}</option>)}</select></label>
   <small>Локальная очередь. Уведомления сотрудникам не отправляются.</small>
   <div className="cwTools"><button onClick={()=>{patch({task:{owner,due,title:last[0],closed:false}});taskForm(false)}}>В очередь</button><button onClick={()=>taskForm(false)}>Отмена</button></div></div>}
  {c.task&&!assign&&<button onClick={()=>patch({task:{...c.task,closed:!c.task.closed}})}>{c.task.closed?'Возобновить поручение':'Закрыть поручение'}</button>}
  </div>
  <button className="cwFinish"  onClick={()=>patch({done:!c.done})}>{c.done?'Вернуть в работу':'Завершить обсуждение'} <Check size={16}/></button>
  <small>Завершение обсуждения не меняет статус заказа или кампании.</small>
 </div>
}
