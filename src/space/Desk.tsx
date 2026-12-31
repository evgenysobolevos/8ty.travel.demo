import {briefPlan} from './mission.mjs'
import {Rehearsal} from './Rehearsal'
import {Attach} from './Studio'
import {append} from './cowork.mjs'
import {TeamHub,Advisor} from './TeamHub'
import {Expand,Shrink} from 'lucide-react'
import {Priorities,Scan,Chart,Economics} from './Pulse'
import {stage,steps,late} from './shift.mjs'
import {estimate,blocks,phases} from "./growth.mjs"
import {CalendarRange,ChevronRight,Clock3,ArrowUpRight,ArrowRight,MessageSquare,Inbox} from "lucide-react"
import React,{useState,useEffect,useRef} from 'react'
import {ArrowUp,Paperclip,Sparkles,Check,ClipboardList,FileSpreadsheet} from 'lucide-react'
import {previewMenu} from './menu.mjs'

import {activeCase,threads} from './cowork.mjs'
import {Workfile} from './Workfile'
import {Plus,History,Receipt,FileText,CalendarDays,ChevronDown,X} from 'lucide-react'
import './cowork.css'
import {Evidence} from './Evidence'
import {Review} from './Morning'
import {weekly} from './morning.mjs'

export function Desk(props:any){
 const {items,chat,ask,nav,queue,work,g,save,s,stats,place,origin,jobs}=props
 const current=activeCase(s)
 const latest=useRef(s);latest.current=s
 const thread=current?.id
 const insert=(query:string,text:string)=>{
  const state=latest.current
  const changed=activeCase(state)?.id!==thread
  const next=append({...state,currentCase:thread??null},[query,'Анализ модели · без исполнения\n'+text,9,'Журнал действий'],current?.kind||'general',crypto.randomUUID(),Date.now())
  save(changed?{...next,currentCase:state.currentCase}:next)
  write(v=>v===query?'':v)
 }
 const all=threads(s)
 const tasks=all.filter((x:any)=>x.task&&!x.task.closed).sort((a:any,b:any)=>Number(b.task.due==='Сейчас')-Number(a.task.due==='Сейчас'))
 const recalculated=current?.kind==='plan'&&current.plan?briefPlan(g,current.plan):null
 const count=tasks.length+queue.length
 const [wide,expand]=useState(false)
 const [history,show]=useState(false)
 const [mobile,display]=useState(false)
 const editor=useRef<HTMLTextAreaElement>(null)
 const choose=(id:any)=>{expand(false);save({...s,currentCase:id});set('Спросить');show(false);display(!!id&&!!all.find((c:any)=>c.id===id)?.task&&!all.find((c:any)=>c.id===id)?.task.closed);write('')}

 const [panel,panelSet]=useState('')
 const select=(v:string)=>{
   if(v==='night'){set('Смена');show(false);display(false)}
   else if(v==='scan'||v==='cash')panelSet(v)
   else {set(v==='queue'?'Поручения':v==='menu'?'Сверить меню':v);display(false)}
 }
 const dialog=useRef<HTMLDialogElement>(null)
 useEffect(()=>{if(panel)dialog.current?.showModal()},[panel])
 const report=weekly(stats,props.shift)
 const action=(n:number,name:string)=>{
  if(name==='Вернуться в операции')nav(11,current.opsTab)
  else if(name==='Открыть план'&&current?.kind==='plan'){display(true);expand(true)}
  else if(name==='Сверить с чеками'&&props.reports?.quotes?.length)panelSet('sales')
  else if(name==='Открыть сверку'&&report)panelSet('payments')
  else if(name==='Открыть прайс')set('Сверить меню')
  else nav(n)
 }
 const audit=(fields:any,text:string)=>{
  save({...s,...fields,log:[{time:new Date().toISOString(),ref:'Сверка',text},...s.log]})
 }
 const [mode,set]=useState('Спросить')
 const [section,focus]=useState('План')
 const a=estimate(g), risks=blocks(g)
 const rub=(n:number)=>n.toLocaleString('ru-RU')+' ₽'
 const scope=(g.days.length===7?g.days[0]+'–'+g.days[6]:g.days.join(', '))+' января'
 const context=origin===6||origin===14?'Сколько оплачено по PMS?':origin===3?'Кто ждёт ответа?':origin===13?'Хватит ли смены?':origin===8?'Как включить авто?':'Как увеличить загрузку?'
 const next=risks.includes('Сверьте остатки')?8:a.gap&&g.status==='draft'?13:12
 const nextLabel=next===8?'Проверить доступ':next===13?'Проверить смену':'Открыть кампанию'
 const end=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(end.current)end.current.scrollTop=end.current.scrollHeight},[chat,mode,mobile])
 const [input,write]=useState('')
 const [warning,warn]=useState('')
 const menu=items.filter((a:any)=>a.group==='Меню'&&a.price)
 const draft=s.menuDraft
 const readId=useRef(0)
 useEffect(()=>()=>{readId.current++},[])
 function rejectMenu(message:string){
   save({...latest.current,menuDraft:null})
   warn(message)
 }
 function preview(text:string){
   readId.current++
  try{
   const rows=previewMenu(text,items)
   save({...latest.current,menuDraft:rows})
   warn(rows.length?'':'Цены совпадают. Изменений нет.')
  }catch(e){rejectMenu((e as Error).message)}
 }
 function publish(){
  if(!draft?.length||warning)return
  const overrides={...s.overrides}
  for(const row of draft){
   const match=items.find((a:any)=>a.ref===row.ref)
   if(!match||match.price!==row.old){warn('Каталог изменился. Сравните цены повторно.');return}
   overrides[row.ref]={price:row.price,hidden:!!match.hidden}
  }
  save({...s,overrides,menuDraft:null,log:[{time:new Date().toISOString(),ref:'Меню',text:'Обновление в демо · '+draft.map((r:any)=>r.name+' '+r.old+' → '+r.price+' ₽').join(', ')},...s.log]})
  warn('Меню обновлено в демо. Предыдущие заказы сохранены.')
 }
 const submit=()=>{
  if(!input.trim())return
  if(/ранн.*заезд|ночн.*смен/i.test(input)&&!/отправ|запусти|подтверди/i.test(input))select('night');else ask(input);write('');display(false)
 }
 const prompts=[
  [FileText,'Подготовь сводку для передачи смены','Заезды, заявки и вопросы для стойки'],
  [Receipt,'Сколько оплачено по PMS?','Брони и оплаты за период'],
  [CalendarDays,'Как увеличить загрузку?','Сравнение скидок и проверка ресурсов · модель']
 ]
 if(mode==='Смена')return <Rehearsal ctx={props} back={()=>choose(null)}/>
 return <div className={"vDesk cw studio11" +(wide&&current&&mode==="Спросить"?" wide11":"")}>
 {panel&&<dialog className="dayDetail" ref={dialog} onCancel={()=>panelSet('')} aria-label="Сверка"><section>
  <div className="dayFlex"><h2>{panel==='attach'?'Материалы для работы':panel==='scan'?'Фоновые проверки':panel==='cash'?'Вклад агента':panel==='sales'?'Продажи из диалогов':'Сверка оплат'}</h2><button aria-label="Закрыть" onClick={()=>panelSet('')}><X size={17}/></button></div>
  {panel==='attach'?<Attach onPick={(kind:string)=>{panelSet(kind==='cash'?'cash':'');if(kind==='menu')select('menu')}} ctx={{...props,current}}/>:panel==='scan'?<Scan ctx={props} close={()=>panelSet('')}/>:panel==='cash'?<>{!!props.reports?.quotes?.length&&<button className="bsPrimary" onClick={()=>panelSet('sales')}>Сверить цены с чеками · {props.reports.quotes.length}</button>}<Economics ctx={props}/></>:panel==='sales'?<Evidence quotes={props.reports.quotes} records={s.quoteRecords||{}} stats={stats} save={(id:string,row:any,label:string)=>{
    const rec={...s.quoteRecords}
    if(row)rec[id]=row
    else delete rec[id]
    audit({quoteRecords:rec},label+' · '+(!row?'Возвращено на сверку':row.state==='excluded'?'Исключено из сверки':'Сверено вручную'))
  }}/>:<Review report={report} review={s.review?.key===report.key?s.review:null} progress={s.inReview?.key===report.key?s.inReview:null}
    update={(checks:boolean[],amount:string)=>{audit({inReview:{key:report.key,checks,amount}},'Сверка в работе');panelSet('')}}
    finish={(risk:number)=>{audit({review:{key:report.key,risk},inReview:null},'Сверка · просрочено '+rub(risk));panelSet('')}}/>}
 </section></dialog>}
 <div className="cwBar">
 <div className="cwTabs">{['Спросить','Поручения'].map(m=><button key={m} aria-pressed={mode===m&&(m!=='Спросить'||!current)} onClick={()=>{if(m==='Спросить')choose(null);else{set(m);display(false);show(false)}}}>{m==='Спросить'?'Брифинг':'В работе'}{m==='Сверить меню'&&draft?.length?' · '+draft.length:m==='Поручения'&&count?' · '+count:''}</button>)}</div>
 <div className="cwActions"><button aria-expanded={history} onClick={()=>show(!history)}><History/>История</button><button onClick={()=>{choose(null);requestAnimationFrame(()=>editor.current?.focus())}}><Plus/>Новый диалог</button></div>
 </div>
 {history&&<div className="cwHistory"><div className="cwLine"><b>Мои диалоги</b><button aria-label="Закрыть историю" onClick={()=>show(false)}><X/></button></div>
 {!all.length&&<p>Здесь появятся ваши вопросы и рабочие документы.</p>}
 {all.map((c:any)=><button key={c.id} onClick={()=>choose(c.id)}><span>{c.title}<small>{c.done?'Завершено':'В работе'} · сообщений от агента {c.turns.length}</small></span><ChevronRight size={16}/></button>)}</div>}
 {mode==='Спросить'&&!!current&&<div className="cwMobile"><button aria-pressed={!mobile} onClick={()=>display(false)}>Диалог</button><button aria-pressed={mobile} onClick={()=>display(true)}>{current?'Результат':'Сегодня'}</button></div>}
 <div className={'deskGrid '+(mobile?'cwShow':'')+(mode==='Спросить'?(current?' cwTalk':' atHome11'):'')}><div className="deskMain">
   {mode==='Спросить'&&<div className={'cwChat '+(chat.length?'hasTurns':'')}>
   {!chat.length?<Priorities ctx={props} select={select} choose={choose}/>:
    <div className="cwLine cwHead"><span><i className="cwOrb"/>{current.title}</span><small>{current.done?'Завершено':'Демо'}</small></div>}
    {!!chat.length&&<div className="vMessages" ref={end} role="log">
     {[...chat].reverse().map(([q,r,n,name,rate,time]:any,i:number)=><div className="vTurn" key={i}><div>{q}</div><span><Sparkles size={16}/>8ty {time&&<small>{new Date(time).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</small>}</span>{i===chat.length-1&&recalculated&&name==='Открыть план'&&r.includes('Январь · модель')&&!r.endsWith(recalculated)?<><small className="update12">Пересчитал по текущим условиям</small><p aria-live="polite">{recalculated}</p><details className="past12"><summary>Исходный расчёт</summary><p>{r}</p></details></>:<p style={{whiteSpace:"pre-line"}}>{r}</p>}{i===chat.length-1&&<Chart key={current.id+current.kind} ctx={{...props,current}}/>}<button onClick={()=>action(n,name)}>{name}<ArrowRight size={15}/></button></div>)}
    </div>}
    {chat.length>0&&<button className="cwResult" onClick={()=>display(true)}>Открыть результат <ArrowRight size={15}/></button>}
    <form className="vWrite" onSubmit={e=>{e.preventDefault();submit()}}>
     <textarea ref={editor} rows={2} maxLength={2000} placeholder="Что поручить агенту?" value={input} aria-label="Вопрос агенту" onChange={e=>write(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();submit()}}}/>
     <div className="cwLine"><button type="button" onClick={()=>panelSet('attach')}><Paperclip size={17}/> Материалы</button>
     <button type="button" className="cwOrigin" onClick={()=>nav(origin)}>{place}<ArrowUpRight size={14}/></button><button className="bsPrimary" disabled={!input.trim()} aria-label="Задать вопрос"><ArrowUp size={19}/></button></div>
    </form>
    <Advisor ctx={{...props,current}} question={input} insert={insert}/>
    {!chat.length&&<div className="cwPrompts cueTen">{prompts.map(([Icon,q,h]:any)=><button key={q} onClick={()=>{ask(q);display(false)}}><i><Icon/></i><span><span>{q}</span><small>{h}</small></span><ArrowUpRight/></button>)}
    <details><summary>Ещё вопросы</summary>{Array.from(new Set([context,'Как увеличить прибыль в январе на миллион?','Хватит ли смены?','Кто ждёт ответа?','Сколько стоит трансфер?','Что с бюджетом?','Как включить авто?'])).filter(q=>!prompts.some(p=>p[1]===q)).map(q=><button key={q} onClick={()=>ask(q)}>{q}</button>)}</details></div>}
   </div>}
   {mode==='Поручения'&&<>
    <TeamHub tasks={tasks}/>
    {tasks.length>0&&<div className="bsBox cwPending"><h2>Поручения команды · {tasks.length}</h2><small>На устройстве · без отправки</small>{tasks.map((c:any)=><button key={c.id} onClick={()=>choose(c.id)}><span>{c.task.title}<small>{c.task.owner} · {steps[stage(c.task)]} · {late(c.task,props.pulse.now)?'Просрочено':c.task.deadline?new Date(c.task.deadline).toLocaleString('ru-RU'):c.task.due}</small></span><ChevronRight size={16}/></button>)}</div>}
    <button onClick={()=>select('menu')}>Сверить меню</button>{work}<div className="bsBox"><h2>Обращения · {queue.length}</h2>{jobs(queue)}<button onClick={()=>nav(2)}>Разобрать заявки →</button></div></>}
   {mode==='Сверить меню'&&<div className="bsBox"><FileSpreadsheet/><h2>Обновление прайса</h2><p>Каждый новый файл заменяет черновик. Загрузите CSV или TSV до 256 КБ. Код или точное название, затем цена в рублях через точку с запятой. Обработка на устройстве.</p>
   <div className="bsRow"><label className="deskLoad">Выбрать файл<input type="file" accept=".csv,.tsv,.txt" onChange={async e=>{
     const file=e.target.files?.[0];e.target.value=''
     if(!file)return
     const id=++readId.current
     if(file.size>262144){rejectMenu('Файл больше 256 КБ');return}
     rejectMenu('Читаю новый файл…')
     try{const data=await file.text();if(id===readId.current)preview(data)}
     catch{if(id===readId.current)rejectMenu('Не удалось прочитать файл')}
   }}/></label>
   <button onClick={()=>preview(menu.slice(0,3).map((a:any,i:number)=>a.ref+';'+(a.price+(i===0?100:0))).join('\n'))}>Взять пример</button></div>
   <p role="status">{warning}</p>
   {!!draft?.length&&<><small>Изменения · {draft.length} · прежняя и новая цена</small>{draft.map((r:any)=><div key={r.ref} className="bsOrder"><b>{r.name}</b><p>{r.old} → {r.price} ₽</p></div>)}<div className="bsRow"><button className="bsPrimary" disabled={!!warning} onClick={publish}>Подтвердить в демо</button><button onClick={()=>{save({...s,menuDraft:null});warn('Черновик удалён')}}>Отменить</button></div></>}
   <button onClick={()=>nav(4)}>Открыть каталог →</button></div>}
  </div>
  <div className="deskRail">
   {current&&mode==='Спросить'&&<button className="wideButton" onClick={()=>expand(!wide)}>{wide?<Shrink size={16}/>:<Expand size={16}/>}{wide?'Вернуть ширину':'Расширить документ'}</button>}
   {mode==='Спросить'?<Workfile key={(current?.id||'start')+current?.kind} ctx={{...props,current}} select={select}/>:mode==='Сверить меню'?<div className="bsBox"><small>Источник · каталог отеля</small><h2>Меню · {menu.length} с ценой</h2>
   <p>Загрузите прайс с кодами, например</p>{menu.slice(0,3).map((a:any)=><div className="bsOrder" key={a.ref}><b>{a.name}</b><code>{a.ref};{a.price}</code></div>)}
   <p>Только изменённые строки попадут на согласование.</p></div>:
   <div className="bsBox vSheet"><small>Задача № {g.number} · симуляция</small><h2>Заполнить свободные ночи</h2>
    <div className="vTabs">{['План','Расчёт','Источники'].map(k=><button key={k} aria-pressed={k===section} onClick={()=>focus(k)}>{k}</button>)}</div>
    {section==='План'&&<><small>{scope} · {phases[g.status]}</small><div className="vSteps">
    {[[g.connected,'Проверить фонд',a.free+' свободных ночей',11],[a.net>0,'Сравнить скидки',rub(a.net)+' · прогноз',12],[!a.gap,'Спланировать смену',a.gap?'Нужно ещё '+a.gap+' мин':'Времени достаточно',13],[['approved','live','closed','unknown'].includes(g.status),'Согласовать показ',phases[g.status],12]].map(([ok,l,h,n]:any)=><button onClick={()=>nav(n)} key={l}><i className={ok?'vDone':''}>{ok?<Check size={16}/>:<Clock3 size={15}/>}</i><span>{l}<small>{h}</small></span><ChevronRight size={15}/></button>)}</div>
    <button className="bsPrimary" onClick={()=>nav(next)}>{nextLabel}<ArrowRight size={16}/></button></>}
    {section==='Расчёт'&&<><small>Прогноз изменения маржи</small><h3>{rub(a.net)}</h3><div className="opRows">{[0,15,20].map(v=><div key={v}>{v?'Скидка '+v+'%':'Без акции'}<b>{rub(estimate(g,v).net)}</b></div>)}</div><p>Одинаковый спрос для сравнения. Расход на показ включён.</p><button onClick={()=>nav(12)}>Изменить условия</button></>}
    {section==='Источники'&&<><p>Учебная неделя из шести номеров. Учёт PMS ведётся отдельно.</p><button onClick={()=>nav(11)}>Шахматка · {scope}</button><button onClick={()=>nav(4)}>Каталог · {items.length}</button><button onClick={()=>nav(14)}>{stats?'Срез PMS · 27.12':'Продажи'}</button></>}
   </div>}
   {mode!=='Спросить'&&<div className="bsBox vMini"><button onClick={()=>set('Поручения')}><Inbox size={17}/>В очереди · {count}</button><button onClick={()=>nav(9)}>Журнал →</button></div>}
  </div>
 </div></div>
}
