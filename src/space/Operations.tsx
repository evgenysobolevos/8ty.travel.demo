import {evaluateStay} from './decisions.mjs'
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
 const scope=g.days.length===7?g.days[0]+'–'+g.days[6]+' января':g.days.join(', ')+' января'
 const context=<div className="opLine"><span className="bsMark">Симуляция · № {g.number}</span><b>{scope} 2027</b><span>{phases[g.status]}</span>{g.units&&<small>Номера {g.units.join(", ")}</small>}</div>
 const primary=(label:string,dest:number)=><button className="bsPrimary" onClick={()=>nav(dest)}>{label}<ArrowRight size={17}/></button>
 const margin=(n:number)=>(n>0?'+':'')+rub(n)
 if(page===8)return <div className="bsBox">{context}<h2>Права на продвижение</h2><p>Одна кампания на выбранные даты. Требуется подтверждение владельца. Изменения разрешены до отправки на согласование.</p>
 <div className="bsRow"><label>Потолок скидки <select disabled={locked} value={g.cap} onChange={e=>adjust({cap:+e.target.value})}>{[0,5,10,15,20].map(v=><option key={v} value={v}>{v}%</option>)}</select></label>
 <label>Бюджет <select disabled={locked} value={g.limit} onChange={e=>adjust({limit:+e.target.value})}>{[0,20000].map(v=><option key={v} value={v}>{rub(v)}</option>)}</select></label>
 <button disabled={locked} onClick={()=>adjust({connected:!g.connected})}>{g.connected?'Имитировать сбой PMS':'Сверить остатки'}</button></div>
 <button onClick={()=>nav(12)}>К расчёту кампании →</button></div>
 if(page===13){
 const order=g.supply
 const required=Math.max(0,p.portions+4-9-3)
 const shortfall=order?Math.max(0,required-order.received*6):required
 const update=(received:number)=>adjust({supply:{count:order?.count??p.packs,received}})
 const canBuy=!locked&&g.role==='owner'&&g.connected
 return <>
  <div className="bsBox">{context}<h2>План на {p.nights} новых ночей</h2>
   <p>Прогноз для двух гостей с завтраком. На каждые две ночи заложен один выезд. Даты и фактические окна работ требуют сверки.</p>
   <div className="vPlan"><div><small>Порции к завтраку</small><b>{p.portions}</b></div><div><small>Уборка</small><b>{p.work} мин</b></div><div><small>{p.gap?'Не хватает':'Свободно'}</small><b>{Math.abs(g.staff+g.extra-p.work)} мин</b></div></div>
   <div className="opRows">{[['Порции',p.portions],['Уборка при выезде',p.visits+' × 40 мин'],['Помощь робота после контроля',(p.visits*40-p.work)+' мин'],['Нагрузка команды',p.work+' мин'],['Доступно',g.staff+g.extra+' мин']].map(([l,v])=><div key={l}><span>{l}</span><b>{v}</b></div>)}</div>
   <div className="bsRow"><button disabled={locked} aria-pressed={g.robot} onClick={()=>adjust({robot:!g.robot})}><Bot size={18}/>{g.robot?'Убрать робота':'Добавить робота'}</button><button onClick={()=>nav(7)}>Сравнить оборудование</button></div>
  </div>
  <div className="bsDuo"><div className="bsBox bsTint"><Clock3/><h2>{p.gap?'Не хватает '+p.gap+' мин':'Времени достаточно'}</h2>
  <p>План смены · {g.staff} мин + резерв {g.extra} мин. {g.labour?'Доп. время · '+g.labour+' ₽/ч.':'До 60 резервных минут без доплаты.'} График не изменён.</p>
  {!locked&&(p.gap>0||g.extra>0)&&<button disabled={g.role!=='owner'||(!g.labour&&g.extra+p.gap>60)} onClick={()=>adjust({extra:p.gap?g.extra+p.gap:0})}>{p.gap?'Добавить резерв':'Снять резерв'}</button>}</div>
  <div className="bsBox"><small>Закупка · учебная поставка</small>
  <h2>{order?'Принято '+order.received+' из '+order.count+' уп.':p.packs+' уп. по 6 порций'}</h2>
  <p>Потребность {p.portions} + запас 4 − склад 9 − в пути 3 = {p.portions-8}. К пополнению {required} порц.</p>
  {!order&&p.packs>0&&<><p>Кухне нужно к 07:30. Поставка за 480 ₽/уп. опоздает на час. Выбрал доставку к 07:00 за 540 ₽/уп. Минимум 1 уп.</p>
  <button disabled={!canBuy} onClick={()=>update(0)}>Заказать в демо · {rub(540*p.packs)}</button></>}
  {order&&<><p>Сумма заказа {rub(order.count*540)}. Осталось получить {order.count-order.received} уп. Дефицит с учётом приёмки · {shortfall} порц.</p>
  {order.received<order.count?<div className="bsRow">
  {!order.received&&order.count>1&&<button disabled={!canBuy} onClick={()=>update(order.count-1)}>Не хватает одной упаковки</button>}
  <button disabled={!canBuy} onClick={()=>update(order.count)}>{order.received?'Принять остаток':'Принять полностью'}</button></div>:shortfall>0?<p>Потребность выросла. Передайте на пересчёт закупщику.</p>:<p>Запас пополнен. Повторный заказ исключён.</p>}</>}
  <small>{canBuy?'Без отправки поставщику и списаний.':'Сначала проверьте доступ владельца, остатки PMS и статус плана.'}</small></div></div>
  <div className="bsRow">{primary('К расчёту продаж',14)}<button onClick={()=>nav(11,1)}>К шахматке</button></div></>
 }
 if(page===12)return <>
  <div className="bsBox">{context}<h2>Заполнить свободные ночи</h2>
  <p>СберПремьер · модель прямой продажи. Выберите условия для сравнения с учётом реакции спроса на скидку.</p>
  <div className="opRates">{[0,5,10,15,20].map(r=>{const a=estimate(g,r);return <button key={r} aria-pressed={r===g.rate} disabled={locked} onClick={()=>r!==g.rate&&adjust({rate:r,extra:0})}><span>{r?'Скидка '+r+'%':'Без акции'}</span><strong>{margin(a.net)}</strong><small>{rub(a.price)} / ночь</small></button>})}</div>
  {g.rate>0&&<label className="opRange">Спрос при скидке 15% · {g.demand} ночей. При выбранном тарифе ожидаем {p.nights} из {p.capacity}<input type="range" min="0" max={Math.max(24,p.capacity)} value={g.demand} disabled={locked} onChange={e=>adjust({demand:+e.target.value,extra:0})}/></label>}
  <div className="vMeter"><i style={{width:100*p.forecast/Math.max(1,p.fund)+'%'}}/></div>
  <div className="opRows">{[['Прогноз загрузки',p.forecast+' / '+p.fund],['Маржа дополнительных ночей',rub(p.nights*(p.price-4500))],['Скидка для органического спроса',rub(-p.loss)],['Бюджет кампании',rub(-p.spend)],...(p.resources?[['Ресурсы',rub(-p.resources)]]:[]),['Изменение маржи',margin(p.net)]].map(([l,v])=><div key={l}><span>{l}</span><b>{v}</b></div>)}</div>
  <small>Средний тариф {rub(p.rackRate)} · переменные расходы 4 500 ₽. Предположение о спросе можно менять. Прирост проверяется после проживания по контрольной группе.</small></div>
  <div className="bsBox bsTint"><div className="opLine"><ShieldCheck size={19}/>Условия запуска · симуляция</div><h2>{phases[g.status]}</h2>
  {g.status==='draft'&&<><p>{issues.join(' · ')||'Доступность, лимиты и объём работ проверены. Отправьте владельцу на согласование в этом демо.'}</p>
  <div className="bsRow">{p.gap>0&&primary('Проверить смену',13)}{issues.length===0&&<button className="bsPrimary" onClick={()=>fire('review')}>На согласование</button>}<button onClick={()=>nav(8)}>Лимиты</button><button onClick={()=>nav(11)}>Изменить даты</button></div></>}
  {g.status==='review'&&<><p>Скидка {g.rate}% · квота до {p.organic+p.nights} ночей · тестовый бюджет 20 000 ₽. Доступно только владельцу.</p><div className="bsRow"><button onClick={()=>save({...g,role:g.role==='owner'?'staff':'owner'})}>{g.role==='owner'?'Роль · владелец':'Роль · сотрудник'}</button><button className="bsPrimary" disabled={g.role!=='owner'} onClick={()=>fire('approve')}>Согласовать резерв</button></div></>}
  {['review','approved'].includes(g.status)&&<button onClick={()=>fire('edit')}>Вернуть в расчёт</button>}
  {g.status==='approved'&&<div className="bsRow"><button className="bsPrimary" onClick={()=>fire('launch')}>Запустить в демо</button><button onClick={()=>fire('timeout')}>Имитировать тайм-аут</button></div>}
  {g.status==='unknown'&&<><p>Ответ не получен. Не повторяйте запуск. Резерв удерживается.</p><button onClick={()=>fire('check')}>Проверить статус</button></>}
  {g.status==='live'&&<><p>Симулятор подтвердил показ. Новые брони и эффект пока не подтверждены.</p><button onClick={()=>fire('stop')}>Остановить показ</button></>}
  {g.status==='closed'&&<StayCheck key={g.number} {...{g,save}}/>}
  {g.status==='closed'&&<button onClick={()=>fire('reset')}>Новый расчёт</button>}
  {locked&&<button onClick={()=>nav(9)}>В журнал →</button>}</div>
 </>
 if(page===9)return <div className="bsBox">{context}<h2>Продвижение</h2>{!g.events.length&&<p>Здесь появятся решения по кампании.</p>}{g.events.map((e:any)=><div className="bsOrder" key={e.version}><small>№ {e.id} · {new Date(e.time).toLocaleString('ru-RU')} · {phases[e.status]}</small><b>{e.text}</b>{e.stay&&<p>Учебная сверка · {margin(e.stay.net)} · отклонение {margin(e.stay.delta)}</p>}<small>{e.days} января · −{e.rate}% · прогноз {margin(e.net)}</small></div>)}{primary('Открыть кампанию',12)}</div>
 if(page===6)return <div className="bsBox">{context}<h2>Бюджет продвижения</h2><p>В резерве {rub(['approved','live','unknown'].includes(g.status)?20000:0)} · расход за все тестовые кампании {rub(g.events.filter((e:any)=>e.status==='closed').length*20000)}</p><small>Дополнительная маржа остаётся прогнозом до сверки проживаний.</small><button onClick={()=>nav(9)}>История решений</button></div>
 return <div className="bsBox opTask">{context}<h2>Заполнить свободные ночи</h2><p>Прогноз {margin(p.net)} · {p.nights} новых ночей. {issues.join(' · ')}</p>
 <div className="bsRow">{primary('К кампании',12)}<button onClick={()=>nav(11)}>Шахматка</button><button onClick={()=>nav(13)}>Ресурсы</button></div></div>
}

function StayCheck({g,save}:any){
 const a=estimate(g)
 const [v,set]=React.useState({sold:0,baseline:a.organic,returned:0,expense:a.resources})
 const prior=g.events.find((e:any)=>e.id===g.number&&e.stay)?.stay
 const result=prior||evaluateStay(g,v)
 const apply=()=>{if(!prior&&result)save({...g,version:g.version+1,events:g.events.map((e:any)=>e.id===g.number&&e.status==='closed'?{...e,stay:{...result,time:Date.now()}}:e)})}
 return <details><summary>Сверить результат акции · демо</summary>
 <p>Прогноз {rub(a.net)}. Укажите число проданных по акции ночей из {a.free} доступных, возвраты и оценку продаж без акции по контрольной группе. Сравнение использует средний тариф.</p>
 {!prior&&<div className="opRows">{Object.entries({sold:'Продано по акции',returned:'Из них возвращено',baseline:'Без акции, ночей',expense:'Доп. персонал и техника, ₽'}).map(([k,l])=><label key={k} className="opLine">{l}<input type="number" style={{width:110}} min={0} value={(v as any)[k]} onChange={e=>set({...v,[k]:+e.target.value})}/></label>)}</div>}
 {result?<><p>Осталось ночей после возвратов · {result.kept}. Прирост маржи {rub(result.net)}. Отклонение от прогноза {rub(result.delta)}. Расход канала учтён один раз.</p>{!prior&&<button onClick={apply}>Сохранить в журнале</button>}</>:<p>Сверьте число ночей, возвраты и затраты.</p>}
 </details>
}
