import React,{useState} from 'react'
import {short,rub,percent} from './control.mjs'
import {names16,stages16,phase16} from './hotel16.mjs'
import {ArrowRight,ChevronRight} from 'lucide-react'
const signed=(n:number)=>(n>0?'+':'')+rub(n)
function Lines({rows}:any){return <>{rows.map(([k,n]:any)=><div className="line16" key={k}><span>{k}</span><b>{n}</b></div>)}</>}
export function Board16({board,a,x,v,send,choose,owner,talk,live,focus:dayIndex}:any){
 const restored=a.t.rooms.find((r:any)=>r.id===board?.room)
 const [group,select]=useState(board?.group??-1),[focus,show]=useState<any>(restored?{r:restored,d:board.d}:null),[layer,switchTo]=useState<number>(board?.layer??0)
 React.useEffect(()=>{
   if(!restored)return
   const frame=requestAnimationFrame(()=>{
     const cell=document.querySelector<HTMLButtonElement>('.stock16 button[aria-pressed=true]')
     cell?.focus({preventScroll:true})
     cell?.scrollIntoView({block:'center',inline:'center'})
   })
   return ()=>cancelAnimationFrame(frame)
 },[])
 const rows=group<0?a.t.rooms:a.t.rooms.filter((r:any)=>r.k===group)
 const tab=['Загрузка','Тариф','Потенциал','8ty','Услуги','Уборка','Риски']
 const offer=a.tasks.find((q:any)=>q.id==='offer')
 const details=(r:any,d:number)=>{
  const b=r.cells[d],ext=v.stays.find((z:any)=>z.day===d&&z.room===r.id)
  const open=a.t.open.find((z:any)=>z.day===d&&z.room===r.id)
  const visit=ext?{...ext,price:ext.paid}:b
  const guest=v.active.find((z:any)=>z.id===visit?.id)
  const order=v.actual.find((z:any)=>z.id===visit?.id)
  const previous=r.cells[d-1]||v.stays.find((z:any)=>z.day===d-1&&z.room===r.id)
  const clean=d===0?a.t.rooms.indexOf(r)<a.t.rows[0].turns:previous&&previous.id!==visit?.id
  const basic=ext?'Продлено':b?b.id:'Свободно'
  const flag=r.cat.check?'Вместимость':b&&!b.paid?'Оплата':'—'
  return {r,d,b,visit,guest,ext,order,open,basic,label:[basic,rub(visit?.price??r.price),ext?'Продлено':open?'Продлить':!b?'Свободно':'—',visit?(guest||b?.bot?'В боте':'Нет входа'):'—',order?(order.partner?'Экскурсия':'Завтрак'):'—',clean?'Уборка':'—',flag][layer],tone:ext?'added':layer===6&&flag!=='—'?'risk':layer===2&&open||layer===3&&guest||layer===4&&order||layer===5&&clean?'positive':b?'sold':'free'}
 }
 const all=rows.flatMap((r:any)=>a.t.days.map((d:any,i:number)=>details(r,i)))
 const occupied=all.filter((z:any)=>z.visit),gross=occupied.reduce((n:number,z:any)=>n+z.visit.price,0)
 const f=focus?details(focus.r,focus.d):null
 const discussBoard=()=>{
   const selection=f?'№ '+f.r.id+' · '+short(a.t.days[f.d])+' · '+f.basic+' · '+rub(f.visit?.price??f.r.price):'28 дек — 3 янв'
   const category=group<0?'Все категории':rows[0].cat.name
   const advice=!f?'Уточните номер и ночь для адресного решения.':f.visit?'Ночь уже занята. Не предлагайте её повторно.':f.open?'После выезда есть свободная ночь. Сначала подтвердите доступность в PMS.':'Для этой ночи нет выезда под продление. Оставьте её в продаже.'
   const summary=advice+'\n\nСнимок модели · '+category+' · '+tab[layer]+'. Занято '+occupied.length+' из '+all.length+' ночей.\n\nПо всему отелю · '
   talk(offer,false,'Продления · '+selection,{group,layer,room:f?.r.id,d:f?.d,summary})
 }
 return <>
 <section><div className="line16"><h2>Фонд · 28 дек — 3 янв</h2><select aria-label="Категория размещения" value={group} onChange={e=>{select(+e.target.value);show(null)}}><option value="-1">Все 12 категорий</option>{a.t.rooms.filter((_:any,i:number)=>i%6===0).map((r:any)=><option key={r.k} value={r.k}>{r.cat.name}</option>)}</select></div>
 <p>{rows.length} условных номеров · {occupied.length} из {all.length} ночей · загрузка {percent(occupied.length,all.length)}. ADR {occupied.length?rub(gross/occupied.length):'—'}, RevPAR {rub(gross/all.length)}. Цены и распределение — модель.</p>
 <div className="pills16">{tab.map((l,i)=><button key={i} aria-pressed={i===layer} onClick={()=>switchTo(i)}>{l}</button>)}</div>
 {f&&<div className="note16"><b>№ {f.r.id} · {f.r.cat.name} · {short(a.t.days[f.d])}</b><p>{f.basic} · {rub(f.visit?.price??f.r.price)}. {f.r.cat.check?'Вместимость требует сверки. ':''}{f.open&&!f.ext?'Можно предложить ещё одну ночь по брони '+f.open.id+'. ':''}{f.guest?.service||''}</p><button onClick={()=>choose(f.r.cat.check?'catalog':f.open?'offer':f.b?'reach':'clean')}>К решению агента →</button>{live&&<button onClick={discussBoard}>Обсудить выбор</button>}<button onClick={()=>show(null)}>Закрыть</button></div>}
 <div className="gridScroll16"><div className="stock16"><strong>Номер</strong>{a.t.days.map((d:string)=><strong className={a.t.days[dayIndex]===d?"picked18":""} key={d}>{short(d)}</strong>)}
 {rows.map((r:any)=><React.Fragment key={r.id}>{r.id%100===1&&<div className="category16">{r.cat.name}</div>}<b>№ {r.id}</b>{r.cells.map((b:any,d:number)=>{const u=details(r,d);return <button key={d} aria-label={r.id+' · '+short(a.t.days[d])+' · '+u.label} aria-pressed={f?.r.id===r.id&&f?.d===d} className={u.tone+(dayIndex===d?" picked18":"")+(layer===0&&d&&b&&b===r.cells[d-1]?' join16':'')} onClick={()=>show({r,d})}>{layer===0&&d&&b&&b===r.cells[d-1]?'·':u.label}</button>})}</React.Fragment>)}</div></div>
 <small>Выбор категории фильтрует таблицу. Решение ниже относится ко всему фонду. Модель не подтверждает наличие реальных мест.</small></section>
 <section><div className="line16"><h2>Ещё одна ночь в отеле</h2><small>{phase16[offer.status]}</small></div>
 <p>Нашёл {a.t.open.length} свободных ночей рядом с выездом. Предлагаю {a.rates.best.rate?'скидку '+a.rates.best.rate+'%':'оставить базовый тариф'}. Учитываю переменные расходы и скидку для гостей, которые продлили бы проживание сами.</p>
 <div className="prices16">{a.rates.grid.map((z:any)=><button key={z.rate} disabled={x.stage>0||x.blocked||!owner} aria-pressed={z.rate===a.offer.rate} onClick={()=>send('rate','offer',z.rate)}><small>{z.rate?'−'+z.rate+'%':'Без скидки'}</small><b>{signed(z.net)}</b><span>{z.nights} ночей</span><em>{z.rate===a.rates.best.rate?'Выбор агента':z.rate>15?'Выше лимита':''}</em></button>)}</div>
 <div className="note16">Прогноз {signed(a.offer.net)} · диапазон {signed(a.offer.low)} … {signed(a.offer.high)}. {(!live||offer.status==='done')&&x.stage>=2?'Получено в модели '+signed(v.lift)+'.':'Изменение скидки снимает прежний резерв.'}</div>
 <button onClick={()=>choose('offer')}>К решению →</button><button onClick={()=>live?discussBoard():talk(offer)}>Обсудить в Cowork ↗</button>
 <details><summary>Как проверен прогноз</summary><p>Учебная история · четыре группы по 100 предложений на тариф для оценки конверсии, пятая для проверки. Средняя абсолютная ошибка {a.rates.mae.toFixed(1)} п. п. по пяти тарифам. Влияние спроса проверено при ±30%. Исторические результаты Чепоша по скидкам неизвестны.</p>
 {a.rates.grid.map((r:any)=><div key={r.rate} className="line16"><span>−{r.rate}% · {r.sample.slice(0,4).join(' / ')}</span><b>{Math.round(r.share*100)}% → {r.sample[4]}%</b></div>)}<p>Вычитается 4 500 ₽ за каждую занятую ночь и маржа {a.offer.base} ожидаемых естественных продлений. Возврат к ставке без скидки оставляет прирост нулевым.</p></details></section></>
}
export function Guests16({inspect,stats,a,x,v,price,meal,photo,choose}:any){
 const [search,find]=useState(''),[only,filter]=useState('Все')
 const list=a.audience.filter((b:any)=>b.id.toLowerCase().includes(search.toLowerCase())&&(only==='Все'||(only==='Заказы'?v.orders.includes(b):only==='Исключены'?b.reason:v.fresh.includes(b))))
 const active=x.records.reach?.status==='done'
 return <><section><div className="line16"><h2>От приглашения к первой пользе</h2><small>{active?'Итог симуляции':'Проверка аудитории'}</small></div>
 <p>{a.audience.length} броней без входа. {a.audience.length-a.sent} исключены по модельным данным о согласии, повторах и каналах. Исходная рассылка отеля остаётся на паузе.</p>
 {([['Кандидаты',a.audience.length],['Прошли проверки',a.sent],['Отправлено',v.sent.length],['Активировали',v.active.length],['Решили задачу',v.first],['Оплатили без возврата',v.actual.length]] as any).map(([l,n]:any)=><div className="funnel16" key={l}><span>{l}</span><i><em style={{width:100*n/Math.max(1,a.audience.length)+'%'}}/></i><b>{n}</b></div>)}
 <button onClick={()=>choose('reach')}>Открыть решение агента →</button></section>
 <section className="guest16"><img src={photo.breakfast} alt="Завтрак в Чепош Парке"/><div><small>Как увидит гость · пример</small><h2>Завтрак в отеле</h2><p>{meal?meal.name+" · "+rub(meal.price):"Уточните доступность в ресторане"}. Время подачи уточним у ресторана. Проверить, входит ли завтрак в ваше проживание?</p><small>{meal?.price!==price&&price>0?"Смена рассчитана по прежней цене "+rub(price)+". ":""}Тариф проверяется до заказа. Комиссия исключена из выбора.</small></div></section>
 <section><div className="line16"><h2>Как было в Чепоше</h2><small>История · весь период до среза</small></div>
 <Lines rows={[[ 'База отеля',stats.allTime.base],['Активировали',stats.allTime.activated],['Начали диалог',stats.allTime.dialog],['Обращения к боту',stats.allTime.requests],['Бот справился сам',stats.allTime.bot],['Помог сотрудник',stats.allTime.staff]]}/>
 <small>База и обращения считаются отдельно. Исторический отчёт включает другие даты и аудитории. Его нельзя напрямую сравнивать с конверсией учебной недели.</small></section>
 <section><h2>Атрибуция по брони</h2><div className="pills16">{['Все','Исключены','Новые','Заказы'].map(l=><button key={l} aria-pressed={l===only} onClick={()=>filter(l)}>{l}</button>)}</div>
 <input placeholder="Найти по коду брони" aria-label="Найти по коду брони" value={search} onChange={e=>find(e.target.value)}/>
 <div className="table16"><table><thead><tr>{['Бронь','Номер','Событие','Задача','Оплата','Доля отеля'].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{list.map((b:any)=>{const valid=v.actual.includes(b);return <tr key={b.id}><td>{inspect&&v.orders.includes(b)?<button onClick={()=>inspect(b.id)}>{b.id}</button>:b.id}</td><td>{b.room}</td><td>{b.reason|| (v.refunded===b?'Возврат':valid?'Исполнено':v.fresh.includes(b)?'Новый гость':v.active.includes(b)?'Уже в 8ty':v.sent.includes(b)?'Отправлено':'Кандидат')}</td><td>{v.active.includes(b)&&b.service?b.service:'—'}</td><td>{valid?rub(b.pay):'—'}</td><td>{valid?rub(b.fee):'—'}</td></tr>})}</tbody></table></div>
 {!list.length&&<p>По фильтру пока нет событий.</p>}<small>Только первая поездка нового гостя по приглашению отеля и исполненный партнёрский заказ дают право на выплату. Возврат снимает комиссию обеих сторон.</small></section></>
}
export function Service16({x,a,v,choose,send,owner,live,focus:dayIndex}:any){
 const [d,set]=useState(dayIndex??a.t.rows.indexOf(a.t.peak))
 const focus=v.rows[d],units=v.rows.reduce((n:number,r:any)=>n+r.turns,0)
 const times=[.1,.2,.4,.2,.1]
 let left=focus.count
 const bins=times.map((pct,i)=>{const n=i===4?left:Math.min(left,Math.round(pct*focus.count));left-=n;return n})
 const accepted=['reserved','done'].includes(x.records.desk?.status)
 const kitchen=v.money.length
 return <><section><div className="line16"><h2>План смены</h2><small>Ресепшен · {accepted?'в плане':'проект'}</small></div>
 <div className="pills16">{a.t.days.map((day:string,i:number)=><button key={i} aria-pressed={i===d} onClick={()=>set(i)}>{short(day)}</button>)}</div>
 <p>{focus.count} заездов · {focus.count*20} мин размещения. Дефицит до усиления {Math.max(0,focus.count*20-480)} мин. Распределение времени прибытия и состав команды условные.</p>
 <div className="prices16">{bins.map((n,i)=><div key={i}><small>{i+13}:00</small><b>{n} заезд.</b><span>{n*20} мин</span><em>{Math.ceil(n/3)} чел.</em></div>)}</div>
 <button onClick={()=>choose('desk')}>К решению по графику →</button></section>
 <section><h2>Команда и техника</h2><p>{units} выездов за неделю. На уборку заложено 40 мин, доступно 960 мин в день. На {short(focus.date)} — {focus.turns} уборок, {focus.turns*40} мин. Дефицит за неделю {v.revised} мин. {x.failure?'Робот недоступен. План пересчитан.':'Ставка робота 600 ₽ плюс работа бригады.'}</p>
 {v.stays.length>0&&<div className="note16">Перенесено уборок после продления — {v.stays.length}. За границу недели — {v.stays.filter((r:any)=>r.day===6).length}. {v.revised>a.clean?'Нужна доплата за '+(v.revised-a.clean)+' мин. Передайте смене на согласование.':'Ранее согласованная стоимость не меняется.'}</div>}
 <Lines rows={[['Бригада · 600 ₽/ч',a.clean>300?'Вне лимита':rub(a.clean*10)],['Подрядчик · 950 ₽/ч',rub(Math.ceil(a.clean*950/60))],['Робот и бригада',x.failure||a.clean>390?'Недоступно':rub(600+Math.max(0,a.clean-90)*10)]]}/>
 <small>Бригада самостоятельно может закрыть до 300 дополнительных минут. Подрядчик покрывает резерв целиком.</small>
 <div className="controls16"><button onClick={()=>choose('clean')}>Решение по уборке →</button><button disabled={x.blocked||!!x.stage||!owner} onClick={()=>send('robot')}>{x.failure?'Вернуть робота':'Проверить отказ робота'}</button></div></section>
 <section><h2>Кухня и закупки</h2><p>Первые завтраки после заездов · около {Math.round(a.t.guests.length*1.3)} порций при двух гостях и доле 65%. Из них оплачено через 8ty — {kitchen}. В прогноз второй раз не добавляем.</p>
 <Lines rows={[['Склад и поставки', '90 + 30 порций'],['Страховой запас','12 порций'],['Заявка на закупку',Math.ceil(Math.max(0,Math.round(a.t.guests.length*1.3)+12-120)/6)+' уп. по 6 порций']]}/><small>{live?'Закупка в модели смены.':'Проект закупки без размещения заказа.'} Себестоимость завтраков уже заложена в расчёт маржи.</small></section></>
}
export function Ledger16({x,a,v,s,nav,choose,jump}:any){
 const [internal,toggle]=useState(false)
 return <><section><div className="line16"><h2>Кошелёк агента</h2><small>Демо · рубли</small></div>
 <Lines rows={[['Лимит',rub(x.cap)],['Резерв',rub(a.reserved)],['Расход',rub(a.spent)],['Остаток',rub(a.balance)]]}/>
 <p>Бюджет оплачивает смену, уборку и приглашения. Поступления от заказов учитываются отдельно. Кредиты CMS в рубли не переводятся.</p></section>
 <section><div className="line16"><h2>Вклад за поездку</h2><div className="pills16"><button aria-pressed={!internal} onClick={()=>toggle(false)}>Отель</button><button aria-pressed={internal} onClick={()=>toggle(true)}>8ty · демо</button></div></div>
 <Lines rows={v.lines.filter((r:any)=>r[internal?3:2]).map((r:any)=>[r[1],signed(r[internal?3:2])])}/>
 <h3>{signed(internal?v.platform:v.hotel)} · {x.stage<3?'до сверки':'после сверки'}</h3>
 {internal?<><p>Новые активации — {v.fresh.length}. Затраты канала на нового гостя (модель CAC) — {v.cac===null?'—':rub(v.cac)}. Расходы включают 2 ₽ за отправку и 40 ₽ за активацию.</p>
 {x.stage===4?<><Lines rows={[['Активны D7 / D30 / D90',[v.d7,v.d30,v.d90].join(' / ')],['Доп. вклад после поездки',rub(v.future)],['Первая поездка новых гостей',signed(v.newContribution)],['Вклад за 90 дней на нового гостя',v.fresh.length?rub((v.future+v.newContribution)/v.fresh.length):'—']]}/><p>По 160 ₽ на активного гостя за каждый из трёх интервалов. Вклад включает первую поездку новых гостей с их прямыми затратами и комиссией. Общий CAC повторно не вычитаем. Полный LTV неизвестен.</p></>:<small>Удержание доступно после перехода к 90-му дню.</small>}</>:<p>Продления сравниваются с базовой маржой без акции. Дополнительные услуги показаны по каналу, прирост относительно органических продаж этих услуг не доказан. Время персонала не конвертируем в деньги.</p>}
 {v.refunded&&<p>Возврат · {v.refunded.id}. Сторно {rub(v.refunded.pay)} у партнёра, −500 ₽ отелю и −1 000 ₽ платформе. Суммы уже учтены.</p>}
 {v.orders.length>0&&<button onClick={()=>jump(2)}>Сверить по кодам броней →</button>}
 {v.stays.length>0&&!internal&&<details><summary>Оплаты продлений · {v.stays.length}</summary>{v.stays.map((r:any)=><div key={r.id} className="line16"><span>{r.id} · № {r.room} · {short(a.t.days[r.day])}</span><b>{rub(r.paid)}</b></div>)}<button onClick={()=>jump(1)}>Перейти к номерам →</button></details>}</section>
 <section><h2>История решений</h2>{x.history.map((e:any)=><button className="entry16" key={e.seq} onClick={()=>choose(e.id==='day'?'':e.id)}><small>#{x.run}.{e.seq} · {stages16[e.stage]}</small><b>{names16[e.id]||'Смена'} · {e.text}</b><span>{e.cost?signed(e.cost):'Подробнее'} <ChevronRight size={14}/></span></button>)}
 <button onClick={()=>nav(6)}>Финансы отеля →</button>
 {s.operations?.past16?.map((old:any)=><details key={old.run}><summary>Сценарий № {old.run} · {stages16[old.stage]}</summary>{old.history.map((e:any)=><p key={e.seq}>{e.text} · {signed(e.cost)}</p>)}</details>)}</section></>
}

