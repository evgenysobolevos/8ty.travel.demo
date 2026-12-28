import React,{useState} from 'react'
import {ArrowUpRight,CalendarRange,ChevronRight,Sparkles,Users,Receipt,ArrowRight} from 'lucide-react'
import {start,plus,last,period,short,rub,percent,demoRows,initialReach,simulate} from './control.mjs'
import {steps,stage} from './shift.mjs'
import {append,activeCase,updateCase} from './cowork.mjs'
import {seedPlan,briefPlan} from './mission.mjs'
import {estimate} from './growth.mjs'
import {evidence} from './evidence.mjs'
import {Activation} from './Activation'
import {Board,Resources} from './Portfolio'
import {Operations} from './Operations'
import './control.css'

const tabs=['Обзор','Шахматка','Гости в 8ty','Ресурсы']
export function Control({s,save,nav,g,stats,shift,reports,items,tab,openTab}:any){
 const o=s.operations||{},rows=shift?.cohorts||demoRows(),real=!!shift?.cohorts
 const p=period(rows,o.from||start,o.to||plus(start,6)),reach=o.reach||initialReach()
 const m=simulate(p.candidates,reach),forecast=estimate(g)
 const [point,setPoint]=useState(''),[custom,edit]=useState(false)
 const day=p.list.find((x:any)=>x.date===point)||p.max
 const persist=(fields:any,text?:string)=>save({...s,operations:{...o,...fields},...(text?{log:[{ref:'Операции',text,time:new Date().toISOString()},...s.log]}:{})})
 const change=(from:string,to:string)=>{if(!from||!to||from<start||to>last||from>to)return;persist({from,to,batch:null});setPoint('')}
 const write=(growth:any)=>save({...s,growth})
 const proof=evidence(reports?.quotes||[],s.quoteRecords)
 const noun=(n:number)=>n%100>=11&&n%100<=14?'броней':n%10===1?'бронь':[2,3,4].includes(n%10)?'брони':'броней'
 const discuss=(topic:string,detail:string,plan=false)=>{
  const title=topic+' · '+(plan?g.days.join(', ')+' января':p.scope)
  const summary=(plan?'Учебный фонд · '+forecast.free+' свободных ночей. ':p.scope+' · '+(real?'отчёт по заездам':'учебный пример')+' · '+p.count+' броней, '+p.bot+' в боте. ')+detail
  const n=append(s,[title,summary+(plan?'\n\n'+briefPlan(g,seedPlan(g)):''),11,'Вернуться в операции'],'general',crypto.randomUUID(),Date.now(),true)
  const record=activeCase(n)
  save(updateCase(n,{...record,opsTab:tab,opsReport:summary,opsPeriod:[p.from,p.to],...(plan?{kind:'plan',plan:seedPlan(g),versions:[{plan:seedPlan(g),time:Date.now()}]}:{})}))
  nav(1)
 }
 const ctx={p,m,real,reach,o,persist,s,save,nav,g,write,openTab,stats,shift,items,discuss}
 const money=stats?.arrival?.filter((x:any)=>x.fromDate&&x.fromDate>=p.from&&plus(x.fromDate,6)<=p.to)||[]
 const sum=(k:string)=>money.reduce((a:number,r:any)=>a+r[k],0)
 const spend=sum('totalRub'),paid=sum('paidRub')
 const group=Math.ceil(p.days.length/15)
 const series=Array.from({length:Math.ceil(p.days.length/group)},(_,i)=>period(rows,p.days[i*group],p.days[Math.min((i+1)*group,p.days.length)-1]))
 const max=Math.max(1,...series.map(r=>r.count))
 const peak=p.max,work=o.workload||{mins:20,people:2,meal:65,staff:480}
 const key=p.from+'/'+p.to
 const bundle=(o.plans?.[key]||[]).map((id:string)=>s.cases?.find((x:any)=>x.id===id)).filter(Boolean)
 function planShift(){
  if(!peak||bundle.length||p.missing)return
  let next=s
  const ids:string[]=[],time=Date.now()
  for(const [owner,title,summary,tab] of [
   ['Ресепшен','Проверить приглашения',audience,2],
   ['Управляющий','Проверить график смены',short(peak.date)+' · '+peak.count+' '+noun(peak.count)+'. Размещение займёт около '+peak.count*work.mins+' мин. Доступно '+work.staff+' мин. Проверьте ожидание гостей и пересечение с выездами.',3],
   ['Кухня','Сверить завтраки','После пика '+short(peak.date)+' на следующее утро ориентир — '+Math.round(peak.count*work.people*work.meal/100)+' порций. В модели '+work.people+' гостя на бронь, завтракают '+work.meal+'%. Сверьте тарифы перед закупкой.',3]
  ] as const){
   const id=crypto.randomUUID()
   ids.push(id)
   next=append(next,[title+' · '+p.scope,summary,11,'Вернуться в операции'],'general',id,time,true)
   next=updateCase(next,{...activeCase(next),opsTab:tab,opsReport:p.scope+' · модель при создании плана. '+summary,opsPeriod:[p.from,p.to],task:{owner,title,due:'Через 2 часа',deadline:time+7200000,stage:0,closed:false,history:[{time,label:'Назначено',note:owner+' · учебный план'}]}})
  }
  save({...next,operations:{...o,plans:{...o.plans,[key]:ids}},log:[{time:new Date(time).toISOString(),ref:'Операции',text:'План смены · '+p.scope+' · три поручения в Cowork, без отправки'},...s.log]})
 }
 const select=(index:number)=>{openTab(index);window.scrollTo(0,0)}
 const audience='Кандидатов до проверки — '+p.candidates+'. '+(p.missing?'Есть пропуски в данных. ':'')+'Канал «'+['Бронь','До заезда','Заезд','Стойка','QR','ТВ','В отеле','После выезда'][reach.channel]+'». Модель даёт '+m.activated+' активаций и '+rub(m.hotel)+' эффекта для отеля. Проверьте согласия и исключите уже подключённых. Отправки нет.'
 return <div className="ops13">
 <div className="opHeading"><h1>Операции</h1><span>{real?'Чепош Парк · срез 28.12.2026':'Учебный профиль'} · без отправки</span></div>
 <div className="nav13">{tabs.map((t,i)=><button key={t} aria-pressed={tab===i} onClick={()=>select(i)}>{t}</button>)}</div>
 {(tab===0||tab===2)&&<><div className="period13"><b><CalendarRange size={19}/>{p.scope}</b><div>{[1,7,30,90].map(n=><button key={n} aria-pressed={!custom&&p.days.length===n&&p.from===start} onClick={()=>{edit(false);change(start,plus(start,n-1))}}>{n===1?'Сегодня':n+' дней'}</button>)}<button aria-pressed={custom} onClick={()=>edit(!custom)}>Свой период</button></div></div>
 {custom&&<div className="range13"><label>С<input type="date" min={start} max={last} value={p.from} onChange={e=>change(e.target.value,e.target.value>p.to?e.target.value:p.to)}/></label><label>По<input type="date" min={p.from} max={last} value={p.to} onChange={e=>change(p.from,e.target.value)}/></label></div>}
 {p.missing>0&&<div className="warn13">Нет строк за {p.missing} дн. из {p.days.length}. Итоги только по доступным датам. Запуск модели ограничен.</div>}</>}
 {tab===0&&<>
 <div className="duo13">
 <section className="sheet13">
 <div className="line13"><h2>Заезды по броням</h2><small>{real?'Админка · по заселению':'Пример'}</small></div>
 <div className="metrics13"><div><strong>{p.max?p.count:'—'}</strong>Броней</div><div><strong>{p.max?p.bot:'—'}</strong>В боте</div><div><strong>{percent(p.bot,p.count)}</strong>Подключено</div></div>
 <div className="chart13" aria-label="Бронирования по датам">{series.map(r=><button key={r.from} title={r.scope+' · '+r.count+' броней'} aria-pressed={day?.date>=r.from&&day?.date<=r.to} onClick={()=>group===1?setPoint(r.from):change(r.from,r.to)}><i style={{height:Math.max(3,r.count/max*78)+'%'}}><b>{r.max?r.count:'—'}</b><em style={{height:(r.count?r.bot/r.count*100:0)+'%'}}/></i><span>{Number(r.from.slice(-2))}{group===1&&<span className="month13"> {short(r.from).split(' ')[1]}</span>}</span></button>)}</div>
 <div className="legend13"><span>Брони</span><span>В боте</span>{group>1&&<small>По {group} дн. · нажмите для детализации</small>}</div>
 <div className="focus13">{day&&!day.missing?<><b>{short(day.date)} · {day.count} {noun(day.count)}</b><span>{day.paid} PAID · {day.count-day.paid} CONFIRMED · {day.bot} в боте</span></>:'По дате нет строки'}</div>
 </section>
 <section className="sheet13 idea13">
 <div className="opAgent13"><i className="cwOrb"/>8ty · решение на смену</div>
 <h2>{p.candidates?'Проверить '+p.candidates+' '+noun(p.candidates):'Проверить план заездов'}</h2>
 <p>{p.bot} из {p.count} уже в боте. Перед приглашением проверим доступный канал, согласие, отмены и повторы.</p>
 <div className="gain13"><strong>{m.hotel>0?'+':''}{rub(m.hotel)}</strong><small>Эффект для отеля · симуляция<br/>{m.activated} активаций при заданных условиях</small></div>
 <button className="primary13" onClick={()=>select(2)}>Проверить экономику <ArrowRight size={17}/></button>
 <button className="link13" onClick={()=>discuss('Подключение в 8ty',audience)}>Обсудить с агентом <ArrowUpRight size={16}/></button>
 </section></div>
 {real&&<section className="sheet13 line13 shift13"><b>Сегодня · 28 дек.</b>{[['В отеле',shift.inhouse],['Заезды',shift.arrivals],['Выезды',shift.departures],['В боте по заездам',shift.arrivalsInBot]].map(([l,v])=><span key={l}>{l} <b>{v}</b></span>)}<button onClick={()=>nav(0)}>Сводка <ChevronRight size={16}/></button></section>}
 <div className="duo13"><section className="sheet13"><div className="line13"><h2>Проживание</h2><button onClick={()=>nav(14)}>Продажи ↗</button></div>
 {money.length?<><small>PMS · 27.12, 18:25 МСК · полные недели внутри периода</small>
 <div className="amount13">{rub(spend)}</div>
 <div className="meter13"><i style={{width:Math.min(100,paid/Math.max(1,spend)*100)+'%'}}/></div>
 <div className="line13"><span>Оплачено {rub(paid)}</span><b>{percent(paid,spend)}</b></div>
 <p>Разница {rub(spend-paid)}. Сроки и отмены требуют сверки. В этом срезе {sum('bookings')} броней, в более позднем отчёте за те же недели — {money.reduce((v:number,w:any)=>v+period(rows,w.fromDate,plus(w.fromDate,6)).count,0)} по доступным строкам.</p>
 <details><summary>Показать недели и источники</summary>{money.map((r:any)=><div key={r.week} className="line13"><span>{short(r.fromDate)} · {r.bookings} броней</span><b>{rub(r.totalRub)}</b></div>)}<p>Агрегат PMS по началу проживания. Недатированные группы исключены. Обновления CANCELLED отсутствуют. Отчёт «Заселения и конверсия» от 28.12 относится к другой версии базы.</p></details></>:<p>Нужна полная неделя PMS в выбранном периоде. Дневную выручку из недельной суммы не распределяем.</p>}</section>
 <section className="sheet13"><h2>Что ещё проверить</h2>
 {real&&<button className="item13" onClick={()=>{const next=append(s,['Проверь продажи из диалогов',proof.open+' позиций к сверке. Согласованные цены — '+rub(proof.agreed/100)+'. Сопоставьте с чеками.',0,'Сверить с чеками'],'sales',crypto.randomUUID(),Date.now(),true);save(next);nav(1)}}><Receipt/><span>Сверить продажи · {rub(proof.agreed/100)}<small>Цены из диалогов за всё время · к проверке {proof.open}</small></span><ChevronRight/></button>}
 <button className="item13" onClick={()=>select(3)}><Users/><span>Спланировать смену<small>{p.max?'Пик заездов · '+short(p.max.date)+' · '+p.max.count+' броней':'Уточните даты'}</small></span><ChevronRight/></button>
 <button className="item13" onClick={()=>select(1)}><Sparkles/><span>Найти свободные ночи<small>Шахматка · 11–17 января · симуляция</small></span><ChevronRight/></button>
 </section></div>
 <section className="sheet13"><div className="line13"><h2>План смены</h2><small>{p.scope} · Cowork · демо</small></div>
 {bundle.length?<><p>Поручения сохранены с исходным расчётом. Изменение модели их не переписывает.</p>{bundle.map((c:any)=><button className="item13" key={c.id} onClick={()=>{save({...s,currentCase:c.id});nav(1)}}><span>{c.task.title}<small>{c.task.owner} · {steps[stage(c.task)]}</small></span><ChevronRight/></button>)}</>:p.missing?<p>Для плана выберите период с полными данными.</p>:<><p>Проверить приглашения, график стойки и завтраки. Срок проверки — два часа. Задачи сохранятся на устройстве без отправки сотрудникам.</p><button className="primary13" onClick={planShift}>Создать 3 поручения</button></>}
 </section>
 <details className="sheet13"><summary>Данные по дням · {p.days.length-p.missing} из {p.days.length}</summary><p>«Конверсия и боты» → «По заселению». Корзины отделены от броней. «Выдано» не означает доставку.</p>
 <div className="flowScroll"><table><thead><tr>{['Дата','Брони','PAID','CONFIRMED','В боте','Уник.','Корзины','Выдано'].map(l=><th key={l}>{l}</th>)}</tr></thead><tbody>{p.list.map((d:any)=><tr key={d.date}><td>{short(d.date)}</td>{[d.count,d.paid,d.missing?null:d.count-d.paid,d.bot,d.unique,d.baskets,d.issued].map((v,i)=><td key={i}>{v??'—'}</td>)}</tr>)}</tbody></table></div></details>
 </>}
 {tab===1&&<Board ctx={ctx}/>}
 {tab===2&&<Activation ctx={ctx} audience={audience}/>}
 {tab===3&&<><Resources ctx={ctx}/><Operations page={13} g={g} save={write} nav={nav}/></>}
 </div>
}
