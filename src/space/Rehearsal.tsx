import React,{useEffect,useState,useMemo} from 'react'
import {Moon,Check,ChevronRight,ArrowLeft,Pause,Play,ArrowRight,Clock3,Download,RotateCcw} from 'lucide-react'
import {initial,night,report,requests,apply,eligible,reason} from './rehearsal.mjs'
import {weekDays,lines as rooms,stock} from './growth.mjs'
import {rub} from './shift.mjs'
import './rehearsal.css'
export function Night({open,session}:any){
 const v=report()
 return <button className="night12" onClick={open}>
 <i><Moon size={19}/></i><span><b>Ночная смена <em>Симуляция</em></b>
 <small>{session?.step?'Продолжить · подтверждено '+session.done.length+' из 5':'Маржа '+rub(v.income-v.cost)+' · экономия '+rub(v.saved)}</small></span><ChevronRight size={17}/></button>
}

export function Rehearsal({ctx,back}:any){
 const {s,save}=ctx
 const state=useMemo(()=>s.rehearsal||initial(),[s.rehearsal])
 const [run,setRun]=useState(false),[confirm,ask]=useState(''),[selected,pick]=useState('A1')
 const [text,write]=useState(''),[reply,say]=useState('')
 const v=report(),ready=eligible(state),complete=state.step===3
 const amount=state.done.reduce((a:number,r:any)=>a+r.price,0)
 const chosen=requests.find(r=>r.id===selected)!
 const act=(event:string,key?:any)=>{
  const next=apply(state,event,key)
  if(next!==state)save({...s,rehearsal:next})
  if(event==='approve'||event==='tick')pick(eligible(next)[0]?.id||selected)
  if(event==='auto')setRun(true)
  else if(event!=='next'&&event!=='tick'||event==='next'&&next.step===3||event==='tick'&&next.level!==3)setRun(false)
  ask('');say('')
 }
 useEffect(()=>{
  if(!run)return
  const pause=()=>{if(document.hidden)setRun(false)}
  document.addEventListener('visibilitychange',pause)
  const timer=setTimeout(()=>{if(document.hidden){setRun(false);return}if(!complete)act('next');else if(state.level===3&&ready[0])act('tick',ready[0].id);else setRun(false)},complete?3600:1800)
  return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',pause)}
 },[state,run])
 const describe=(r:any)=>reason(state,r)||'Можно подтвердить'
 const submit=()=>{
  const q=text.trim().toLowerCase()
  if(!q)return
  write('')
  const n=q.replace(/(\d)\s+(?=\d)/g,'$1').match(/\d+/)
  if(/отзов|отмен.*правил|отключи/.test(q)){act('revoke');setRun(false);say('Автоматическое выполнение отключено. Подтверждённые заявки сохранены.')}
  else if(/стоп|пауз|останов/.test(q)){setRun(false);say('Поставил работу на паузу.')}
  else if(/лимит|до \d/.test(q)&&n&&+n[0]<=3000&&!q.includes('-')){act('cap',+n[0]);say('Лимит на заявку · '+rub(+n[0])+'. Право на исполнение требует отдельного согласования.')}
  else if(/сколько|денег|доход|эконом/.test(q))say('За ночь в модели '+rub(v.net)+' с учётом затрат. Утром подтверждено '+rub(amount)+'. Оплат по утренним заявкам нет.')
  else if(n&&requests.some(r=>r.room===+n[0])){const r=requests.find(r=>r.room===+n[0])!;pick(r.id);say('Номер '+r.room+' · '+describe(r)+'. '+rub(r.price)+'.')}
  else if(/почему|исключ|мешает/.test(q))say(requests.filter(r=>reason(state,r)&&!state.done.some((d:any)=>d.id===r.id)).map(r=>r.room+' · '+reason(state,r)).join(' • ')||'Нет исключений.')
  else say('Можно спросить «Почему 208?», «Сколько заработали?», задать «Лимит 1800» или сказать «Стоп». Подтверждение доступно только кнопкой.')
 }
 const exportText=['Симуляция · Чепош Парк','Ночная смена · '+rub(v.net),...night.map(a=>a.at+' '+a.proof),'Утро · согласовано '+rub(amount)+' · не оплачено',...requests.map(r=>r.id+' · '+r.room+' · '+rub(r.price)+' · '+describe(r)),...state.log.map((a:any)=>new Date(a.time).toLocaleString('ru-RU')+' '+a.msg)].join('\n')
 return <div className="live12">
 <header><button onClick={back}><ArrowLeft size={17}/>Брифинг</button><span>Симуляция · без записи в PMS</span></header>
 <div className="split12"><section>
 <div className="identity12"><i className="cwOrb"/>8ty · Чепош Парк</div>
 <h1>Итоги ночной смены</h1>
 <div className="total12"><b>+{rub(v.net)}</b><span>Эффект в модели</span></div>
 <p>Апгрейд принёс {rub(v.income-v.cost)} маржи. Сэкономили {rub(v.saved)} на подрядчике. Остановил повторный заказ и исключил его из расчёта.</p>
 <details><summary>Посмотреть три события</summary>{night.map(r=><p key={r.at}><b>{r.at} · {r.name}</b><br/>{r.proof}</p>)}</details>
 <hr/>
 <h2>Пять ранних заездов</h2>
 <p>{complete?'Проверил готовность номеров, согласие гостей и цены. '+(state.done.length?'Подтверждения и оплаты учитываю отдельно.':'Жду вашего решения.'):'Проверю готовность номеров, согласие гостей и цену. До вашего разрешения ничего не подтвержу.'}</p>
 <div className="track12" aria-live="polite">
 {['Заявки на утро','Готовность и согласие','Лимит на заявку'].map((l,i)=><div key={l} className={state.step>i?'passed':state.step===i&&run?'running':''}><i>{state.step>i?<Check size={14}/>:i+1}</i><span>{l}</span><b>{state.step>i?[requests.length+' заявок',requests.filter(r=>r.ready&&r.consent&&!state.blocked.includes(r.id)).length+' из 5',rub(state.cap)][i]:state.step===i&&run?'Проверяю…':'—'}</b></div>)}
 </div>
 {!complete?<div className="actions12"><button className="go12" onClick={()=>setRun(!run)}>{run?<Pause/>:<Play/>}{run?'Пауза':state.step?'Продолжить':'Начать проверку'}</button><button onClick={()=>{setRun(false);act('next')}}>Следующий шаг</button></div>:<>
 <div className="status12" role="status"><b>{state.level===1?'L1 · рекомендации':state.level===2?'L2 · с вашим подтверждением':run?'L3 · выполняю по правилу':'L3 · на паузе'}</b>
 <p>{ready.length?'Под условия подходят ещё '+ready.length+' из 5. '+(state.level===3?'Следующая заявка · '+ready[0].id:state.level===2?'Выберите заявку в реестре.':'Выберите, что разрешить агенту.'):'Все подходящие заявки обработаны. Исключения оставил для стойки.'}</p>
 <div className="actions12">
 {state.level===1&&ready.length>0&&<button className="go12" onClick={()=>{act('delegate');pick(ready[0].id)}}>Перейти к согласованию</button>}
 {state.level===2&&<><button className="go12" disabled={!!reason(state,chosen)} onClick={()=>act('approve',chosen.id)}>Подтвердить {chosen.id} · {rub(chosen.price)}</button>{state.done.length>0&&<button onClick={()=>ask('auto')}>Настроить L3</button>}</>}
 {state.level===3&&<button className="go12" onClick={()=>setRun(!run)}>{run?'Пауза':'Продолжить'}</button>}
 {state.level>1&&<button onClick={()=>act('revoke')}>Отозвать права</button>}
 </div>
 {confirm==='auto'&&<div className="grant12"><b>Только оставшиеся заявки этой смены</b><p>Гость согласился, номер готов, цена до {rub(state.cap)}. Без списания денег. Сейчас подходят {ready.map(r=>r.id).join(', ')}. При смене условий право отзывается.</p><button className="go12" onClick={()=>act('auto')}>Разрешить L3 в демо</button> <button onClick={()=>ask('')}>Отмена</button></div>}
 </div></>}
 {state.log.length>0&&<small className="latest12">{state.log[0].msg}</small>}
 <form onSubmit={e=>{e.preventDefault();submit()}}><input aria-label="Уточнение агенту" placeholder="Например, почему 208?" value={text} onChange={e=>write(e.target.value)}/><button aria-label="Уточнить"><ArrowRight/></button></form>
 {reply&&<p role="status">{reply}</p>}
 </section><section>
 <div className="identity12"><Clock3 size={18}/>Утро · учебная смена</div><h2>Реестр заездов</h2>
 <p>Выберите строку, чтобы проверить условия или изменить готовность номера.</p>
 <div className="register12">{requests.map(r=><button key={r.id} aria-pressed={selected===r.id} onClick={()=>pick(r.id)}><span><b>{r.id} · № {r.room}</b>　{r.time}<small>{state.step<2?'Ожидает проверки':state.step===2&&!state.blocked.includes(r.id)&&r.ready&&r.consent?'Ждёт сверки с лимитом':describe(r)}</small></span><b>{rub(r.price)}</b></button>)}</div>
 <div className="rule12"><label>Лимит на заявку <b>{rub(state.cap)}</b><input type="range" min="0" max="3000" step="1" value={state.cap} onChange={e=>act('cap',+e.target.value)}/></label>
 <small>Изменение условий сбрасывает права до L1.</small>
 {chosen.ready&&!state.done.some((d:any)=>d.id===chosen.id)&&<button onClick={()=>act('room',chosen.id)}>{state.blocked.includes(chosen.id)?'Подтвердить готовность':'Задержать уборку'} · № {chosen.room}</button>}
 </div>
 <div className="receipt12"><span>Подтверждено · {state.done.length} из 5</span><b>{rub(amount)}</b></div><small>Без оплаты. В итоги ночи и кассу отеля не входит.</small>
 <details><summary>История действий · {state.log.length}</summary>{state.log.map((r:any,i:number)=><p key={i}>{new Date(r.time).toLocaleTimeString('ru-RU')} · {r.msg}</p>)}</details>
 <div className="actions12"><a download="8ty-shift-demo.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(exportText)}><Download size={15}/> Отчёт</a><button onClick={()=>{setRun(false);ask('reset')}}><RotateCcw size={15}/>Начать заново</button></div>
 {confirm==='reset'&&<div className="grant12"><p>Очистить только учебную смену?</p><button onClick={()=>{save({...s,rehearsal:initial()});pick('A1');ask('');say('')}}>Сбросить демо</button><button onClick={()=>ask('')}>Отмена</button></div>}
 </section></div></div>
}

export function Inventory({plan,g,change}:any){
 const dates=weekDays(g.days[0])
 const [selected,set]=useState([g.units?.[0]||'101',g.days[0]])
 const days=plan.days?.filter((d:number)=>g.days.includes(d)).length?plan.days.filter((d:number)=>g.days.includes(d)):g.days
 const labels:any={B:'Занято',F:'Свободно',H:'Резерв',X:'Ремонт'}
 const room=String(selected[0]),day=Number(selected[1])
 const a=stock(days,g.units)
 return <details className="board12"><summary>Шахматка · {a.free} свободно из {a.fund}</summary>
 <p>Выберите даты в верхней строке. Нажмите на ячейку, чтобы узнать статус номера.</p>
 <div><span>№</span>{dates.map(d=><button key={d} disabled={!g.days.includes(d)||days.length===1&&days.includes(d)} aria-pressed={days.includes(d)} onClick={()=>change({days:days.includes(d)?days.filter((x:number)=>x!==d):[...days,d].sort((a,b)=>a-b)})}>{d}</button>)}
 {Object.entries(rooms).filter(([id])=>!g.units||g.units.includes(id)).map(([id,line])=><React.Fragment key={id}><span>{id}</span>{dates.map(d=><button className={'cell12 c'+line[d-11]} key={d} aria-label={id+' · '+d+' января · '+labels[line[d-11]]} aria-pressed={day===d&&room===id} onClick={()=>set([id,d])}>{({F:'+',B:'●',X:'×',H:'◷'} as any)[line[d-11]]}</button>)}</React.Fragment>)}</div>
 <p aria-live="polite">№ {room} · {day} января · {labels[(rooms as any)[room][day-11]]}</p>
 <button onClick={()=>change({days:g.days})}>Вернуть даты кампании</button></details>
}
