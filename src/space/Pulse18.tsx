import {Outlook20} from './Director20'
import {Growth19,Strip19} from './Insight19'
import React,{useEffect,useRef,useState} from 'react'
import {ArrowRight,ArrowUp,ArrowUpRight,ChevronRight,Clock3,Check,Pause,LoaderCircle,SlidersHorizontal,BookOpen,Wallet,MoreHorizontal,X,CalendarDays,ChartNoAxesCombined,Users,History} from 'lucide-react'
import {rub,short,percent} from './control.mjs'
import {names} from './live17.mjs'
import {week18,question18} from './economy18.mjs'
import './pulse18.css'
const sign=(v:number)=>(v>0?'+':'')+rub(v)
const titles:any={План:'План на три недели',Диалог:'Управляющий и агент',Наблюдение:'Наблюдение',Эффект:'Динамика вклада',Меню:'Инструменты',Сделки:'Заказы и возвраты',Итог:'Экономика',Данные:'Источники',Правила:'Управление',Сброс:'Новая смена',Connect:'Сервисы',Журнал:'История'}
export function Sheet18({panel,close,back,children}:any){
 const ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{
  const el=ref.current!,previous=document.body.style.overflow
  el.showModal();document.body.style.overflow='hidden'
  return ()=>{el.close();document.body.style.overflow=previous}
 },[])
 useEffect(()=>{if(ref.current)ref.current.scrollTop=0},[panel])
 return <dialog className="drawer18" aria-label={names[panel]||titles[panel]} ref={ref} onCancel={e=>{e.preventDefault();close()}} onClick={e=>{if(e.target===ref.current&&e.clientX<ref.current!.getBoundingClientRect().left)close()}}>
 <div className="rail18">{back?<button onClick={back}>← Назад</button>:<span>8ty · {titles[panel]||'Решение агента'}</span>}<button aria-label="Закрыть" onClick={close}><X size={20}/></button></div>
 <div className="sheetbody18">{children}</div></dialog>
}
export function Top18({tab,select,tabs,open,paused,z,expand,expanded}:any){
 return <><div className="heading18"><div><h1>Операции</h1><span className="stamp18"><i className={paused?'hold18':''}/>{paused?'На паузе':'Агент на смене'} · демо</span></div>
 <div className="actions18"><button onClick={()=>open('Данные')}><CalendarDays size={16}/>28 дек — 3 янв</button><button onClick={()=>open('Правила')}><SlidersHorizontal size={16}/>Правила</button><button aria-label="Действия смены" onClick={()=>open('Меню')}><MoreHorizontal size={19}/></button></div></div>
 <div className="nav13">{tabs.map((t:string,i:number)=><button key={i} aria-pressed={tab===i} onClick={()=>{select(i);if(expanded==='guide')setTimeout(()=>document.getElementById("more18")?.scrollIntoView(),30)}}>{t}</button>)}</div></>
}
export function Pulse18({director,m,z,open,jump,talk,first,paused,photo,shift,team,entry,needsHelp,focus,setFocus,expand}:any){
 const {a,v,pending,waiting,done,tasks}=m,days=week18(m)
 const [filter,choose]=useState(0),[metric,mode]=useState(0),[draft,type]=useState(''),[asked,ask]=useState('')
 const day=days[focus]||days.reduce((p,d)=>p.gap>=d.gap?p:d)
 const auto=done.filter(t=>z.records[t.id].actor==='agent')
 const active=waiting[0]||first||tasks.find(t=>t.status==='team'||(needsHelp&&t.id==='support'))
 const busy=waiting.length>0,offer=active?.id==='offer'&&active.status==='new'
 const [answer,link]=question18(asked,m,days,z)
 const next=paused?'Правила':active?.id||'Итог'
 const events=z.history.filter((e:any)=>!e.text.startsWith('L3 · резерв')||z.records[e.id]?.status==='reserved')
 const queue=[...waiting,...pending,...tasks.filter(t=>t.status==='team'),...done.slice().sort((x,y)=>z.records[y.id].at-z.records[x.id].at),...tasks.filter(t=>t.status==='skipped')]
 const maxGross=Math.max(...days.map(d=>d.gross),1),maxShifts=Math.max(...days.map(d=>d.minutes+d.desk),1)
 const askAgent=(q:string)=>{
  if(director.p&&director.owner&&(/январ|премьер|на неделю|на две|кампани|без робот|план на|следующ|бюджет.*тыс|научил/i.test(q)||!question18(q,m,days,z)[1])){
   open('Диалог');director.ask(q,!!director.bridge)
  }else ask(q)
 }
 const label=['Загрузка','Оборот','Команда']
 return <>
 <section className="brief18"><div className="copy18">
 <div className="identity18"><i className="cwOrb"/>8ty <span>·</span> {paused?'ожидаю':busy?'выполняю':first?'рекомендация':'итоги смены'}</div>
 <h2 aria-live="polite">{paused?'Исполнение приостановлено':busy?names[active.id]:first?.stop|| (offer?'Продления могут принести '+rub(first.value):first?.title||(needsHelp?'Проверить замену робота':active?'Жду ответа команды':'Все решения приняты'))}</h2>
 <p>{paused?'Резервы сохранены. До возобновления никаких списаний.':busy?'Проверяю подтверждение исполнителя. Результат появится в ленте.':first?.stop?'Проверил ограничения. Откройте решение, чтобы сравнить варианты.':offer?'Свободных ночей сразу после выезда — '+a.t.open.length+''+(Number.isInteger(z.day)?' на '+short(days[z.day].date):'')+'. Скидка '+z.rate+'%, ожидаю продлений — '+a.offer.nights+'. Учёл затраты и обычный спрос.':first?.text||(active?'Откройте поручение и проверьте статус.':'За неделю вклад отелю в модели составил '+rub(m.net)+'. Можно разобрать каждую операцию.')}</p>
 <div className="buttons18"><button className="primary16" onClick={()=>open(next)}>{paused?'Проверить правила':busy?'Проверить исполнение':first?'Проверить решение':active?'Проверить задачу':'Разобрать результат'} <ArrowRight size={17}/></button>
 {active&&<button onClick={()=>talk(active)}>Обсудить в Cowork <ArrowUpRight size={15}/></button>}</div></div>
 <div className="land18" style={{backgroundImage:'url("'+(first?.id==='reach'?photo.breakfast:photo.barnhouse)+'")'}}><span>Чепош Парк · Алтай</span></div>
 <div className="ask18">{asked&&<div aria-live="polite"><b>{asked}</b><p>{answer}</p>{link?<button onClick={()=>open(link)}>Открыть расчёт →</button>:<button onClick={()=>talk(active||tasks[0],false,asked)}>Передать вопрос в Cowork ↗</button>}<button onClick={()=>ask('')}>Скрыть</button></div>}
 <form onSubmit={e=>{e.preventDefault();if(draft.trim()){askAgent(draft.trim());type('')}}}><input aria-label="Спросить агента" placeholder="Спросить 8ty о смене…" value={draft} onChange={e=>type(e.target.value)} maxLength={300}/>
 {!draft&&['Что при спросе 32%?','Что пересмотрел?'].map(l=><button type="button" key={l} onClick={()=>ask(l)}>{l}</button>)}<button aria-label="Задать вопрос" disabled={!draft.trim()} type="submit"><ArrowUp size={18}/></button></form></div>
 </section>
 <Outlook20 d={director} open={open}/>
 <div className="grid18"><div className="left18">
 <section className="cash18"><div className="line16"><h2>Вклад агента</h2><button onClick={()=>open('Итог')}>Расчёт <ChevronRight size={15}/></button></div>
 <div className="value18">{sign(m.net)} <small>модель недели</small></div>
 <Growth19 {...{z,open}}/><div className="split18">{[m.saving,v.lift,m.direct].map((n,i)=><i key={i} style={{flex:Math.abs(n)||0}}/>)}</div>
 {[['Экономия на ресурсах',m.saving,'Итог'],['Продления',v.lift,'offer'],['Приглашения в 8ty',m.direct,'reach']].map(([l,n,k]:any,i)=><button key={k} className="cashrow18" onClick={()=>open(k)}><i/>{l}<b>{i&&z.records[k]?.status!=='done'?'Не учтено':sign(n)}</b><ChevronRight size={14}/></button>)}
 <div className="pocket18"><button onClick={()=>open('Итог')}><Wallet size={17}/>Доступно {rub(a.balance)}</button><button onClick={()=>open('Правила')}>Автономно · {auto.length+m.linen.orders.filter(r=>r.actor==='agent').length} из {done.length+m.linen.orders.length}</button></div>
 </section>
 <section className="week18"><div className="line16"><h2>Отель за неделю</h2><button onClick={()=>open('Данные')}>Источники</button></div>
 <p>{shift.next7.bookings} броней · {shift.previous7.bookings} за прошлую неделю</p>
 <div className="pills16">{label.map((l,i)=><button key={l} aria-pressed={metric===i} onClick={()=>mode(i)}>{l}</button>)}</div>
 <div className="chart18">{days.map(d=><button key={d.i} aria-label={'День '+short(d.date)} aria-pressed={d.i===day.i} onClick={()=>setFocus(d.i)}>
 <b>{metric===0?Math.round(d.occupied/d.capacity*100)+'%':metric===1?Math.round(d.gross/1000)+'к':Math.round((d.minutes+d.desk)/60)+'ч'}</b>
 <i><em style={{height:100*(metric===0?d.gap/d.capacity:metric===1?0:d.desk/maxShifts)+'%'}}/><span style={{height:100*(metric===0?d.occupied/d.capacity:metric===1?d.gross/maxGross:d.minutes/maxShifts)+'%'}}/></i><small>{short(d.date)}</small></button>)}</div>
 <small>{['Синим — занято, мятным — можно продлить','Тарифная стоимость занятых ночей, тыс. ₽','Синим — уборка, мятным — стойка'][metric]} · модель</small>
 <div className="focus18"><b>{short(day.date)} · {day.occupied} из {day.capacity} номеров</b>
 <p>{metric===0?'Можно продлить — '+day.gap+' · заезды — '+day.arrivals+' · уборки — '+day.turns:metric===1?rub(day.gross)+' по тарифам · продления — '+day.extra:day.minutes+' мин уборки · '+day.desk+' мин стойки · ≈ '+day.breakfast+' завтраков'}</p>
 <button onClick={()=>jump(metric===2?3:1)}>{metric===2?'Открыть график':'Открыть шахматку'} →</button>{!!day.gap&&z.records.offer==null&&<button onClick={()=>open('offer')}>Настроить акцию →</button>}</div>
 </section></div>
 <section className="feed18"><div className="line16"><h2>Лента агента</h2><button onClick={()=>open('Журнал')} aria-label="Весь журнал"><History size={19}/></button></div>
 <Strip19 {...{z,m,open,paused}}/><div className="pills16">{['Все','Решить · '+pending.length,'События'].map((l,i)=><button key={i} aria-pressed={i===filter} onClick={()=>choose(i)}>{l}</button>)}</div>
 {filter!==1&&events.length>0&&<div className="stream18" aria-live="polite">{events.slice(0,filter===2?30:1).map(e=><button key={e.seq} onClick={()=>open(names[e.id]?e.id:'Наблюдение')}><i/><span><b>{names[e.id]||'Агент'}</b><small>{e.text}</small></span><time>{new Date(e.now).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</time></button>)}</div>}
 {filter!==2&&(filter===1?pending:queue).map(entry)}
 {filter===1&&!pending.length&&<p>Все решения приняты.</p>}
 <button onClick={()=>open('Connect')}>Сервисы 8ty Connect →</button>
 </section></div>
 </>
}
