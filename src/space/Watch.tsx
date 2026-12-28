import React,{useState} from 'react'
import {Check,ChevronRight,Clock3,ArrowUpRight,SlidersHorizontal,CalendarDays,Utensils,ShieldCheck} from 'lucide-react'
import {short,rub,percent,plus} from './control.mjs'
import {checks,runShift,settleShift,estimateWeek,reconcileBenefits} from './autopilot.mjs'
import {steps,stage,late} from './shift.mjs'
const modes:any={base:'Отчёт',rush:'+6 броней',cancel:'−6 броней',offline:'Сбой PMS'}
export function Watch({ctx,proof}:any){
 const {o,s,save,shift,persist,stats,g,nav,openTab,discuss,verifySales}=ctx
 const r=runShift(shift,o,g.role),a=r.focus,real=estimateWeek(shift,stats),w=real.week
 const [drawer,expand]=useState(''),[date,choose]=useState('')
 const show=(v:string)=>{
  expand(drawer===v?'':v)
  if(drawer!==v)requestAnimationFrame(()=>document.querySelector('.watch15 .fold15')?.scrollIntoView({block:'nearest'}))
 }
 const f=r.days.find(d=>d.date===date)||a
 const go=(i:number)=>{openTab(i);window.scrollTo(0,0)}
 const fire=(event:string)=>save(settleShift(s,shift,event,r.key,Date.now()))
 const owner=g.role==='owner',done=r.state==='applied',paused=r.state==='paused',bad=r.state==='blocked'
 const rule=(patch:any)=>{if(owner)persist({guard:{...r.cfg,...patch}},'Изменены учебные полномочия смены')}
 const budget=r.current?.status==='applied'?r.cost:0
 const pending=(s.cases||[]).filter((x:any)=>x.task&&!x.task.closed).sort((a:any,b:any)=>a.task.deadline-b.task.deadline)
 const queue=checks(s,shift,ctx.reports)
 const decisions=pending.filter((x:any)=>stage(x.task)===2||late(x.task,Date.now()))
 const live=real.bookings-real.bot
 const title=bad?'Сверить источник перед расчётом':paused?'Автопланирование на паузе':done?'График на неделю готов':r.state==='declined'?'График отложен':r.state==='limit'?'Нужен больший резерв':r.extra?'Усилить стойку '+short(a.date):'Перераспределить часы смены'
 const details=bad?'Не могу проверить план на все семь дней. Остановил автопланирование. Проверьте доступность PMS и нормы смены.':paused?'Новые графики не применяются. Существующее решение сохранено.':r.state==='declined'?'Автоматический повтор остановлен. Можно вернуться к расчёту.':
 'На '+short(a.date)+' запланировано заездов — '+a.count+'. '+(r.extra?(done?'Добавил ':'Нужно добавить ')+r.extra+' мин к графику за неделю. ':'Достаточно текущего времени. ')+(done?'Почасовой план и расчёт кухни обновлены.':'Перенос часов под заезды убирает расчётную очередь.') 
 const note=title+'. '+details+' Резерв '+rub(r.cost)+'. Сценарий «'+modes[r.scenario]+'». Не менять реальное расписание.'
 return <div className="watch15">
 <section className="sheet13 hero15">
 <div className="line13"><div className="opAgent13"><i className="cwOrb"/>8ty · {bad?'проверка остановлена':paused?'пауза':'дежурный агент'}</div>
 <button onClick={()=>show('rights')} aria-expanded={drawer==='rights'}><SlidersHorizontal size={16}/> L{r.cfg.level} · Правила</button></div>
 <div className="body15"><div><small>План смены · {short(shift.observed)} — {short(plus(shift.observed,6))} · {r.scenario==='base'?'расчёт по срезу':'тест · '+modes[r.scenario]}</small>
 <h2>{title}</h2><p>{details}</p></div>
 <div className="number15"><strong>{bad?'—':rub(r.cost)}</strong><small>{done?'В резерве':'Потребуется'} · демо</small>
 <small>Лимит {rub(r.cfg.cap)} на неделю</small></div></div>
 <div className="actions15">
 {r.state==='review'&&<button className="primary13" onClick={()=>fire('approve')}>Согласовать график <Check size={17}/></button>}
 {(r.state==='limit'||r.state==='advice'||paused||bad)&&<button className="primary13" onClick={()=>show('rights')}>{bad?'Проверить условия':'Настроить правило'}</button>}
 {done&&<button className="primary13" onClick={()=>show('plan')}>Посмотреть график</button>}
 {r.state==='declined'&&owner&&<button onClick={()=>fire('resume')}>Вернуть на рассмотрение</button>}
 {r.state==='owner'&&<small>Требуется решение владельца</small>}
 {!bad&&!done&&<button onClick={()=>show('plan')}>Расчёт по дням</button>}
 <button onClick={()=>discuss('План смены на неделю',note,false,undefined,true)}>Обсудить <ArrowUpRight size={16}/></button>
 {owner&&r.state==='review'&&<button onClick={()=>fire('decline')}>Отложить</button>}
 {owner&&done&&<button onClick={()=>fire('undo')}>Отозвать</button>}
 </div>
 <small>Локальный план. Сотрудникам ничего не отправляется. Деньги не списываются.</small>
 {drawer==='rights'&&<div className="fold15"><h3>График стойки и прогноз кухни</h3>
 <div className="segment13">{['L1 · только совет','L2 · согласовывать','L3 · в пределах лимита'].map((l,i)=><button disabled={!owner} key={i} aria-pressed={i+1===r.cfg.level} onClick={()=>rule({level:i+1})}>{l}</button>)}</div>
 <p>L3 автоматически применяет локальный график при изменениях, пока открыт продукт. Новая версия снимает предыдущий резерв. При превышении лимита решение остаётся владельцу.</p>
 <div className="form13">{[['cap','Лимит на неделю, ₽',[0,600,1200,2400,5000]],['hour','Ставка, ₽/ч',[400,600,800,1000]]].map(([k,l,opts]:any)=><label key={k}>{l}<select disabled={!owner} value={r.cfg[k]} onChange={e=>rule({[k]:+e.target.value})}>{opts.map((x:number)=><option key={x} value={x}>{x}</option>)}</select></label>)}</div>
 <button disabled={!owner} onClick={()=>persist({hold:!o.hold},o.hold?'Планирование возобновлено':'Автопланирование приостановлено')}>{o.hold?'Возобновить':'Приостановить планирование'}</button>
 <h3>Сверка данных в Cowork</h3>
 <p>Агент проверит каталог и незакрытые продажи. При расхождениях он поставит локальные задачи ресепшену и бухгалтеру со сроком два часа. Одно поручение на тему за срез. Отключение сохранит уже созданные задачи.</p>
 <button disabled={!owner||paused||bad} aria-pressed={!!o.patrol} onClick={()=>persist({patrol:!o.patrol},o.patrol?'Автопоручения отключены':'Автопоручения включены')}>{o.patrol?'Отключить автопоручения':'Включить автопоручения'}</button>
 <h3>Проверить реакцию агента</h3><div className="segment13">{Object.keys(modes).map(k=><button key={k} disabled={!owner} aria-pressed={r.scenario===k} onClick={()=>{choose('');persist({situation:k},'План смены · '+modes[k])}}>{modes[k]}</button>)}</div>
 <small>Тест меняет только план на этой карточке. Возврат к отчёту требует пересчёта. {bad?'При отсутствии ошибки PMS проверьте нормы в ресурсах.':''}</small>
 <button onClick={()=>go(3)}>Нормы смены →</button></div>}
 {drawer==='plan'&&f&&<div className="fold15"><h3>{done?'Согласованный план':'Предложение агента'}</h3>
 <div className="week15">{r.days.map(d=><button key={d.date} aria-pressed={d.date===f.date} onClick={()=>choose(d.date)}><small>{short(d.date)}</small><b>{d.count}</b><span>{d.extra?'+'+d.extra+' мин':'В норме'}</span></button>)}</div>
 <p>{short(f.date)} · {f.minutes} мин размещения. Запас на следующее утро — {f.portions} завтраков при {r.work.people} гостях на бронь и доле {r.work.meal}%. Затраты на дополнительное время — {rub(f.cost)}.</p>
 <div className="flowScroll"><table><thead><tr>{['Час','Заезды','Было, мин','План, мин','Очередь до → после, мин'].map(l=><th key={l}>{l}</th>)}</tr></thead><tbody>{f.after.hours.map((x,i)=><tr key={i}><td>{x.hour}:00</td><td>{x.arrivals}</td><td>{f.before.hours[i].minutes}</td><td>{x.minutes}</td><td>{f.before.hours[i].queue} → {x.queue}</td></tr>)}</tbody></table></div>
 <small>Заезды по часам смоделированы. В плане показаны необходимые человеко-минуты. Доступность сотрудников и одновременные выезды требуют проверки.</small></div>}
 </section>
 <div className="strip15">{[['В отеле',shift.inhouse,'Выезжают '+shift.departures],['Заезды сегодня',shift.arrivals,shift.arrivalsInBot+' в боте'],['Брони на неделю',real.bookings,(real.change>0?'+':'')+(real.change??'—')+' к прошлому срезу'],['Доля оплат PMS',w?percent(w.paidRub,w.totalRub):'—','Срез 27 декабря']].map(([l,n,d],i)=><button key={i} onClick={()=>show('sources')}><span>{l}</span><b>{n}</b><small>{d}</small></button>)}</div>
 <section className="sheet13 done15"><div className="line13"><h2>Что проверил агент</h2><button onClick={()=>show('sources')}>Данные и расхождения</button></div>
 <button className="row15" onClick={()=>go(2)}><ShieldCheck/><span>Рассылка на паузе<small>{real.bot} из {real.bookings} броней уже в боте. Для остальных {live} нужны канал и согласие.</small></span><ChevronRight/></button>
 <button className="row15" onClick={()=>show('plan')}><Utensils/><span>{bad?'Кухня ждёт данные':'План кухни · '+r.portions+' завтраков'}<small>Модель учитывает первый завтрак после каждого заезда. Закупки не оформлены.</small></span><ChevronRight/></button>
 {(!s.cases?.some((x:any)=>x.id==='ops-'+shift.observed+'-payments'))&&<button className="row15" onClick={verifySales}><Clock3/><span>{proof.open?'К сверке по диалогам · '+rub(proof.pending/100):'Сверка диалогов завершена'}<small>Открыто позиций · {proof.open}. Согласованные цены не включены в выручку.</small></span><ChevronRight/></button>
 }
 {queue.map(q=>{
 const c=s.cases?.find((x:any)=>x.id===q.id)
 if(!c&&q.slug==='payments'||c&&decisions.includes(c))return null
 return <button className="row15" key={q.id} onClick={()=>{if(c){save({...s,currentCase:c.id});nav(1)}else{show('rights')}}}><ShieldCheck/><span>{q.title}<small>{c?c.task.owner+' · '+steps[stage(c.task)]:'До сверки не обещать четвёртое место · настроить поручение'}</small></span><ChevronRight/></button>
 })}
 {decisions.map((x:any)=><button key={x.id} className="row15" onClick={()=>{save({...s,currentCase:x.id});nav(1)}}><CalendarDays/><span>{x.task.title}<small>{x.task.owner} · {steps[stage(x.task)]} {late(x.task,Date.now())?'· срок истёк':''}</small></span><ChevronRight/></button>)}
 {drawer==='sources'&&<div className="fold15" id="sources15"><h3>Откуда взялись цифры</h3><p>Админка · 28 декабря. Броней на семь дней {real.bookings}, со статусом PAID — {real.paid}. Бронирования и число гостей учитываются отдельно.</p>
 {shift.prior&&shift.cohorts.slice(0,7).map((x:any)=>{const prev=shift.prior.find((q:any)=>q.date===x.date);return prev&&(prev.count!==x.count||prev.paid!==x.paid)?<div className="line13 value13" key={x.date}>{short(x.date)} · брони {prev.count} → {x.count}<b>PAID {prev.paid} → {x.paid}</b></div>:null})}
 {w&&<p>PMS · 27 декабря, 18:25 МСК. Броней {w.bookings} на {rub(w.totalRub)}, оплачено {rub(w.paidRub)}. Разница {rub(w.totalRub-w.paidRub)} требует сверки сроков и отмен. Приращение бронирований в новом срезе не пересчитывает сумму старого.</p>}
 <button onClick={()=>nav(14)}>Открыть продажи →</button></div>}
 </section>
 <details className="sheet13"><summary>Журнал смены · {o.diary?.length||0} · резерв {rub(budget)}</summary>
 {o.diary?.map((e:any,i:number)=><div className="line13 value13" key={i}><span>{e.text}<small>{new Date(e.time).toLocaleString('ru-RU')} · {modes[e.scenario]} · {e.arrivals} бр.</small></span><b>{rub(e.cost)}</b></div>)}<p>Показана сумма резерва после каждого события. Эти суммы не складываются.</p><button onClick={()=>nav(9)}>Все действия →</button></details>
 </div>
}
