import React from "react"
import {ArrowRight, Sparkles, Check, CalendarRange, ChevronRight, Clock3, CircleCheck, Bot, ShieldCheck} from "lucide-react"
import {rooms, dates, stock, estimate, phases, transitionGrowth, blocks} from "./growth.mjs"

const rub=(n:number)=>n.toLocaleString("ru-RU")+" ₽"
const types:Record<string,string>={B:'Бронь',F:'Свободно',H:'Резерв',X:'Ремонт'}
const tips:Record<string,string>={B:'Проверьте время выезда перед назначением уборки.',F:'Доступно для расчёта. Перед продажей нужно подтвердить тариф.',H:'Проверьте срок удержания. Ночь исключена из продажи.',X:'Номер выведен из фонда. Продажа закрыта.'}
export function Operations({page,g,save,nav}:any){
 const p=estimate(g),locked=g.status!=='draft',issues=blocks(g)
 const adjust=(changes:any)=>{if(!locked)save({...g,...changes,version:g.version+1})}
 const fire=(action:string)=>save(transitionGrowth(g,action,g.version))
 const scope=g.days.length===7?'11–17 января':g.days.join(', ')+' января'
 const context=<div className="opLine"><span className="bsMark">Симуляция · № {g.number}</span><b>{scope} 2027</b><span>{phases[g.status]}</span></div>
 const primary=(label:string,dest:number)=><button className="bsPrimary" onClick={()=>nav(dest)}>{label}<ArrowRight size={17}/></button>
 const changeDay=(d:number)=>{const days=g.days.includes(d)?g.days.filter((x:number)=>x!==d):[...g.days,d].sort((a,b)=>a-b); if(days.length)adjust({days,extra:0})}
 const margin=(n:number)=>(n>0?'+':'')+rub(n)
 const insight=<div className="bsBox bsTint">
  <div className="opLine"><Sparkles size={20}/>Агент отеля · модель спроса</div>
  <h2>{!g.connected?'Нужна сверка остатков':p.net>0?'До '+margin(p.net)+' дополнительной маржи':'Сохраните прямой тариф'}</h2>
  <p>{p.free} свободно. По модели треть свободных ночей продастся без акции ({p.organic}). {g.rate?('При скидке '+g.rate+'% нужно продать ещё '+p.threshold+' ночей для выхода в плюс. Потенциал — '+p.capacity+'.'):'Расходов на продвижение нет.'}</p>
  <div className="bsRow">{primary('Сравнить тарифы',12)}<button onClick={()=>nav(1)}>Обсудить с агентом</button></div>
 </div>
 if(page===11)return <>
  <div className="bsBox opTable">{context}
   <div className="bsBetween"><h2>Занято {p.sold} из {p.fund} ночей</h2><strong>{Math.round(100*p.sold/p.fund)}%</strong></div>
   <div className="vMeter"><i style={{width:100*p.sold/p.fund+"%"}}/></div><div className="opLegend">{Object.entries(types).map(([k,label])=><span key={k}><i className={'night'+k}/>{label} · {({B:p.sold,F:p.free,H:p.held,X:p.repair} as any)[k]}</span>)}</div>
   <div className="opScroll"><div className="opCells">
    <strong>Номер</strong>{dates.map((d,i)=><button key={d} disabled={locked} aria-pressed={g.days.includes(d)} onClick={()=>changeDay(d)}><small>{['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i]}</small>{d}</button>)}
    {Object.entries(rooms).map(([id,row])=><React.Fragment key={id}><b>№ {id}</b>{[...row].map((c,i)=><button key={i} aria-label={id+', '+dates[i]+' января, '+types[c]} aria-pressed={g.selected?.id===id&&g.selected?.i===i} className={'night'+c+(g.days.includes(dates[i])?'':' mutedNight')} onClick={()=>save({...g,selected:{id,i,c}})}>{types[c]}</button>)}</React.Fragment>)}
    <strong>Свободно</strong>{dates.map(d=><b key={d}>{stock([d]).free}</b>)}
   </div></div>
   {g.selected&&<div className="opPick"><b>№ {g.selected.id} · {dates[g.selected.i]} января · {types[g.selected.c]}</b><p>{tips[g.selected.c]}</p>
    {!locked&&<button onClick={()=>adjust({days:[dates[g.selected.i]],extra:0})}>Выбрать только эту дату</button>}</div>}
   <div className="bsBetween"><small>{locked?'Даты зафиксированы в поручении.':'Нажмите на дату, чтобы изменить период расчёта.'}</small><button disabled={locked} onClick={()=>adjust({days:dates,demand:12,extra:0})}>Вся неделя</button></div>
  </div>
  {insight}
  <div className="bsBox"><h2>Смена и фонд</h2><p>Учебная неделя на шесть номеров. Расчёт изолирован от броней отеля. Ремонт исключён из фонда, резерв не продаётся.</p>
  <div className="bsRow"><button onClick={()=>nav(13)}>Проверить смену</button><button onClick={()=>nav(3)}>Гости и размещение</button><button onClick={()=>nav(8)}>Доступ PMS</button></div></div>
 </>
 if(page===8)return <div className="bsBox">{context}<h2>Права на продвижение</h2><p>Одна кампания на выбранные даты. Требуется подтверждение владельца. Изменения разрешены до отправки на согласование.</p>
 <div className="bsRow"><label>Потолок скидки <select disabled={locked} value={g.cap} onChange={e=>adjust({cap:+e.target.value})}>{[0,15,20].map(v=><option key={v} value={v}>{v}%</option>)}</select></label>
 <label>Бюджет <select disabled={locked} value={g.limit} onChange={e=>adjust({limit:+e.target.value})}>{[0,20000].map(v=><option key={v} value={v}>{rub(v)}</option>)}</select></label>
 <button disabled={locked} onClick={()=>adjust({connected:!g.connected})}>{g.connected?'Имитировать сбой PMS':'Сверить остатки'}</button></div>
 <button onClick={()=>nav(12)}>К расчёту кампании →</button></div>
 if(page===13)return <>
  <div className="bsBox">{context}<h2>План на {p.nights} новых ночей</h2>
   <p>Прогноз для двух гостей с завтраком. На каждые две ночи заложен один выезд. Даты и фактические окна работ требуют сверки.</p>
   <div className="vPlan"><div><small>Доп. завтраки</small><b>{p.portions} порций</b></div><div><small>Уборка</small><b>{p.work} мин</b></div><div><small>Резерв смены</small><b>{g.staff+g.extra-p.work} мин</b></div></div>
   <div className="opRows">{[['Завтраки',p.portions+' порций'],['Уборка при выезде',p.visits+' × 40 мин'],['Помощь робота после контроля',(p.visits*40-p.work)+' мин'],['Нагрузка команды',p.work+' мин'],['Доступно',g.staff+g.extra+' мин']].map(([l,v])=><div key={l}><span>{l}</span><b>{v}</b></div>)}</div>
   <div className="bsRow"><button disabled={locked} aria-pressed={g.robot} onClick={()=>adjust({robot:!g.robot,extra:0})}><Bot size={18}/>{g.robot?'Убрать робота':'Добавить робота'}</button><button onClick={()=>nav(7)}>Сравнить оборудование</button></div>
  </div>
  <div className="bsDuo"><div className="bsBox bsTint"><Clock3/><h2>{p.gap?'Не хватает '+p.gap+' мин':'Времени достаточно'}</h2>
  <p>В учебной смене доступно 180 минут и до 60 резервных минут без доплаты. Проверяем общий объём, без изменения графика.</p>
  {!locked&&(p.gap>0||g.extra>0)&&<button onClick={()=>adjust({extra:p.gap?g.extra+p.gap:0})}>{p.gap?'Добавить резерв':'Снять резерв'}</button>}</div>
  <div className="bsBox"><small>Черновик закупки</small><h2>{p.packs} уп. по 6 порций</h2><p>Запас 4 порции. На складе 9, в пути 3. Потребность округлена вверх. Заказ поставщику не отправлен.</p></div></div>
  <div className="bsRow">{primary('К кампании',12)}<button onClick={()=>nav(11)}>К шахматке</button></div></>
 if(page===12)return <>
  <div className="bsBox">{context}<h2>Заполнить свободные ночи</h2>
  <p>СберПремьер · модель прямой продажи. Выберите условия для сравнения при одинаковом спросе.</p>
  <div className="opRates">{[0,15,20].map(r=>{const a=estimate(g,r);return <button key={r} aria-pressed={r===g.rate} disabled={locked} onClick={()=>adjust({rate:r,extra:0})}><span>{r?'Скидка '+r+'%':'Без акции'}</span><strong>{margin(a.net)}</strong><small>{rub(a.price)} / ночь</small></button>})}</div>
  {g.rate>0&&<label className="opRange">Новых ночей · {p.nights} из {p.capacity}<input type="range" min="0" max={p.capacity} value={p.nights} disabled={locked} onChange={e=>adjust({demand:+e.target.value,extra:0})}/></label>}
  <div className="vMeter"><i style={{width:100*p.forecast/p.fund+'%'}}/></div>
  <div className="opRows">{[['Прогноз загрузки',p.forecast+' / '+p.fund],['Маржа дополнительных ночей',rub(p.nights*(p.price-4500))],['Скидка для органического спроса',rub(-p.organic*150*g.rate)],['Бюджет кампании',rub(-p.spend)],...(p.resources?[['Ресурсы',rub(-p.resources)]]:[]),['Изменение маржи',margin(p.net)]].map(([l,v])=><div key={l}><span>{l}</span><b>{v}</b></div>)}</div>
  <small>Ночь 15 000 ₽ · переменные расходы 4 500 ₽. Предположение о спросе можно менять. Прирост проверяется после проживания по контрольной группе.</small></div>
  <div className="bsBox bsTint"><div className="opLine"><ShieldCheck size={19}/>Условия запуска · симуляция</div><h2>{phases[g.status]}</h2>
  {g.status==='draft'&&<><p>{issues.join(' · ')||'Доступность, лимиты и объём работ проверены. Отправьте владельцу на согласование в этом демо.'}</p>
  <div className="bsRow">{p.gap>0&&primary('Проверить смену',13)}{issues.length===0&&<button className="bsPrimary" onClick={()=>fire('review')}>На согласование</button>}<button onClick={()=>nav(8)}>Лимиты</button><button onClick={()=>nav(11)}>Изменить даты</button></div></>}
  {g.status==='review'&&<><p>Скидка {g.rate}% · квота до {p.organic+p.nights} ночей · тестовый бюджет 20 000 ₽. Доступно только владельцу.</p><div className="bsRow"><button onClick={()=>save({...g,role:g.role==='owner'?'staff':'owner'})}>{g.role==='owner'?'Роль · владелец':'Роль · сотрудник'}</button><button className="bsPrimary" disabled={g.role!=='owner'} onClick={()=>fire('approve')}>Согласовать резерв</button></div></>}
  {['review','approved'].includes(g.status)&&<button onClick={()=>fire('edit')}>Вернуть в расчёт</button>}
  {g.status==='approved'&&<div className="bsRow"><button className="bsPrimary" onClick={()=>fire('launch')}>Запустить в демо</button><button onClick={()=>fire('timeout')}>Имитировать тайм-аут</button></div>}
  {g.status==='unknown'&&<><p>Ответ не получен. Не повторяйте запуск. Резерв удерживается.</p><button onClick={()=>fire('check')}>Проверить статус</button></>}
  {g.status==='live'&&<><p>Симулятор подтвердил показ. Новые брони и эффект пока не подтверждены.</p><button onClick={()=>fire('stop')}>Остановить показ</button></>}
  {g.status==='closed'&&<button onClick={()=>fire('reset')}>Новый расчёт</button>}
  {locked&&<button onClick={()=>nav(9)}>В журнал →</button>}</div>
 </>
 if(page===9)return <div className="bsBox">{context}<h2>Продвижение</h2>{!g.events.length&&<p>Здесь появятся решения по кампании.</p>}{g.events.map((e:any)=><div className="bsOrder" key={e.version}><small>№ {e.id} · {new Date(e.time).toLocaleString('ru-RU')} · {phases[e.status]}</small><b>{e.text}</b><small>{e.days} января · −{e.rate}% · прогноз {margin(e.net)}</small></div>)}{primary('Открыть кампанию',12)}</div>
 if(page===6)return <div className="bsBox">{context}<h2>Бюджет продвижения</h2><p>В резерве {rub(['approved','live','unknown'].includes(g.status)?20000:0)} · расход за все тестовые кампании {rub(g.events.filter((e:any)=>e.status==='closed').length*20000)}</p><small>Дополнительная маржа остаётся прогнозом до сверки проживаний.</small><button onClick={()=>nav(9)}>История решений</button></div>
 return <div className="bsBox opTask">{context}<h2>Заполнить свободные ночи</h2><p>Прогноз {margin(p.net)} · {p.nights} новых ночей. {issues.join(' · ')}</p>
 <div className="bsRow">{primary('К кампании',12)}<button onClick={()=>nav(11)}>Шахматка</button><button onClick={()=>nav(13)}>Ресурсы</button></div></div>
}
