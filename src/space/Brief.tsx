import React,{useState} from 'react'
import {ArrowRight,ArrowUpRight,CalendarCheck2,MessagesSquare,Wallet,Workflow,ChevronRight} from 'lucide-react'
import {percent,rub,short} from './control.mjs'
import {pricing,shiftLoad} from './decisions.mjs'
import {steps,stage} from './shift.mjs'
export function Brief({ctx,proof,spend,paid,work,bundle}:any){
 const {p,real,shift,stats,nav,openTab,persist,o,discuss,g,s,save}=ctx
 const a=stats?.allTime,peak=p.max,load=shiftLoad(peak?.count||0,work)
 const selected=o.focus14??0,choose=(focus14:number)=>persist({focus14})
 const {best}=pricing(g)
 const go=(i:number)=>{openTab(i);window.scrollTo(0,0)}
 const tasks=[
  {name:'Смена',title:peak&&load.deficit?'Усилить стойку '+short(peak.date):'Проверить график заездов',body:peak?'На '+short(peak.date)+' запланировано заездов — '+peak.count+'. По нормативу '+work.mins+' мин на бронь потребуется '+peak.count*work.mins+' мин при доступных '+work.staff+'. '+(load.deficit?'Добавьте резерв или перенесите часть работы на утро.':'Проверьте распределение по часам.'):'В выбранном периоде нет наблюдений.',amount:peak?load.deficit+' мин':'—',unit:'Дефицит · модель',action:'Проверить смену',run:()=>go(3),hint:'Проверьте график и пересечение выездов.'},
  {name:'Продажи',title:proof.open?'Сверить оплаты по диалогам':'Проверить результат продаж',body:'Открытых позиций — '+proof.open+'. Сумма согласована в диалогах за всё время. Для подтверждения нужны чек и факт оказания услуги. Возвраты учитываются отдельно.',amount:real?rub(proof.pending/100):'—',unit:'К сверке · не выручка',action:'Открыть сверку',run:()=>real?ctx.verifySales():nav(0),hint:'Сопоставьте услуги с оплатой.'},
  {name:'Гости',title:'Предложить помощь до заезда',body:'В боте '+p.bot+' из '+p.count+' броней. Перед любым контактом нужны доступный канал, согласие, сверка отмен и повторов. Автоотправка отключена.',amount:peak?p.candidates:'—',unit:'Броней до проверки',action:'Разобрать аудиторию',run:()=>go(2),hint:'Проверьте доступность каналов.'},
  {name:'Загрузка',title:best.rate?'Сравнить тарифы на январь':'Сохранить основной тариф',body:'Учебный фонд · '+g.days.join(', ')+' января. '+(best.rate?'При скидке '+best.rate+'% модель даёт '+best.nights+' дополнительных ночей. Включена стоимость нехватки времени на уборку.':'По текущим ограничениям выгоднее обойтись без акции.'),amount:rub(best.adjusted),unit:'Маржа · сценарий',action:'Изучить шахматку',run:()=>go(1),hint:'Оцените альтернативы для выбранных номеров.'}
 ]
 const i=selected,t=tasks[i],key=[p.from,p.to,i,t.body,t.amount].join('|')
 const record=o.decisions?.[key]
 const task=s.cases?.find((x:any)=>x.id===record?.id)
 const update=(status:string)=>persist({decisions:{...o.decisions,[key]:{status}}},t.title+' · '+status)
 const tiles=[
 [CalendarCheck2,'Заезды',real?shift.arrivals:'—',real?shift.departures+' выездов · в отеле '+shift.inhouse:'Нужен срез смены',0],
 [MessagesSquare,'Помощь гостям',a?a.requests:'—',a?a.staff+' с участием команды':'Нужен отчёт',2],
 [Wallet,'Оплаты PMS',spend?percent(paid,spend):'—',spend?rub(paid):'Нет полной недели',1],
 [Workflow,'Закрыто ботом',a?percent(a.bot,a.requests):'—',a?a.bot+' из '+a.requests+' обращений':'Нет данных',2]
 ]
 return <>
 <div className="tiles14">{tiles.map(([Icon,name,num,detail,id]:any,j)=><button key={name} onClick={()=>j===2?document.getElementById('op-stay')?.scrollIntoView({block:'center'}):j===0?go(3):go(2)}><span><Icon size={18}/>{name}</span><strong>{num}</strong><span>{detail}</span><small>{['28 декабря','За всё время','Полные недели','За всё время'][j]}</small></button>)}</div>
 <section className="sheet13 lead14"><div className="line13"><div className="opAgent13"><i className="cwOrb"/>8ty · решения на смену</div><div className="segment13">{tasks.map((v,j)=><button key={j} aria-pressed={i===j} onClick={()=>choose(j)}>{v.name}</button>)}</div></div>
 <div className="hero14"><div><h2>{t.title}</h2><p>{t.body}</p></div><div className="num14"><strong>{t.amount}</strong><small>{t.unit}</small></div></div>
 {task?<button onClick={()=>{save({...s,currentCase:task.id});nav(1)}}>{task.task.owner} · {steps[stage(task.task)]} · В Cowork <ArrowUpRight size={16}/></button>:['Отложено','Отклонено'].includes(record?.status)?<button onClick={()=>update('Возвращено')}>{record.status} · вернуть к рассмотрению</button>:<div className="buttons14"><button className="primary13" onClick={t.run}>{t.action}<ArrowRight size={16}/></button>
 <button onClick={()=>discuss(t.title,t.body+' '+t.hint,i===3)}>Обсудить</button>
 <button onClick={()=>discuss(t.title,t.body+' '+t.hint,i===3,{key,owner:['Администратор','Бухгалтер','Ресепшен','Управляющий'][i]})}>Поручить</button>
 <button onClick={()=>update('Отложено')}>Отложить</button>
 <button onClick={()=>update('Отклонено')}>Отклонить</button>
 <button onClick={()=>document.getElementById('op-rules')?.scrollIntoView({block:'center'})}>Правила</button></div>}
 </section>
 {real&&<details className="sheet13"><summary>Вклад агента · подтверждения и ограничения</summary>
 <p>Из {a.requests} обращений бот закрыл {a.bot}. Замера времени нет. Высвобождённые часы и денежную экономию пока не показываем как факт.</p>
 <div className="metrics13"><div><strong>{proof.closed?rub(proof.net/100):'—'}</strong>Сверено локально</div><div><strong>{rub(proof.pending/100)}</strong>Ждёт сверки</div><div><strong>{proof.closed}</strong>Подтверждено вручную</div></div>
 <p>Вклад в маржу требует сравнения с продажами без агента. Оплаты за проживание в этот итог не включены.</p>
 <button onClick={()=>nav(0)}>Проверить оплаты и возвраты <ChevronRight size={16}/></button></details>}
 </>
}
