import React,{useState} from 'react'
import {step} from './state.mjs'
import {net} from './market.mjs'
export function Authority({s,plans,mode,limit,budget,rights,allowed,closed,save}:any){
 const draft={...s,mode,limit:Number(limit),rights:Object.fromEntries(Object.entries(rights).filter(([,v])=>v)),budget:Math.round(Number(budget)*100)}
 function preview(a:any){
  try{
   const next=step(draft,{type:'request',id:a.ref,price:a.price,consent:true},{items:plans,allowed,closed})
   const j=next.jobs[0]
   const why=j.level===3?'Разрешено после согласия гостя':j.level===1?'Самостоятельное оформление':(draft.rights[a.ref]||mode)!==3?'Нужно подтверждение сотрудника':!a.auto?'Нет API для этой услуги':!allowed?'Проверьте бронь и право записи PMS':a.price>limit?'Выше лимита':'Ограничение каталога'
   return 'L'+j.level+' · '+why
  }catch(e:any){return e.message}
 }
 const active=Object.keys(s.access||{})
 return <div className="bsInset">
 <h3>Как сработают правила</h3><p>Проверка черновика без заказов и списаний.</p>
 {plans.map((a:any)=><div className="bsOrder" key={a.ref}><b>{a.name}</b><small>{preview(a)}</small></div>)}
 {!!active.length&&<p>Дополнительно подключены сервисы Connect · {active.length}. Их лимиты действуют отдельно.</p>}
 <button onClick={()=>save({...s,mode:2,rights:{},access:{},profile:{...s.profile,auto:false},log:[{time:new Date().toISOString(),text:'Автозаказы отеля и новые вызовы Connect остановлены',ref:'Полномочия'},...s.log]})}>Остановить автозаказы и отключить Connect</button>
 <small>Новые заказы перейдут сотруднику. Текущие заявки и резервы останутся до сверки. Кампании управляются в «Привлечении».</small>
 </div>
}
export function Audit({s,nav}:any){
 const [q,set]=useState('')
 const matches=s.log.filter((e:any)=>(e.text+' '+e.ref).toLowerCase().includes(q.trim().toLowerCase()))
 const n=net(s)
 return <div className="bsBox"><div className="bsBetween"><h2>Проверить действие</h2><button onClick={()=>nav(6)}>Маржа демо · {(n.hotel/100).toLocaleString('ru-RU')} ₽</button></div>
 <input type="search" aria-label="Поиск действия" placeholder="Номер задачи или действие" value={q} onChange={e=>set(e.target.value)}/>
 {matches.slice(0,6).map((e:any,i:number)=>{
 const job=s.jobs.find((j:any)=>j.id===e.ref),call=s.calls?.find((r:any)=>r.id===e.ref)
 const to=job?2:call?6:e.ref==='Техника'?7:e.ref==='Меню'?4:e.ref==='Финансы'?6:e.ref==='Полномочия'||e.text.startsWith('Правила')?8:5
 return <div className="bsOrder" key={i}><small>{new Date(e.time).toLocaleString('ru-RU')} · {e.ref}</small><div className="bsBetween"><b>{e.text}</b><button onClick={()=>nav(to)}>Проверить ↗</button></div>{(job||call)&&<button onClick={()=>set(e.ref)}>Вся цепочка · {e.ref}</button>}</div>
 })}
 {!matches.length&&<p>{q?'Измените запрос.':'Здесь появятся заказы и действия агента.'}</p>}</div>
}


export function Roles({s}:any){
 const [role,set]=useState('Сотрудник кухни')
 return <details><summary>Что доступно сотруднику</summary>
 <p>Предпросмотр ролей · демо. Для реального разграничения прав нужен сервер.</p>
 <div className="vChips">{['Сотрудник кухни','Ресепшен','Маркетолог','Управляющий'].map(v=><button key={v} aria-pressed={v===role} onClick={()=>set(v)}>{v}</button>)}</div>
 {role==='Сотрудник кухни'?<p>Только позиции меню и статус приготовления. Заказов в работе · {s.jobs.filter((j:any)=>j.group==='Меню'&&['queued','confirmed'].includes(j.status)).length}. Выписка и чаты гостей скрыты.</p>:role==='Ресепшен'?<p>Проживание, заявки и согласование условий. Нет доступа к банковской выписке и изменению лимитов.</p>:role==='Маркетолог'?<p>Видит агрегаты кампаний и доступные аудитории. Личные диалоги и финансы недоступны.</p>:<p>Управление правилами, доступом и бюджетом. Банковские документы подписывает уполномоченный человек.</p>}
 </details>
}
