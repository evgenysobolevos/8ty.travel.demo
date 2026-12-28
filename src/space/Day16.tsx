import React,{useState,useEffect} from 'react'
import {ArrowRight,ChevronRight,Clock3,ShieldCheck,Check,SlidersHorizontal,RotateCcw,CalendarDays,Bot,Users,Wallet,Utensils,Car,HeartHandshake,ArrowUpRight} from 'lucide-react'
import {fresh16,inspect16,event16,close16,names16,stages16,briefing16,phase16} from './hotel16.mjs'
import {short,rub,percent} from './control.mjs'
import {append,activeCase,updateCase} from './cowork.mjs'
import {steps,stage} from './shift.mjs'
import {Board16,Guests16,Service16,Ledger16} from './ShiftViews'
import './day16.css'
const modes=['Совет','Согласование','Автоматически']
const icons:any={desk:Clock3,clean:Bot,offer:CalendarDays,reach:HeartHandshake,catalog:ShieldCheck}
export function Daily16({ctx,tab,photo}:any){
 const {o,s,save,shift,stats,items,nav,openTab}=ctx
 const x=o.day16||fresh16()
 const meal=items.find((j:any)=>j.category==='ЗАВТРАКИ'&&j.price&&!j.hidden)
 const price=x.price??meal?.price??0
 const a=inspect16(x,shift,price),v=close16(x,a)
 const [panel,set]=useState(''),[id,pick]=useState(''),[play,auto]=useState(false)
 useEffect(()=>set(''),[tab])
 const owner=ctx.g.role==='owner'
 const caseId='day16-'+x.run+'-catalog'
 const team=s.cases?.find((c:any)=>c.id===caseId)
 const jump=(t:number)=>{openTab(t);set('');window.scrollTo(0,0)}
 const reveal=(p:string)=>{set(panel===p?'':p);window.scrollTo(0,0)}
 function commit(next:any,base=s){
  if(next===x)return
  const head=next.history[0]
  save({...base,operations:{...o,day16:next},log:head?[{time:new Date().toISOString(),text:'Демо · '+head.text,ref:'День '+next.run},...base.log]:base.log})
 }
 function send(type:string,key?:string,value?:number){
  if(!owner)return
  const next=event16(x,{type,id:key,value},shift,price,x.rev)
  if(next===x)return
  if(x.stage===0&&['approve','auto','batch','next'].includes(type))next.price=price
  commit(next);pick('');if(['batch','approve','skip','next'].includes(type))window.scrollTo(0,0)
 }
 function talk(q:any,assign=false){
  const cid=assign?caseId:'day16-'+x.run+'-'+q.id+'-discussion'
  const prev=s.cases?.find((c:any)=>c.id===cid)
  if(prev&&assign){save({...s,currentCase:cid});nav(1);return}
  const text=q.text+' '+q.tool+' · '+rub(q.cost)+'. '+phase16[q.status]+'. Учебный цикл № '+x.run+' · '+stages16[x.stage]+'.'
  const now=Date.now()
  const base=append({...s,currentCase:prev?.id??null},[q.title,text,11,'Вернуться в операции'],'general',cid,now,!prev)
  const c={...activeCase(base),opsReport:text,opsTab:tab,dayRef:q.id,dayRun:x.run}
  if(assign){
   c.task={owner:q.owner,title:q.title,due:'Через 2 часа',stage:0,closed:false,deadline:now+7200000,history:[{time:now,label:'Назначено',note:'Проверить карточку и подтвердить вместимость'}]}
   commit(event16(x,{type:'delegate',id:q.id},shift,price),updateCase(base,c))
  }else save(updateCase(base,c))
  nav(1)
 }
 useEffect(()=>{
  if(!owner||x.blocked)return
  if(team?.task?.closed&&x.records.catalog?.status==='team'){send('accept','catalog');return}
  send('auto')
 },[x.rev,team?.task?.closed,owner,x.run])
 useEffect(()=>{
  if(!play)return
  if(x.stage===4||x.blocked||a.pending.length||!owner){auto(false);return}
  const timer=setTimeout(()=>send('next'),3400)
  return ()=>clearTimeout(timer)
 },[play,x.rev,owner])
 const q=a.pending.find(b=>b.id===id)||a.pending[0]
 const selected=id?a.tasks.find(b=>b.id===id):null
 const [title,body]=selected?[selected.title,selected.status==='done'?selected.result:selected.text]:briefing16(x,a,v)
 const choose=(key:string)=>{pick(key);set('');openTab(0);window.scrollTo(0,0)}
 const review=a.pending.filter(b=>b.id!=='catalog'&&b.level>1&&!b.stop)
 const total=review.reduce((n,b)=>n+b.cost,0)
 const next=['Перейти к заездам','Исполнить заказы','Сверить оплаты','Проверить D90'][x.stage]
 const view={x,a,v,shift,stats,s,meal,price,send,choose,jump,talk,owner,nav,team,photo}
 const tasks=[...a.tasks].sort((a,b)=>Number(b.status==='new')-Number(a.status==='new')||b.priority-a.priority)
 const automatic=tasks.filter(b=>x.records[b.id]?.actor==='agent')
 const approved=tasks.filter(b=>x.records[b.id]?.actor==='owner'&&b.status!=='skipped')
 const skipped=tasks.filter(b=>b.status==='skipped')
 const reset=()=>{
  const base={...s,operations:{...o,day16:fresh16(x.run+1),past16:[x,...(o.past16||[])].slice(0,10)}}
  save(base);set('');pick('');auto(false);jump(0)
 }
 return <div className="daily16">
 <div className="sub16"><div><span className="dot16"/>Сценарий № {x.run} · {stages16[x.stage]} · симуляция</div><div><button onClick={()=>reveal('facts')}>Источники</button><button onClick={()=>reveal('policy')}><SlidersHorizontal size={16}/>Правила</button><button onClick={()=>reveal('ledger')}><Wallet size={16}/>Журнал</button></div></div>
 {panel==='facts'&&<section><h2>Что взято из Чепоша</h2><p>28 декабря 2026 · {shift.inhouse} проживают, {shift.departures} выездов, {shift.arrivals} заезда. В плане {shift.next7.bookings} броней за неделю, из них {shift.next7.inBot} в боте. Из CMS взяты названия {shift.categories.length} категорий, фото и цены меню. Исторический отчёт бота — {stats.allTime.bot} из {stats.allTime.requests} обращений закрыто без сотрудника.</p>
 <p>Остальное смоделировано. Для расчёта принято по шесть номеров на категорию и один номер на бронь. Условные ID не содержат сведений гостей. Срез PMS по оплатам от 27 декабря доступен в отчётах. Отправки, изменение тарифов и списания отключены.</p>
 <button onClick={()=>set('')}>Закрыть</button></section>}
 {panel==='ledger'&&<Ledger16 {...view}/>}
 {panel==='policy'&&<section><div className="line16"><h2>Полномочия агента</h2><button onClick={()=>set('')}>Готово <Check size={16}/></button></div>
 <p>Агент автоматически резервирует до {rub(x.autoLimit)} на решение. Превышение требует согласования. Настройки доступны владельцу до исполнения. Для смены режима снимите резерв в плане.</p>
 <label className="line16">Бюджет на неделю<select disabled={!owner||!!x.stage||x.blocked} value={x.cap} onChange={e=>send('budget','',+e.target.value)}>{[1000,3000,6000,12000].map(n=><option key={n} value={n} disabled={n<a.reserved}>{rub(n)}</option>)}</select></label>
 {tasks.map(b=><div key={b.id} className="line16"><span>{names16[b.id]}</span>{b.id==='catalog'?<small>Только сотрудник</small>:<select aria-label={names16[b.id]} disabled={!owner||x.blocked||b.status!=='new'} value={b.level} onChange={e=>send('level',b.id,+e.target.value)}>{modes.map((l,i)=><option value={i+1} key={l}>L{i+1} · {l}</option>)}</select>}</div>)}
 <h3>События в тестовом контуре</h3><div className="controls16">
 <button disabled={!owner||x.stage>=3} onClick={()=>send('pms')}>{x.blocked?'Восстановить PMS':'Сбой PMS'}</button>
 <button disabled={!owner||x.blocked||!!x.stage} onClick={()=>send('rush')}>{x.extra?'Убрать 6 броней':'+6 броней'}</button>
 <button disabled={!owner||x.blocked||!!x.stage} onClick={()=>send('robot')}>{x.failure?'Вернуть робота':'Робот недоступен'}</button></div>
 <p>События пересчитывают затронутые решения. Старые резервы снимаются. Касса и PMS отеля не меняются.</p><button onClick={()=>reveal('reset')}><RotateCcw size={15}/>Начать заново</button></section>}
 {panel==='reset'&&<section><h2>Начать новый день?</h2><p>Сохраню последние десять циклов в журнале. Старые поручения останутся в Cowork.</p><div className="controls16"><button className="primary16" onClick={reset} disabled={!owner}>Начать новый цикл</button><button onClick={()=>set('')}>Отмена</button></div></section>}
 {panel==='ledger'&&<button onClick={()=>set('')}>Вернуться к смене</button>}
 {panel===''&&<>
 {tab===0&&<>
 <section className="lead16"><div className="heroInfo16"><div className="agent16"><i className="cwOrb"/>8ty · {x.blocked?'в ожидании':x.stage===4?'итоги поездки':a.pending.length?'нужно решение':'план под контролем'}</div>
 <h2 aria-live="polite">{title}</h2><p>{body}</p>
 {x.stage>0&&x.records.catalog?.status==='team'&&<button onClick={()=>talk(tasks.find(z=>z.id==='catalog'),true)}>Вместимость ещё проверяет ресепшен ↗</button>}
 {x.blocked?<button disabled={!owner} className="primary16" onClick={()=>send('pms')}>Восстановить PMS</button>:!owner?<small>Просмотр сотрудника · решения принимает владелец</small>:selected&&selected.status!=='new'?<div className="controls16">
 {['reserved','skipped'].includes(selected.status)&&x.stage===0&&<button onClick={()=>send('reopen',selected.id)}>Вернуть на проверку</button>}
 <button onClick={()=>talk(selected,selected.status==='team')}>Cowork ↗</button><button onClick={()=>pick('')}>К следующему решению</button></div>:q?<><div className="controls16">
 {q.stop?<button className="primary16" onClick={()=>reveal('policy')}>Проверить ограничения</button>:q.id==='catalog'?<button className="primary16" onClick={()=>talk(q,true)}>Передать ресепшену</button>:q.level===1?<button className="primary16" onClick={()=>reveal('policy')}>Изменить полномочия</button>:<button className="primary16" onClick={()=>send('approve',q.id)}>Согласовать{q.cost?' · '+rub(q.cost):''} <ArrowRight size={16}/></button>}
 <button onClick={()=>talk(q)}>Обсудить</button><button onClick={()=>send('skip',q.id)}>Пропустить</button></div>
 {q.stop&&<small>{q.stop}</small>}</>:x.stage<4?<div className="controls16"><button className="primary16" onClick={()=>send('next')}>{next} <ArrowRight size={16}/></button><button onClick={()=>auto(!play)}>{play?'Остановить показ':'Пройти до итогов'}</button></div>:<div className="controls16"><button className="primary16" onClick={()=>reveal('ledger')}>Разобрать результат</button><button onClick={()=>reveal('reset')}>Повторить день</button></div>}
 </div><div className="image16" style={{backgroundImage:'url("'+(x.stage===2?photo.breakfast:photo.barnhouse)+'")'}}><span>Чепош Парк · Алтай</span></div></section>
 <div className="kpis16">{(x.stage<2?[[shift.inhouse,'Сейчас в отеле','Срез 28 декабря'],[a.t.guests.length,'Заезды за неделю',x.extra?'Тест · +6':'План из админки'],[rub(a.reserved),'В резерве','Бюджет '+rub(x.cap)],[rub(a.balance),'Доступно','С учётом резерва']]:[[rub(v.hotel),'Вклад отеля','С учётом затрат'],[rub(v.platform),'Вклад 8ty','Первая поездка'],[v.first,'Решённых задач','В когорте'],[v.stays.length,'Продлений','На одну ночь']]).map(([n,l,d],i)=><button key={i} onClick={()=>i>=2&&x.stage<2||x.stage>=2&&i<2?reveal('ledger'):jump(i===2?2:1)}><span>{l}</span><b>{n}</b><small>{d}</small></button>)}</div>
 {x.stage>=2&&<section><div className="line16"><h2>Что изменил агент</h2><small>Симуляция · {x.stage===2?'до сверки':'после сверки'}</small></div>
 {x.records.offer?.status==='done'&&a.offer.rate>0&&<button className="entry16" onClick={()=>jump(1)}><small>Продления · доп. маржа</small><b>Прогноз {rub(a.offer.net)} → {rub(v.lift)}</b><span>{v.stays.length} из {a.offer.nights} ночей →</span></button>}
 {x.records.reach?.status==='done'&&<button className="entry16" onClick={()=>jump(2)}><small>Привлечение · активации</small><b>Прогноз {Math.round(a.sent*.34)} → {v.active.length}</b><span>Из них новых — {v.fresh.length} →</span></button>}
 <p>{automatic.length?'По правилам агента — '+automatic.map(b=>names16[b.id].toLowerCase()).join(', ')+'.':'Действий без согласования не было.'} Согласовано управляющим — {approved.length}. Пропущено — {skipped.length}.</p>
 {x.records.clean?.status==='skipped'||x.records.desk?.status==='skipped'?<button onClick={()=>jump(3)}>Проверить непокрытые смены →</button>:<button onClick={()=>reveal('ledger')}>Проверить вклад и затраты →</button>}</section>}
 <section><div className="line16"><h2>{x.stage<1?'План на неделю':'Результаты агента'}</h2><small>28 декабря — 3 января</small></div>
 {tasks.map(b=>{const Icon=icons[b.id];return <div className="task16" key={b.id}><button onClick={()=>choose(b.id)}><Icon size={20}/><span><b>{b.title}</b><small>{b.status==='done'?(b.id==='catalog'?'Принято в Cowork':b.result):b.tool+' · L'+b.level+(b.cost?' · '+rub(b.cost):'')}</small></span><em className={b.status}>{b.status==='team'&&team?steps[stage(team.task)]:phase16[b.status]}</em></button><button aria-label={'Детали · '+b.title} onClick={()=>jump(b.tab)}><ChevronRight size={18}/></button></div>})}
 {review.length>1&&total<=a.balance&&owner&&!x.blocked&&<button className="bundle16" onClick={()=>send('batch')}>Согласовать вместе · {review.length} {review.length===5?'решений':'решения'} · {rub(total)}</button>}
 {!x.stage&&automatic.length>0&&<p>Уже в плане по правилам L3 — {automatic.map(b=>names16[b.id].toLowerCase()).join(' и ')}. Резерв по правилам — {rub(automatic.reduce((n,b)=>n+b.cost,0))}.</p>}
 {team&&<button onClick={()=>talk(tasks.find(z=>z.id==='catalog'),true)}>Открыть проверку в Cowork ↗</button>}</section>
 </>}
 {tab===1&&<Board16 {...view}/>}
 {tab===2&&<Guests16 {...view}/>}
 {tab===3&&<Service16 {...view}/>}
 </>}
 </div>
}
