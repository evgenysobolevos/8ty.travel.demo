import React,{useState} from 'react'
import {reconcileBenefits,runShift} from './autopilot.mjs'
import {percent,rub,short,period,plus} from './control.mjs'

import {weekDays} from './growth.mjs'
import {ArrowRight} from 'lucide-react'
export function ValueBook({ctx,proof}:any){
 const {o,g,stats,nav,openTab}=ctx
 const v=reconcileBenefits(o,g)
 const a=stats.allTime
 return <details className="sheet13"><summary>Вклад 8ty · {a.bot} из {a.requests} обращений закрыты ботом</summary>
 <p>За всё время · {percent(a.bot,a.requests)} без ресепшена. Денежная экономия требует замера затрат. Из диалогов сверено вручную {proof.closed}, после возвратов — {proof.closed?rub(proof.net/100):'сумма не установлена'}.</p>
 <div className="duo13">
 <div><h3>Отель · учебная сверка</h3>{[['Приглашения',v.n?rub(v.hotel):'Нет сверки'],['Акции на проживание',v.campaigns?rub(v.stay):'Нет сверки'],['Время команды',v.n?v.minutes+' мин':'Нет замера']].map(([l,x])=><div key={l} className="line13 value13">{l}<b>{x}</b></div>)}</div>
 <div><h3>8ty · модель запусков</h3>{[['Новые пользователи',v.fresh],['ИИ и коммуникации',rub(v.cost)],['Вклад после затрат',rub(v.platform)]].map(([l,x])=><div key={l} className="line13 value13">{l}<b>{o.ledger?.length?x:'Нет запусков'}</b></div>)}</div></div>
 <p>Сценарии могут пересекаться. Их итог не прибавляется к реальным оплатам. Баланс CMS — {stats.wallet.available.toLocaleString('ru-RU')} кредитов, курс к рублю не задан.</p>
 <div className="line13"><button onClick={()=>{openTab(2);window.scrollTo(0,0)}}>Гости в 8ty →</button><button onClick={()=>nav(6)}>Wallet и Ledger →</button></div></details>
}
export function InventoryFacts({ctx}:any){
 const {shift,stats,g,discuss,write}=ctx
 const [check,toggle]=useState(false)
 if(!shift?.categories)return null
 const weeks=stats.arrival.filter((w:any)=>w.fromDate>=shift.observed&&w.fromDate<='2027-01-25')
 const week=weekDays(g.days[0])
 const current=weeks.find((w:any)=>w.fromDate==='2027-01-'+week[0])
 const p=period(shift.cohorts,current.fromDate,plus(current.fromDate,6))
 return <section className="sheet13 actual15">
 <div className="line13"><h2>Заезды в Чепош Парк</h2><button onClick={()=>toggle(!check)}>Категории · {shift.categories.length} <ArrowRight size={16}/></button></div>
 <p>На {p.scope} в PMS было {current.bookings} броней на {rub(current.totalRub)}. В новом отчёте — {p.count} по {7-p.missing} из 7 дней. {p.missing?'Даты без строки не считаем свободными.':'Для продажи нужна проверка остатков.'}</p>
 <details><summary>Сравнить недели · PMS от 27 декабря</summary>
 {weeks.map((w:any)=><div className="history15" key={w.week}><span>{short(w.fromDate)}</span><i><em style={{width:100*w.bookings/Math.max(...weeks.map((v:any)=>v.bookings))+'%'}}/></i><b>{w.bookings} бр.</b><span>{rub(w.totalRub)}</span></div>)}
 <small>Это объём подтверждённых заездов на дату среза. Падение к концу января может объясняться глубиной бронирования. Без истории одинакового горизонта агент не запускает скидку.</small>
 <button onClick={()=>discuss('Сверка спроса на январь','Проверьте темп бронирования, цены рынка, свободные единицы и отмены за '+p.scope+'. В выгрузке '+current.bookings+' броней. Скидки не публиковать.',false,undefined,true)}>Проверить с агентом →</button></details>
 {check&&<><p>CMS · найдено расхождение в «Дубль Хаус». В поле вместимости указано четыре гостя, в описании — три. До уточнения агент не обещает размещение четверых.</p>
 <button onClick={()=>discuss('Уточнить вместимость «Дубль Хаус»','Проверьте расхождение между описанием и полем вместимости в CMS. Нужна проверка менеджера до подтверждения размещения.',false,undefined,true)}>Обсудить расхождение</button>
 <div className="flowScroll"><table><thead><tr><th>Название из CMS</th><th>Мест до</th><th>Фото</th><th>Строк в выборке</th><th>Выезд 29 дек</th></tr></thead><tbody>{shift.categories.map((x:any,i:number)=>{const r=shift.visibleStays.find((z:any)=>z.index===i);return <tr key={x.name}><td>{x.name}</td><td>{x.check?'3 / 4 · проверить':x.capacity}</td><td>{x.photos}</td><td>{r?.count??'—'}</td><td>{r?.nextDay??'—'}</td></tr>})}</tbody></table></div>
 <small>Среди видимых строк реестра девять броней пересекают 28 декабря по указанным датам. Выборка неполная. Это не число занятых номеров и не весь фонд.</small></>}
 </section>
}
export function Insights({ctx}:any){
 const {shift,stats,items,discuss,p}=ctx
 if(!shift?.tags)return null
 const breakfast=items.find((x:any)=>x.category==='ЗАВТРАКИ'&&x.price&&!x.hidden)
 const a=stats.allTime,t=stats.tg
 const themes=Object.entries(shift.tags).slice(0,6)
 const draft=breakfast?'Завтрак в ресторане · '+shift.restaurant.breakfast+'. Например, «'+breakfast.name+'» — '+rub(breakfast.price)+'. Могу уточнить, входит ли завтрак в ваш тариф.':'Могу уточнить, входит ли завтрак в ваш тариф.'
 return <section className="sheet13"><h2>Чем помочь гостю в первую очередь</h2>
 <p>Чаще всего спрашивают про ресторан и ранний заезд. Доступно только предложение проверить условия. Наличие места и тариф требуют подтверждения.</p>
 <div className="focus13"><b>Черновик для гостя · без отправки</b><span>{draft}</span></div>
 <button onClick={()=>discuss('Подготовить предложение завтрака',draft+' Проверьте согласие, включённое питание, наличие и исключите уже оформивших. Автоотправка отключена.')}>Обсудить предложение →</button>
 <details><summary>На чём основан выбор</summary>{themes.map(([l,n]:any)=><div key={l} className="line13 value13">{l}<b>{n}</b></div>)}
 <p>Метки за всё время пересекаются. {a.buyersClassified} из {a.dialog} писавших имеют признак покупки. В Telegram активировались {t.activated} из {t.sent} получателей. Эти группы не объединяем. Отдельных событий решения первой задачи по-прежнему нет.</p></details></section>
}
export function Rota({ctx}:any){
 if(!ctx.shift?.prior)return null
 const r=runShift(ctx.shift,ctx.o,ctx.g.role)
 return <section className="sheet13"><div className="line13"><h2>График агента · 7 дней</h2><button onClick={()=>{ctx.openTab(0);window.scrollTo(0,0)}}>К решению →</button></div>
 {r.invalid?<p>Нет полного источника. Применение графика приостановлено.</p>:<p>{r.current?.status==='applied'?'Резерв принят в демо':'Предложение'} · {r.extra} дополнительных минут, {rub(r.cost)}. {r.scenario!=='base'?'Включён тест событий. ':''}Расчёты ниже относятся к исходному отчёту и выбранным датам.</p>}</section>
}
