import {net} from './market.mjs'
import React,{useEffect,useRef,useState} from 'react'
import {ArrowUpRight,ChevronRight,Clock3,Inbox,Search,Sparkles,Users,BookOpen,ShieldCheck,ArrowRight} from 'lucide-react'
import {estimate,phases} from './growth.mjs'
const num=(n:number)=>n.toLocaleString('ru-RU')
const rub=(n:number)=>num(n)+' ₽'
const label=(r:any)=>new Date(r.fromDate.slice(0,10)+'T12:00:00').toLocaleDateString('ru-RU',{day:'numeric',month:'short'}).replace('.','')
export function Trend({stats,nav,axis='arrival',selected,select,compact=false}:any){
 const [chosen,pick]=useState('2026-W52')
 const series=stats[axis].filter((r:any)=>r.fromDate)
 const rows=compact?series.filter((r:any)=>r.week<='2026-W52').slice(-8):series
 const max=Math.max(...rows.map((r:any)=>Math.max(r.totalRub,r.paidRub)))
 const row=series.find((r:any)=>r.week===(selected||chosen))||rows.at(-1)
 return <div className={'vTrend '+(compact?'bsBox':'')}>
  {compact&&<div className="bsBetween"><h2>Брони по заезду</h2><button aria-label="Открыть продажи" onClick={()=>nav(14)}><ArrowUpRight size={18}/></button></div>}
  <div className="vChartTitle">{!compact&&selected&&!series.some((r:any)=>r.week===selected)?<small>Выбран сводный период вне недельного графика. Сумма указана под графиком.</small>:<><b>{rub(row.totalRub)}</b><small>{label(row)} · {row.bookings} броней</small></>}</div>
  <div className="vGraph">{rows.map((r:any,i:number)=><button key={r.week} aria-label={r.week} title={label(r)+' · '+rub(r.totalRub)} aria-pressed={row===r} onClick={()=>{pick(r.week);select?.(r.week)}}>
   <span><i style={{height:100*r.totalRub/max+'%'}}/><i style={{height:100*r.paidRub/max+'%'}}/></span>
   <small>{compact?label(r):i%4===0?label(r):''}</small></button>)}</div>
  <div className="vLegend"><span>Брони</span><span>Оплаты</span><small>PMS · 27.12.26</small></div>
  {compact&&<small>Данные за ноябрь и начало декабря неполные. Отмены не поступали.</small>}
 </div>
}
export function Switcher({pages,nav,close,items,openItem}:any){
 const [q,set]=useState(''),ref=useRef<HTMLDialogElement>(null)
 useEffect(()=>{const el=ref.current!;el.showModal();return ()=>el.close()},[])
 const matches=(a:string)=>a.toLowerCase().includes(q.trim().toLowerCase())
 const results=pages.map(([label,Icon]:any,i:number)=>({label,Icon,go:()=>nav(i)})).filter((a:any)=>matches(a.label))
 if(q.trim())results.push(...items.filter((a:any)=>matches(a.name+' '+a.group)).slice(0,8).map((a:any)=>({label:a.name+' · '+a.group,Icon:BookOpen,go:()=>openItem(a)})))
 return <dialog ref={ref} className="vFinder" onCancel={close} onClick={e=>{if(e.target===ref.current)close()}}><div><div className="vQuery"><Search/><input autoFocus aria-label="Найти раздел или услугу" value={q} placeholder="Раздел или услуга отеля" onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&results.length){close();results[0].go()}}}/><button onClick={close}>Esc</button></div>
 {results.map(({label,Icon,go}:any,i:number)=><button key={i} onClick={()=>{close();go()}}><Icon size={19}/>{label}<ChevronRight size={15}/></button>)}{!results.length&&<p>Нет совпадений</p>}</div></dialog>
}
export function HotelProfile({items,photos,account,go,choose,group}:any){
 const groups=Array.from(new Set<string>(items.map((a:any)=>a.group)))
 const [slide,show]=useState(0)
 const labels=['Территория','Номера','Ресторан','Отдых']
 const facts=account.hotel.facts||[]
 return <><div className="vProfile bsBox"><div><img src={photos[slide]} alt={labels[slide]}/><div>{photos.map((p:string,i:number)=><button key={i} aria-pressed={i===slide} onClick={()=>show(i)}>{labels[i]}</button>)}</div></div><div><small>Цифровой двойник</small><h2>Чепош Парк</h2>
 <p>{facts.find((f:any)=>f.key==='category')?.value}</p><div className="opRows"><div>Фактов из профиля<b>{facts.length}</b></div><div>С ценой<b>{items.filter((x:any)=>x.price).length} из {items.length}</b></div><div>Обложки на проверку<b>{items.filter((x:any)=>x.mediaCheck==='failed').length}</b></div></div><button onClick={()=>go('Hotel')}>Сведения и источники <ArrowUpRight size={16}/></button></div></div>
 <div className="vChips">{['',...groups].map(k=><button key={k} aria-pressed={k===group} onClick={()=>choose(k)}>{k||'Все'} <small>{k?items.filter((a:any)=>a.group===k).length:items.length}</small></button>)}</div></>
}
export function Timeline({s,g,nav}:any){
 const [filter,set]=useState('Все')
 const list=[...g.events.map((e:any)=>({...e,text:e.stay?e.text.replace('Эффект не измерен','Сохранена учебная сверка'):e.text,scope:'Продвижение',sub:'Кампания № '+e.id+' · прогноз '+rub(e.net)+(e.stay?' · Учебная сверка '+rub(e.stay.net)+' · отклонение '+rub(e.stay.delta)+' · '+new Date(e.stay.time).toLocaleString('ru-RU'):''),to:12})),...s.log.map((e:any)=>({...e,scope:['Привлечение','Тарифы'].includes(e.ref)?'Продвижение':'Отель',sub:e.ref,to:e.ref==='Меню'?4:2}))].sort((a,b)=>+new Date(b.time)-+new Date(a.time))
 const [q,query]=useState('')
 const matches=list.filter(e=>(filter==='Все'||filter===e.scope)&&(/^[CT]-\d+$/i.test(q.trim())?e.ref===q.trim().toUpperCase():[e.ref,e.text,e.sub].join(' ').toLowerCase().includes(q.trim().toLowerCase())))
 function target(e:any){
   if(e.scope==='Продвижение'||e.ref==='Привлечение')return 12
   if(e.ref==='Тарифы')return 14
   if(e.ref==='Закупка')return 13
   if(e.text.startsWith('Смена ·')||e.ref==='Операции')return 11
   if(e.text.startsWith('Гости ·'))return 3
   if(e.ref==='Техника')return 7
   if(e.ref==='Меню')return 4
   if(e.ref==='Финансы'||e.ref==='Сверка'||s.calls?.some((c:any)=>c.id===e.ref))return 6
   if(e.ref==='Полномочия'||e.text.startsWith('Правила'))return 8
   if(s.jobs.some((j:any)=>j.id===e.ref))return 2
   if(e.ref==='Cowork')return 1
   return 5
 }
 return <div className="bsBox"><div className="bsBetween"><h2>Хронология</h2><div className="vChips">{['Все','Отель','Продвижение'].map(k=><button key={k} aria-pressed={k===filter} onClick={()=>set(k)}>{k}</button>)}</div></div>
 <div className="bsRow"><input type="search" aria-label="Поиск действия" placeholder="Номер задачи или действие" value={q} onChange={e=>query(e.target.value)}/><button onClick={()=>nav(6)}>Маржа демо · {(net(s).hotel/100).toLocaleString('ru-RU')} ₽</button></div>
 {matches.map((e,i)=><div className="vEvent" key={i}><Clock3 size={17}/><div><small>{new Date(e.time).toLocaleString('ru-RU')} · {e.scope}</small><b>{e.text}</b><small>{e.sub}</small><div className="bsRow"><button onClick={()=>nav(target(e))}>Проверить ↗</button>{/^[CT]-\d+$/.test(e.ref)&&<button onClick={()=>query(e.ref)}>Вся цепочка · {e.ref}</button>}</div></div></div>)}
 {!matches.length&&<p>{q?'Измените запрос или фильтр.':'В этом разделе пока нет действий.'}</p>}<div className="bsRow"><button onClick={()=>nav(12)}>Открыть кампанию</button><button onClick={()=>nav(10)}>План гостя</button></div></div>
}
