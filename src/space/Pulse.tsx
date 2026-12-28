import {Welcome,Attribution,Daily,Routine} from './Studio'
import React,{useEffect,useRef,useState} from 'react'
import {ArrowUpRight,Check,ChevronRight,Clock3,Receipt,CalendarDays,Users,ClipboardCheck,ShieldCheck,RefreshCw,X,History} from 'lucide-react'
import {priority,rub,stage,late,steps,transition,policy} from './shift.mjs'
import {header,reconcile} from './value.mjs'
import {updateCase} from './cowork.mjs'
import {estimate} from './growth.mjs'
import './pulse.css'

const stamp=(time:number)=>new Date(time).toLocaleString('ru-RU',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})
export function usePulse(ctx:any,key:string){
 const storage=key+':monitor'
 const [runs,set]=useState<any[]>(()=>{try{return JSON.parse(localStorage.getItem(storage)||'[]')}catch{return []}})
 const [now,tick]=useState(Date.now)
 const ref=useRef(ctx);ref.current=ctx
 const [warning,warn]=useState(false)
 const run=()=>{
  const time=Date.now(),v=ref.current,d=priority(v,time)
  const entry={time,open:d.p.open,waiting:v.queue.length,overdue:d.lateCount,gap:d.r?.gap,checked:v.reports?.quotes?.length||0,actions:d.decisions.length}
  tick(time)
  set(old=>[entry,...old].slice(0,48))
 }
 useEffect(()=>{try{localStorage.setItem(storage,JSON.stringify(runs))}catch{warn(true)}},[runs])
 const interval=ctx.s.scanInterval??60
 useEffect(()=>{
  if(!interval)return
  const check=()=>{const t=Date.now();tick(t);if(!runs.length||t-runs[0].time>=interval*60000)run()}
  check()
  const timer=setInterval(check,15000)
  document.addEventListener('visibilitychange',check)
  return ()=>{clearInterval(timer);document.removeEventListener('visibilitychange',check)}
 },[interval,runs[0]?.time])
 useEffect(()=>{if(!interval){const id=setInterval(()=>tick(Date.now()),15000);return()=>clearInterval(id)}},[interval])
 return {now,runs,interval,warning,run}
}

export function Priorities({ctx,select,choose}:any){
 const {pulse,ask,nav}=ctx
 const {decisions,hidden}=priority(ctx,pulse.now)
 const [defer,delay]=useState(false)
 const snooze=(d:any,reason:string)=>{
  const snooze={...ctx.s.snooze}
  if(reason)snooze[d.key]={reason,until:Date.now()+86400000}
  else delete snooze[d.key]
  ctx.save({...ctx.s,snooze,log:[{time:new Date().toISOString(),ref:'Решение',text:d.title+' · '+(reason||'Вернул в брифинг')},...ctx.s.log]})
 }
 const [more,expand]=useState(false)
 const icons:any={guest:Users,sales:Receipt,payments:CalendarDays,welcome:Users,case:ClipboardCheck}
 return <div className="prior">
 <Welcome ctx={ctx} select={select}/>
  {(more?decisions:decisions.slice(0,3)).map((d:any)=>{
  const Icon=icons[d.id]||Clock3
  return <button key={d.id+d.question} className="decision" onClick={()=>d.id==='case'?choose(d.question):d.id==='menu'?select('menu'):d.id==='channel'?nav(12):ask(d.question)}>
   <i><Icon size={20}/></i><span>{d.title}<small>{d.reason}</small></span><b>{d.amount}</b><ChevronRight size={16}/>
  </button>
 })}
 {decisions.length>3&&<button className="moreDec" onClick={()=>expand(!more)}>{more?'Свернуть':'Ещё · '+(decisions.length-3)}</button>}
 {(hidden.length>0||decisions.some((d:any)=>d.key))&&<button className="defer11" onClick={()=>delay(!defer)}>{defer?'Готово':hidden.length?'Отложено · '+hidden.length:'Отложить'}</button>}
 {defer&&<div className="routine11"><p>Скрыть на сутки или до изменения данных. Срочные заявки и задачи команды останутся.</p>{decisions.filter((d:any)=>d.key).map((d:any)=><div key={d.key}><b>{d.title}</b><button onClick={()=>snooze(d,'Уже проверяю')}>Уже проверяю</button><button onClick={()=>snooze(d,'Неактуально')}>Неактуально</button></div>)}{hidden.map((d:any)=><button key={d.key} onClick={()=>snooze(d,'')}>Вернуть · {d.title}</button>)}</div>}
 </div>
}

export function Scan({ctx,close}:any){
 const {pulse:{runs,interval,warning,run},save,s}=ctx
 return <><p>Проверяю очередь, сроки поручений, суммы PMS и цены из диалогов. Использую локальный срез. Новые данные из отеля не загружаются.</p>
 <div className="cwRates">{[0,15,60,360].map(x=><button key={x} aria-pressed={interval===x} onClick={()=>save({...s,scanInterval:x})}>{x===0?'Пауза':x===15?'15 мин':x===60?'1 час':'6 часов'}</button>)}</div>
 <p>Пока открыт Business Space, проверка выполняется по таймеру браузера. Пропущенная проверка запускается при возвращении. {interval&&runs.length?'Следующая — '+stamp(runs[0].time+interval*60000)+'.':''}</p>
 <button className="bsPrimary" onClick={run}><RefreshCw size={16}/>Проверить сейчас</button>
 {warning&&<p role="alert">История доступна только в текущем сеансе.</p>}
 <Routine ctx={ctx} close={close}/><h3>История проверок</h3>
 {runs.map((x:any,i:number)=><div className="scanRow" key={i}><b>{stamp(x.time)} · решений {x.actions}</b><p>Заявки · {x.waiting}　Просрочено · {x.overdue}<br/>Цены к сверке · {x.open} из {x.checked}{x.gap!=null&&<><br/>Разница PMS · {rub(x.gap)}</>}</p></div>)}</>
}
export function Economics({ctx}:any){
 const {s,save}=ctx
 const [err,error]=useState('')
 const m=s.localMoney
 const cash=(v:number)=>rub(v/100)
 return <><p>Включайте только оказанные услуги, связанные с задачей 8ty. Для партнёра укажите только комиссию отелю. Экономия учитывается по фактическому сокращению расходов.</p>
 {m&&<><small>{m.from} — {m.to} · из файла</small>{[['Продажи после возвратов',m.sales],['Комиссии',m.fees],['Экономия',m.saved],['Затраты',-m.cost],['Итого по файлу',m.net]].map(([l,v]:any)=><div className="cwPair" key={l}>{l}<b>{cash(v)}</b></div>)}
 <p>Закрыто · {m.count}. Исключено из дохода · {m.excluded}. Для оценки прироста нужен период сравнения.</p>
 <Attribution ctx={ctx}/><button onClick={()=>save({...s,localMoney:null,attribution:null})}>Убрать итог</button></>}
 <label className="mEntry">Отчёт операций · CSV<input type="file" accept=".csv" onChange={async e=>{
 const file=e.target.files?.[0];e.target.value=''
 if(!file)return
 try{if(file.size>1000000)throw Error('Файл больше 1 МБ')
 const raw=await file.text();const result=reconcile(raw);save({...s,attribution:null,localMoney:{...result,rows:raw.trim().split(/\r?\n/).slice(1)}});error('')
 }catch(e:any){error(e.message)}
 }}/></label>
 {err&&<p role="alert">{err}</p>}
 <a download="8ty.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF'+header+'\r\n')}>Скачать шаблон</a>
 <p>Сохраняются строки и итоги на этом устройстве. Новый файл заменяет предыдущий. С ручными сверками суммы не складываются.</p>
 <details><summary>Как заполнить</summary><p>UTF-8, разделитель «;». Дата ГГГГ-ММ-ДД. ID операции уникален. Без ID задачи операция исключается. Виды — продажа, комиссия, экономия, расход. Статусы — закрыто, ожидание, отмена. Все суммы в копейках, включая нули. Расход укажите один раз в затратах. Затраты учитываются при любом статусе. Возврат отражается в исходной закрытой строке.</p></details></>
}
export function Summary({ctx,select}:any){return <Daily ctx={ctx} select={select}/>}
export function Chart({ctx}:any){
 const {current:c,g,reports}=ctx
 const {r,p}=priority(ctx,Date.now())
 const [pick,show]=useState(0)
 const rows=c.kind==='growth'?[0,10,15,20].map(v=>[v+'%',estimate(g,v).net]):
 c.kind==='payments'&&r?[['Брони',r.week.totalRub],['Оплаты',r.week.paidRub],['Разница',r.gap]]:
 c.kind==='sales'&&p.agreed?Object.entries((reports.quotes||[]).reduce((a:any,x:any)=>({...a,[x.label]:(a[x.label]||0)+x.amount}),{})):
 c.kind==='handover'&&ctx.shift?[['В отеле',ctx.shift.inhouse],['Заезды',ctx.shift.arrivals],['Выезды',ctx.shift.departures]]:[]
 if(!rows.length)return null
 const max=Math.max(1,...rows.map((x:any)=>Math.abs(x[1])))
 const selected=rows[pick]||rows[0]
 const money=c.kind!=='handover'
 return <div className="tenChart">
 <b>{c.kind==='growth'?'Изменение маржи · модель':c.kind==='payments'?'Заезды недели · PMS':c.kind==='sales'?'Согласовано в диалогах':'Смена · 28 декабря'}</b>
 {rows.map(([key,v]:any,i:number)=><button key={key} aria-pressed={pick===i} onClick={()=>show(i)}><span>{key}</span><i><em style={{width:Math.abs(v)/max*100+'%',background:v<0?'#c55737':undefined}}/></i><b>{money?rub(v):v}</b></button>)}
 <small aria-live="polite">{c.kind==='growth'?selected[0]+' · '+(Number.parseInt(selected[0])>g.cap?'выше лимита':estimate(g,parseInt(selected[0])).nights+' доп. ночей при заданном спросе'):c.kind==='sales'?selected[0]+' · '+Math.round(Number(selected[1])*10000/p.agreed)+'% суммы':c.kind==='payments'?['Сумма до сверки отмен','Поступления по данным PMS','Срок платежа нужно сверить отдельно'][pick]:['Гости в отеле','Заезды на сегодня','Выезды на сегодня'][pick]}</small>
 </div>
}
export function Team({ctx}:any){
 const {current:c,s,save,g,pulse}=ctx
 const t=c.task,level=stage(t||{})
 const [owner,choose]=useState(t?.owner||'Управляющий')
 const [due,change]=useState(t?.due||'До конца смены')
 const [minutes,limit]=useState(120)
 const [note,write]=useState('')
 const [edit,form]=useState(false)
 const terms=policy(c.kind==='plan'?'growth':c.kind,ctx,c.kind==='plan'?c.plan.rate:c.turns[0][4])
 const commit=(task:any)=>{
  const event=task.history.at(-1)
  save(updateCase({...s,log:[{time:new Date(event.time).toISOString(),ref:'Команда',text:task.owner+' · '+task.title+' · '+event.label},...s.log]},{...c,task}))
  write('');form(false)
 }
 const fire=(event:string)=>{const next=transition(t,event,note,Date.now());if(next!==t)commit(next)}
 const create=()=>{
  const now=Date.now()
  commit({owner,due,title:t?.title||c.turns[0][0],deadline:now+minutes*60000,stage:0,closed:false,history:[...(t?.history||[]),{time:now,label:'Назначено',note:owner+' · '+due}]})
 }
 return <div className="teamTen">
 <details><summary><ShieldCheck size={16}/> {terms.access}</summary><p>{terms.benefit}</p></details><small>{terms.cost}{terms.spend?' · бюджет показа '+rub(terms.spend)+' в модели':''}. Внешние операции отключены.</small>
 {t&&<><b>{t.owner} · {steps[level]}</b><progress max="3" value={level}/><small>{level===3?'Принято':(late(t,pulse.now)?'Просрочено · ':'Срок · ')+(t.deadline?stamp(t.deadline):t.due)}</small></>}
 {!edit&&(!t||level===0)&&<button onClick={()=>form(true)}><ClipboardCheck size={16}/>{t?'Переназначить':'Создать поручение'}</button>}
 {edit&&<><label>Ответственный<select aria-label="Ответственный" value={owner} onChange={e=>choose(e.target.value)}>{['Управляющий','Ресепшен','Ресторан','Бухгалтерия','Служба размещения'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Срок<select aria-label="Срок" value={due} onChange={e=>{change(e.target.value);limit([15,60,120,480][e.target.selectedIndex])}}>{['Сейчас','До заезда','До конца смены','К следующей смене'].map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Минут с назначения<input aria-label="Минут с назначения" type="number" min={1} max={10080} value={minutes||''} onChange={e=>limit(+e.target.value)}/></label>
 <small>Локальная очередь. Без уведомления сотрудника.</small>
 <button disabled={!Number.isInteger(minutes)||minutes<1||minutes>10080} onClick={create}>В очередь</button><button onClick={()=>form(false)}>Отмена</button></>}
 {t&&!edit&&<>
 {level===0&&<button onClick={()=>fire('start')}>Взять в работу</button>}
 {(level===1||level===2)&&<><p>{level===1?'Исполнитель · демо':'Управляющий · демо'}</p>
 {level===2&&<blockquote>{t.history.at(-1).note}</blockquote>}
 {level===1&&t.history.at(-1).label==='На доработку'&&<blockquote>{t.history.at(-1).note}</blockquote>}
 <textarea aria-label="Комментарий к поручению" maxLength={1200} rows={2} placeholder={level===1?'Что сделано и как проверить?':'Комментарий к приёмке'} value={note} onChange={e=>write(e.target.value)}/>
 {level===1?<button disabled={!note.trim()} onClick={()=>fire('submit')}>На проверку</button>:<><button onClick={()=>fire('accept')}>Принять результат</button><button disabled={!note.trim()} onClick={()=>fire('return')}>На доработку</button></>}</>}
 {level===3&&<button onClick={()=>fire('reopen')}>Возобновить поручение</button>}
 <details><summary>История поручения</summary>{t.history?.map((e:any,i:number)=><p key={i}>{stamp(e.time)} · {e.label}<br/>{e.note}</p>)}</details>
 </>}
 </div>
}
