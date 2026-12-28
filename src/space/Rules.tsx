import React,{useState} from 'react'
import {resolveAction} from './decisions.mjs'
import {estimate} from './growth.mjs'
import {steps,stage} from './shift.mjs'
import {rub,short} from './control.mjs'
export function Rules({ctx}:any){
 const {g,p,o,s,persist,save,nav,discuss,m}=ctx
 const a=estimate(g)
 const [selected,choose]=useState(0)
 const specs=[
 ['staff','Смена','Администратор','Проверить окна размещения на пик '+(p.max?short(p.max.date):'—')+' · броней '+(p.max?.count??'—')],
 ['invite','Приглашения','Ресепшен','Проверить доступные контакты и согласия. Расчётный охват '+m.sent+'. Бюджет '+rub(m.fee)],
 ['campaign','Продвижение','Управляющий','Проверить перед согласованием · скидка '+g.rate+'%, бюджет '+rub(a.spend)+', прогноз '+rub(a.net)],
 ['service','Допродажи','Консьерж','Сверить тариф и занятость SPA перед предложением. Занято ночей · '+a.sold],
 ['food','Закупки','Кухня','Проверить склад, тарифы и число гостей. Пиковое число заездов · '+(p.max?.count??'—')],
 ['robot','Техника','Хаускипинг','Сверить график робота и готовность маршрута · '+a.visits+' уборок']
 ]
 const [k,label,owner,body]=specs[selected],plan=['robot','service','campaign'].includes(k)
 const level=o.rules?.[k]||1,issues=resolveAction(ctx,k,level)
 const key=JSON.stringify([k,plan?[g.number,g.version,g.days,g.units]:[p.from,p.to,o.workload,k==='invite'?ctx.reach:null],body])
 const task=s.cases?.find((x:any)=>x.id===o.decisions?.[key]?.id)
 const change=(l:number)=>persist({approval:null,rules:{...o.rules,[k]:l}},label+' · L'+l+' · учебный режим')
 const run=()=>discuss(label,body+'. Проверка в демо. Без внешнего исполнения.',plan,{owner,key})
 return <section className="sheet13" id="op-rules"><div className="line13"><h2>Поручения агента</h2><button onClick={()=>nav(8)}>Полномочия ↗</button></div>
 <p>Проверка правил в демо. Агент может создать локальную задачу. Для покупки, запуска рекламы и связи с гостем действуют отдельные разрешения.</p>
 <div className="layer13">{specs.map(([id,n],i)=><button key={id} onClick={()=>choose(i)} aria-pressed={selected===i}>{n} · L{o.rules?.[id]||1}</button>)}</div>
 <div className="focus13"><b>{owner} · {plan?'Учебный фонд, январь':p.scope}</b><span>{body}</span></div>
 <div className="line13"><div className="segment13">{['L1 · совет','L2 · с согласия','L3 · по правилу'].map((l,i)=><button key={l} disabled={i===2&&g.role!=='owner'} aria-pressed={level===i+1} onClick={()=>change(i+1)}>{l}</button>)}</div>
 {task?<button onClick={()=>{save({...s,currentCase:task.id});nav(1)}}>{steps[stage(task.task)]} · Cowork →</button>:level===1?<button onClick={()=>discuss(label,body,plan)}>Обсудить</button>:issues.length?<small>{issues.join(' · ')}</small>:level===2&&o.approval!==key?<button onClick={()=>persist({approval:key},'Ожидает подтверждения · '+label)}>Подготовить поручение</button>:<button className="primary13" onClick={run}>{level===2?'Подтвердить поручение':'Смоделировать событие'}</button>}</div>
 </section>
}
