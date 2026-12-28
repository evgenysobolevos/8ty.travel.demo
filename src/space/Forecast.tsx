import React from 'react'
import {prepareOffer,pricing,roster,shiftLoad} from './decisions.mjs'
import {estimate} from './growth.mjs'
import {rub,short} from './control.mjs'
export function Forecast({ctx,adjust,locked}:any){
 const {g,discuss}=ctx
 const {best,options,gaps}=pricing(g)
 const offer=prepareOffer(g)
 const a=estimate(g)
 const chosen=options.find(x=>x.rate===g.rate)
 return <section className="sheet13"><div className="line13"><h2>Какой тариф выгоднее</h2><small>Сценарии · после расходов</small></div>
 <p>{best.rate?'При заданном спросе лидирует скидка '+best.rate+'%. Прирост маржи '+rub(best.adjusted)+'.':'Сохраните прямой тариф. Доступные акции не дают прироста.'} {gaps.length?'Есть одиночные окна между бронями · '+gaps.map(x=>'№ '+x.id+' на '+x.day+' янв').join(', ')+'. Проверьте продление до запуска.':''}</p>
 <div className="choices14">{options.map(x=><button key={x.rate} disabled={locked} aria-pressed={x.rate===g.rate} onClick={()=>adjust({rate:x.rate})}><span>{x.rate?'−'+x.rate+'%':'Без акции'} {x===best?' · выбор 8ty':''}</span><b>{rub(x.adjusted)}</b><i><em style={{width:Math.max(1,Math.abs(x.adjusted)/Math.max(1,...options.map(z=>Math.abs(z.adjusted)))*100)+'%',background:x.adjusted<0?'#d29661':undefined}}/></i><small>{x.eligible?'+'+x.nights+' ночей':'Вне условий'}</small></button>)}</div>
 {chosen&&<p>Для выбранного тарифа при спросе от 65 до 135% базового расчёт даёт от {rub(Math.min(chosen.low,chosen.high,chosen.adjusted))} до {rub(Math.max(chosen.low,chosen.high,chosen.adjusted))}. Это сценарии, статистической оценки вероятности пока нет. Включено {rub(chosen.extraCost)} на покрытие дефицита смены.</p>}
 {offer&&<div className="focus13"><b>План на согласование · {rub(offer.result.net)} маржи</b><span>Скидка {offer.model.rate}% · {offer.result.nights} доп. ночей · {offer.result.visits} уборок · {offer.result.portions} завтраков. Включено {rub(offer.result.spend)} за продвижение и {rub(offer.result.resources)} за ресурсы. Все дополнительные минуты оценены по ставке {rub(offer.model.labour)}/ч.</span>
 <button className="primary13" onClick={()=>{adjust({rate:offer.model.rate,extra:offer.model.extra,labour:offer.model.labour});ctx.nav(12)}}>Подготовить акцию и смену →</button></div>}
 <details><summary>Изменить спрос, отмены и чувствительность к скидке</summary><div className="form13">{[['organicPct','Продажи без акции, %',a.base,100],['demand','Спрос при скидке 15%, ночей',g.demand,40],['cancellations','Отмены новых броней, %',g.cancellations??0,100],['elasticity','Чувствительность × 100',g.elasticity??130,300]].map(([k,l,v,max]:any)=><label key={k}>{l} · {v}<input type="range" min={k==='elasticity'?10:0} max={max} value={v} disabled={locked} onChange={e=>adjust({[k]:+e.target.value})}/></label>)}</div>
 <p>Дополнительные ночи = спрос при 15% × (скидка / 15%) в степени чувствительности × доля без отмен. Ограничиваем свободным остатком и квотой. Расход на ночь — 4 500 ₽. Скидка на естественные продажи уменьшает маржу на {rub(a.loss)}. В сценарии без продвижения прирост равен нулю. Историческая эластичность и цены конкурентов не загружены.</p>
 <button onClick={()=>discuss('Проверить спрос','Сравните с темпом продаж, конкурентами и продлениями. Базовая доля '+a.base+'%. Проверьте контрольную группу.',true)}>Проверить с агентом →</button></details></section>
}
export function Logistics({ctx,work}:any){
 const {p,g,discuss}=ctx
 const rows=roster(g),load=shiftLoad(p.max?.count||0,work)
 const a=estimate(g)
 return <>
 {p.max&&<section className="sheet13"><div className="line13"><h2>Стойка по часам · {short(p.max.date)}</h2><small>Расчётное распределение заездов</small></div>
 <div className="choices14">{load.hours.map(x=><div key={x.hour}><span>{x.hour}:00</span><b>{x.arrivals} бр.</b><i><em style={{width:100*x.arrivals/Math.max(1,...load.hours.map(r=>r.arrivals))+'%'}}/></i><small>Смена {x.minutes} мин<br/>Остаток {x.queue} мин</small></div>)}</div>
 <p>К концу самого загруженного часа накопится до {load.maxQueue} минут работы. {work.flex?'Гибкий график под потоки заездов.':'Время команды распределено равномерно, свободные минуты не переносятся.'} Перед изменением графика уточните время прибытия.</p>
 <div className="line13"><button onClick={()=>discuss('Проверить очередь на стойке',short(p.max.date)+' · максимум отложенной работы '+load.maxQueue+' мин. Сверьте фактическое время прибытия и выезды.')}>Обсудить график →</button>
 {load.hours[4].queue>0&&<button className="primary13" onClick={()=>ctx.persist({workload:{...work,staff:Math.max(work.staff,p.max.count*work.mins),flex:true},priorWork:ctx.o.priorWork||work},'Модель гибкой смены без очереди')}>Гибкая смена · +{load.deficit} мин</button>}
 {ctx.o.priorWork&&<button onClick={()=>ctx.persist({workload:ctx.o.priorWork,priorWork:null})}>Вернуть график</button>}</div></section>}
 <section className="sheet13"><div className="line13"><h2>Обслуживание номерного фонда</h2><small>Январь · симуляция по выбранным номерам</small></div><div className="flowScroll"><table><thead><tr>{['Дата','Занято','Заезды','Выезды','Уборка','Ремонт'].map(l=><th key={l}>{l}</th>)}</tr></thead><tbody>{rows.map(x=><tr key={x.day}><td>{x.day} янв</td><td>{x.sold}</td><td>{x.arrivals}</td><td>{x.turns}</td><td>{40*x.turns} мин</td><td>{x.repair}</td></tr>)}</tbody></table></div>
 <p>Смена начинается с уже проданных ночей. В первый день модели нет истории предыдущих выездов. Новые брони акции отдельно потребуют {a.visits} уборок и {a.portions} завтраков.</p><details><summary>Подготовить службы к дополнительному спросу</summary>
 {['Проверить доступные трансферы','Сверить свободные окна SPA','Согласовать ремонты','Сравнить поставщиков завтраков'].map((l,i)=><div className="line13 value13" key={l}>{l}<button onClick={()=>discuss(l,['Уточнить время прибытия и вместимость машин.','Сверить график мастеров и согласие гостей.','Исключить из продаж '+a.repair+' ночей ремонта.','Проверить запас и варианты поставки '+a.packs+' упаковок.'][i]+' Сначала запросить подтверждение.',true)}>В Cowork ↗</button></div>)}</details></section></>
}
