import React,{useState} from 'react'
import {ArrowUpRight,ShieldCheck,Search,Compass,CloudSun,Car,Utensils,Globe} from 'lucide-react'
import {execute,net,verified,matches} from './market.mjs'
import {totals,labels} from './state.mjs'
import './market.css'
const fmt=(kop:number)=>(kop/100).toLocaleString('ru-RU',{minimumFractionDigits:2,maximumFractionDigits:2})+' ₽'
function useExecution(s:any,save:any){
 const [msg,set]=useState('')
 function act(a:any,action:string,ref?:string){
  try{
   const next=execute(s,action,a,ref||(action==='run'?'C-'+((s.calls?.length||0)+1):undefined))
   save(next)
   set(next===s?'Уже учтено':next.log[0].text)
  }catch(e:any){set(e.message)}
 }
 return {act,msg}
}
export function Market({s,save,catalog,nav,run}:any){
 const [q,query]=useState(''),[group,filter]=useState('Для отеля'),[stage,select]=useState(''),[id,pick]=useState('')
 const {act,msg}=useExecution(s,save)
 const modes=['Для отеля','Все','Подключены','Подборка','Спрос']
 const visible=catalog.filter((x:any)=>matches(x,q)&&(!stage||x.stage===stage)&&
 (group==='Все'||(group==='Подключены'?s.access?.[x.id]:group==='Подборка'?s.tools.includes(x.id):group==='Спрос'?s.unmet?.[x.id]:verified(x)||catalog.length<8)))
 const [count,expand]=useState(12)
 const pending=(s.calls||[]).filter((c:any)=>c.state==='held')
 const selected=catalog.find((x:any)=>x.id===id)
 const icon=(x:any)=>x.id.startsWith('05')?CloudSun:x.id.startsWith('07.06')?Car:x.id.startsWith('07.05')?Utensils:x.id.startsWith('10')?Compass:Globe
 return <section className="market" id="guestServices">
 <div className="bsBetween"><h2>Сервисы для гостей</h2><button onClick={()=>nav(6)}>Доступно {fmt(totals(s).available)} ↗</button></div>
 <p>{catalog.length} решений · тестовый доступ. Внешние вызовы и платежи отключены.</p>
 <div className="mkFind"><Search size={19}/><input aria-label="Поиск сервиса" placeholder="Услуга, компания или код" value={q} onChange={e=>{query(e.target.value);filter('Все');pick('');expand(12)}}/>
 <select value={stage} aria-label="Этап поездки" onChange={e=>{select(e.target.value);filter('Все');pick('')}}><option value="">Вся поездка</option>{Array.from(new Set<string>(catalog.map((x:any)=>x.stage))).map(t=><option key={t}>{t}</option>)}</select></div>
 <div className="vChips">{modes.map(m=><button key={m} aria-pressed={m===group} onClick={()=>{filter(m);pick('');query('');select('');expand(12)}}>{m}</button>)}<small>{visible.length}</small></div>
 {msg&&<p role="status">{msg}</p>}
 {pending.length>0&&<div id="connectPending" className="bsBox"><b>Ждут сверки · {pending.length}</b>{pending.map((r:any)=><div className="bsBetween" key={r.id}><button onClick={()=>pick(r.tool)}>{r.name} · {fmt(r.reserve)}</button><button onClick={()=>act(catalog.find((a:any)=>a.id===r.tool),'release',r.id)}>Снять резерв</button></div>)}</div>}
 {selected&&<div className="bsBox mkFocus">
 <div className="bsBetween"><small>{selected.id} · {selected.stage}</small><button onClick={()=>pick('')}>Закрыть</button></div>
 <h2>{selected.solution}</h2><p>{selected.goal} · {selected.candidates.join(' / ')}</p>
 <div className="mkNumbers"><div><small>За {selected.unit}</small><b>{fmt(selected.estimatedKop)}</b></div><div><small>Резерв</small><b>{selected.reserveKop!=null?fmt(selected.reserveKop):'Не согласован'}</b></div><div><small>100 обращений</small><b>{fmt(selected.estimatedKop*100)}</b></div></div>
 <p>{selected.level} · {selected.boundary||'Условия нужно проверить'}</p>
 <p>Признак выполнения — {selected.proof||'требуется подтверждение поставщика'}</p>
 <small>Кошелёк {selected.wallet} · {selected.ledger} · {verified(selected)?'Первый поставщик доступен в симуляторе':'До проверки подключение закрыто'}</small>
 <div className="bsRow">{verified(selected)?<>
 <button className="bsPrimary" onClick={()=>act(selected,s.access?.[id]?'off':'on')}>{s.access?.[id]?'Отключить':'Подключить в демо'}</button>
 {s.access?.[id]&&!pending.some((r:any)=>r.tool===id)&&<button onClick={()=>act(selected,'run')}>Проверить за {fmt(selected.estimatedKop)}</button>}
 </>:<button onClick={()=>act(selected,'need')}>Отметить спрос · {s.unmet?.[id]||0}</button>}
 <button onClick={()=>run('tool',{id})}>{s.tools.includes(id)?'Убрать из подборки':'В подборку'}</button></div>
 {pending.filter((r:any)=>r.tool===id).map((r:any)=><div key={r.id}><p>{r.id} · Бюджет зарезервирован. При отсутствии ответа проверьте статус перед повтором.</p><button onClick={()=>act(selected,'settle',r.id)}>Симулировать получение результата</button></div>)}
 {(s.calls||[]).filter((r:any)=>r.tool===id).slice(0,3).map((c:any)=><p key={c.id}>{c.id} · {c.state==='done'?c.proof+' · учтено '+fmt(c.cost):c.state==='held'?'В работе':'Отменено без списания'}</p>)}
 {s.unmet?.[id]>=3&&<p>Агент рекомендует проверить договор и доступность API. Запросов без решения · {s.unmet[id]}</p>}
 </div>}
 {!visible.length&&<p>Здесь пока нет решений. <button onClick={()=>{query('');select('');filter('Все')}}>Открыть весь каталог</button></p>}
 <div className="mkGrid">{visible.slice(0,count).map((a:any)=>{const Icon=icon(a);return <button className="mkTile" key={a.id} onClick={()=>{pick(a.id);document.getElementById('guestServices')?.scrollIntoView()}}>
 <span><Icon size={24}/>{s.access?.[a.id]?<ShieldCheck/>:<ArrowUpRight/>}</span>
 <b>{a.solution}</b><small>{a.candidates.join(' · ')}</small>
 <span>{a.level} · {fmt(a.estimatedKop)} <small>{s.access?.[a.id]?'Подключён':verified(a)?'Демо':'На проверке'}</small></span>
 </button>})}</div>
 {visible.length>count&&<button onClick={()=>expand(count+24)}>Показать ещё · {visible.length-count}</button>}
 </section>
}
export function Wallet({s,nav}:any){
 const t=totals(s),n=net(s)
 return <section className="bsBox market">
 <div className="bsBetween"><h2>Кошелёк агента</h2><button onClick={()=>nav(8)}>Изменить лимит ↗</button></div>
 <p>Демо · {fmt(s.budget)} бюджета на выполнение задач</p>
 <div className="mkNumbers"><div><small>Доступно</small><b>{fmt(t.available)}</b></div><div><small>В резерве</small><b>{fmt(t.held)}</b></div><div><small>Потрачено</small><b>{fmt(t.spent)}</b></div></div>
 <div className="mkBar"><i style={{width:100*t.spent/(s.budget||1)+'%'}}/><i style={{width:100*t.held/(s.budget||1)+'%'}}/></div>
 <h3>Вклад в маржу отеля · {fmt(n.hotel)}</h3>
 <p>Оплаченные и выполненные услуги {fmt(t.direct*100)} + вознаграждения {fmt(t.hotel*100)} − прямые расходы {fmt(n.expense*100)} − выполнение задач {fmt(t.spent)}.</p>
 <p>Комиссия 8ty по заказам партнёра · {fmt(n.platform)} до затрат платформы.</p>
 <details><summary>Журнал кошелька · {(s.entries||[]).length+s.jobs.length}</summary>
 {(s.entries||[]).map((r:any,i:number)=><div className="bsBetween" key={i}><small>{r.id} · {r.code==='reserve'?'Резерв':r.code==='release'?'Снятие резерва':r.code} · {new Date(r.time).toLocaleString('ru-RU')}</small><b>{fmt(r.delta)}</b></div>)}
 {s.jobs.map((j:any)=><div key={j.id} className="bsBetween"><small>{j.id} · {j.name} · {labels[j.status]}</small><b>−{fmt(j.cost)} {j.hold?' · резерв '+fmt(j.hold):''}</b></div>)}</details>
 <button onClick={()=>nav(5)}>К сервисам 8ty Connect ↗</button></section>
}
