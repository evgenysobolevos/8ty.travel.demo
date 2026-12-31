import React,{useState} from 'react'
import {step} from './state.mjs'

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
 <button onClick={()=>save({...s,mode:Math.min(2,s.mode),rights:Object.fromEntries(Object.entries(s.rights||{}).filter(([,v])=>v===1)),access:{},profile:{...s.profile,auto:false},log:[{time:new Date().toISOString(),text:'Автозаказы отеля и новые вызовы Connect остановлены',ref:'Полномочия'},...s.log]})}>Остановить автозаказы и отключить Connect</button>
 <small>Режим L1 сохраняется. Автоматические заказы переходят на ручную проверку. Текущие заявки и резервы останутся до сверки. Кампании управляются в «Привлечении».</small>
 </div>
}
export function Roles({s}:any){
 const [role,set]=useState('Сотрудник кухни')
 return <details><summary>Что доступно сотруднику</summary>
 <p>Предпросмотр ролей · демо. Для реального разграничения прав нужен сервер.</p>
 <div className="vChips">{['Сотрудник кухни','Ресепшен','Маркетолог','Управляющий'].map(v=><button key={v} aria-pressed={v===role} onClick={()=>set(v)}>{v}</button>)}</div>
 {role==='Сотрудник кухни'?<p>Только позиции меню и статус приготовления. Заказов в работе · {s.jobs.filter((j:any)=>j.group==='Меню'&&['queued','confirmed'].includes(j.status)).length}. Выписка и чаты гостей скрыты.</p>:role==='Ресепшен'?<p>Проживание, заявки и согласование условий. Нет доступа к банковской выписке и изменению лимитов.</p>:role==='Маркетолог'?<p>Видит агрегаты кампаний и доступные аудитории. Личные диалоги и финансы недоступны.</p>:<p>Управление правилами, доступом и бюджетом. Банковские документы подписывает уполномоченный человек.</p>}
 </details>
}
