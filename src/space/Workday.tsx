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
export function Today({stats,shift,hotel,g,nav,queue,items,write}:any){
 const a=estimate(g),busy=g.status!=='draft'
 const shiftRows=[[stats?.today.inhouse??26,'В отеле'],[stats?.today.arriving??8,'Заезды'],[stats?.today.leaving??4,'Выезды']]
 const actions=[
 [Inbox,queue.length?'Ответить гостям':'Заявки гостей',queue.length?queue.length+' ждут решения':'Нет ожидающих в демо',2],
 [Users,'Приглашения',shift?shift.next7.bookings+' броней на неделю · на паузе':'Рассылка на паузе',3],
 [BookOpen,'Каталог отеля',items.length+' записей · проверить цены',4],
 [ShieldCheck,'Полномочия',write?'Доступна запись в Demo PMS':'Проверить доступ к PMS',8]]
 return <><div className="vPair">
 <div className="vScenic"><img src={hotel} alt="Чепош Парк"/><div><span>{stats?'28 декабря 2026 · срез смены':'Демонстрационная смена'}</span><h2>Чепош Парк</h2></div>
 <div className="vShift">{shiftRows.map(([v,l])=><button key={l} onClick={()=>nav(3)}><b>{v}</b>{l}</button>)}<button aria-label="Открыть гостей" onClick={()=>nav(3)}><ArrowUpRight size={21}/></button></div></div>
 <div className="vBrief"><div className="bsBetween"><span><Sparkles size={18}/>Агент отеля</span><small>Симуляция</small></div>
 <h2>{queue.length?'Гости ждут ответа':busy?phases[g.status]:!g.connected?'Нужна сверка PMS':a.free+' свободных ночей'}</h2>
 <p>{queue.length?'В очереди заявок · '+queue.length+'. Начните с проверки неподтверждённых заказов.':busy?'Кампания № '+g.number+' · проверьте статус и ограничения показа.':!g.connected?'Проверьте синхронизацию, прежде чем менять тариф.':(g.days.length===7?'11–17':g.days.join(', '))+' января. Без акции ожидаем ещё '+a.organic+' проданных ночей. '+(a.net>0?'При скидке '+g.rate+'% прогноз прироста маржи — '+rub(a.net)+'.':'Сохраните прямой тариф и проверьте канал.')}</p>
 <div className="bsRow"><button className="bsPrimary" onClick={()=>nav(queue.length?2:busy?12:g.connected?11:8)}>{queue.length?'К заявкам':busy?'К кампании':g.connected?'Открыть шахматку':'Сверить остатки'}<ArrowRight size={16}/></button><button onClick={()=>nav(1)}>Обсудить</button></div></div>
 </div>
 <div className="vPair">{stats?<Trend {...{stats,nav}} compact/>:<div className="bsBox"><h2>Связать отель с PMS</h2><p>Проверьте, как поступают брони и меняется доступность услуг в демонстрационной системе.</p><button onClick={()=>nav(8)}>Проверить доступ</button></div>}
 <div className="bsBox vActions"><h2>На контроле</h2>{actions.map(([Icon,title,description,to]:any)=><button key={title} onClick={()=>nav(to)}><i><Icon size={19}/></i><span>{title}<small>{description}</small></span><ChevronRight size={16}/></button>)}</div></div></>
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
 const list=[...g.events.map((e:any)=>({...e,scope:'Продвижение',sub:'Кампания № '+e.id+' · прогноз '+rub(e.net),to:12})),...s.log.map((e:any)=>({...e,scope:'Отель',sub:e.ref,to:e.ref==='Меню'?4:2}))].sort((a,b)=>+new Date(b.time)-+new Date(a.time))
 const matches=list.filter(e=>filter==='Все'||filter===e.scope)
 return <div className="bsBox"><div className="bsBetween"><h2>Хронология</h2><div className="vChips">{['Все','Отель','Продвижение'].map(k=><button key={k} aria-pressed={k===filter} onClick={()=>set(k)}>{k}</button>)}</div></div>
 {matches.map((e,i)=><div className="vEvent" key={i}><Clock3 size={17}/><div><small>{new Date(e.time).toLocaleString('ru-RU')} · {e.scope}</small><b>{e.text}</b><small>{e.sub}</small></div></div>)}
 {!matches.length&&<p>В этом разделе пока нет действий. Начните с заказа гостя или расчёта кампании.</p>}<div className="bsRow"><button onClick={()=>nav(12)}>Открыть кампанию</button><button onClick={()=>nav(10)}>План гостя</button></div></div>
}
