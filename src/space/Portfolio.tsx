import {Forecast,Logistics} from './Forecast'
import {weekDays,lines} from './growth.mjs'
import React,{useState} from 'react'
import {ArrowRight,ChevronRight,Sparkles} from 'lucide-react'
import {rooms,dates,estimate,stock,phases} from './growth.mjs'
import {cell,scenario,rub,percent,short} from './control.mjs'
const layers=['Загрузка','Деньги','Потенциал','8ty','Услуги','Ресурсы','Риски']
const type:any={B:'Бронь',F:'Свободно',H:'Резерв',X:'Ремонт'}
function label(x:any,l:number){
 if(x.type==='X'||x.type==='H')return type[x.type]
 if(x.type==='F')return [2,1].includes(l)?rub(x.rate):l===5?'Доступно':'Свободно'
 return ['Бронь',rub(x.paid?x.rate:x.rate/2),x.service==='Без услуг'?'Завтрак':'Апгрейд',x.activated?'В боте':'Пригласить',x.service,x.clean?'Подготовка':'Проживание',x.paid?'Нет сигнала':'Сверить'][l]
}
export function Board({ctx}:any){
 const {g,write,nav,openTab,discuss,items,o,persist}=ctx
 const dates=weekDays(g.days[0])
 const anchor=React.useRef<any>(null),drag=React.useRef(false)
 const l=o.layer||0,p=estimate(g),locked=g.status!=='draft'
 const selection=g.units||Object.keys(rooms),sel=g.selected,x=sel&&cell(sel.id,dates[sel.i])
 const adjust=(changes:any)=>!locked&&write({...g,...changes,version:g.version+1,...(changes.units||changes.days?{extra:0,quota:undefined,selected:null}:{})})
 const span=(id:string,d:number)=>{
  const origin=anchor.current
  anchor.current=null
  if(!origin||locked||origin.id===id&&origin.d===d)return
  drag.current=true
  adjust({days:dates.filter(n=>n>=Math.min(d,origin.d)&&n<=Math.max(d,origin.d)),units:Object.keys(rooms).filter(n=>+n>=Math.min(+id,+origin.id)&&+n<=Math.max(+id,+origin.id))})
 }
 const toggle=(a:any[],v:any)=>a.includes(v)?a.filter(x=>x!==v):[...a,v].sort()
 const scope='Номера '+selection.join(', ')+'. Даты '+g.days.join(', ')+' января. Слой «'+layers[l]+'». '
 const focus=x?'В фокусе № '+sel.id+', '+dates[sel.i]+' января · '+label(x,l)+'. ':''
 const context=scope+focus+'Лимит скидки '+g.cap+'%, бюджет '+rub(g.limit)+'. До передачи проверьте остатки и смену.'
 const meal=items.find((a:any)=>a.group==='Меню'&&a.price&&!a.hidden&&a.category?.includes('ЗАВТРАК'))
 const total=p.soldValue
 return <>
 <section className="sheet13">
 <div className="line13"><h2>Занято {p.sold} из {p.fund} ночей</h2><small>Учебный фонд · {phases[g.status]}</small></div>
 <div className="line13"><div className="segment13">{[11,18,25].map(d=><button key={d} disabled={locked} aria-pressed={dates[0]===d} onClick={()=>adjust({days:weekDays(d),units:Object.keys(rooms),organicPct:undefined})}>{d}–{d+6} янв</button>)}</div><small>2027 · тарифы и статусы смоделированы</small></div>
 <div className="layer13" style={{marginTop:12}}>{layers.map((v,i)=><button key={v} onClick={()=>persist({layer:i})} aria-pressed={i===l}>{v}</button>)}</div>
 <div className="flowScroll"><div className="board13"><b>Номер</b>{dates.map((d,i)=><button key={d} disabled={locked||g.days.length===1&&g.days.includes(d)} aria-pressed={g.days.includes(d)} onClick={()=>adjust({days:toggle(g.days,d)})}>{['Пн','Вт','Ср','Чт','Пт','Сб','Вс'][i]} {d}</button>)}
 {Object.keys(rooms).map(id=><React.Fragment key={id}><button aria-pressed={selection.includes(id)} disabled={locked||selection.includes(id)&&selection.length===1} onClick={()=>adjust({units:toggle(selection,id)})}>№ {id}</button>{dates.map((d,i)=>{
 const r=cell(id,d),marked=selection.includes(id)&&g.days.includes(d)
 const joined=r.type==='B'&&l===0?((i>0&&lines[id][d-12]==='B'?' prev14':'')+(i<6&&lines[id][d-10]==='B'?' next14':'')):''
 const status=r.type==='B'&&((l===3&&r.activated)||(l===1&&r.paid))?'good':r.type==='B'&&l===6&&!r.paid?'risk':''
 return <button key={d} aria-label={id+' · '+d+' января · '+label(r,l)} aria-pressed={sel?.id===id&&sel?.i===i} className={'night'+r.type+' '+(marked?'':'off13 ')+status+joined+(l===2&&r.type==='F'?' chance14':'')} onPointerDown={e=>{drag.current=false;anchor.current=e.pointerType==='mouse'?{id,d}:null}} onPointerUp={()=>span(id,d)} onClick={()=>{if(!drag.current)write({...g,selected:{id,i,c:r.type}})}}>{l===0&&joined.includes('prev14')?'·':l===0&&r.type==='B'?'D'+r.key:label(r,l)}</button>
 })}</React.Fragment>)}
 <b>Свободно</b>{dates.map(d=><b key={d}>{stock([d],selection).free}</b>)}</div></div>
 <div className="line13"><small>{locked?'Условия зафиксированы.':'Выделите область мышью или нажимайте на номера и даты. Нажмите на ночь для деталей.'}</small><button disabled={locked} onClick={()=>adjust({days:dates,units:Object.keys(rooms),selected:null,demand:12})}>Вся неделя</button></div>
 {x&&<div className="focus13"><b>№ {sel.id} · {dates[sel.i]} января · {type[x.type]}</b>
 {x.type==='B'?<><p>Бронь D{x.key} · за ночь {rub(x.rate)} · оплачено {rub(x.paid?x.rate:x.rate/2)} · {x.activated?'в боте':'вход не отмечен'} · {x.service}</p>
 <p>{x.service==='Без услуг'&&meal?'Проверьте тариф перед предложением. В каталоге есть «'+meal.name+'» за '+rub(meal.price)+'.':'Сверьте предпочтения и доступность перед предложением апгрейда.'}</p>
 <button onClick={()=>discuss('Проверить предложение гостю',focus+'Сначала сверьте тариф и историю заказов. Внешней отправки нет.')}>Подготовить предложение</button></>:<p>{x.type==='H'?'Проверьте срок удержания перед продажей.':x.type==='X'?'Выведено из фонда. Продажа закрыта.':'Сравните продление, прямой тариф и привлечение. Тариф '+rub(x.rate)+' за ночь.'}</p>}
 <button disabled={locked} onClick={()=>adjust({days:[dates[sel.i]],units:[sel.id]})}>Выбрать только эту ячейку</button></div>}
 </section>
 <div className="line13"><small>Отчёт по заездам · {ctx.p.scope}. Фонд в шахматке смоделирован отдельно.</small>
 {ctx.real&&<button onClick={()=>{ctx.change('2027-01-'+dates[0],'2027-01-'+dates[6]);openTab(0);window.scrollTo(0,0)}}>Сверить неделю с отчётом →</button>}</div>
 <Forecast {...{ctx,adjust,locked}}/>
 <div className="duo13"><section className="sheet13"><h2>Выбранная область</h2>
 {Object.entries({'Загрузка':percent(p.sold,p.fund),'Свободно / резерв / ремонт':[p.free,p.held,p.repair].join(' / '),'Номинал свободных ночей':rub(p.nominal),'ADR · средний тариф':p.sold?rub(total/p.sold):'—','RevPAR · на доступную ночь':p.fund?rub(total/p.fund):'—'}).map(([k,v])=><div key={k} className="line13 value13">{k}<b>{v}</b></div>)}
 <small>Средний свободный тариф {p.free?rub(p.rackRate):"—"}. Номинал не равен прогнозу. Для TRevPAR нужны подтверждённые допродажи на этот же фонд.</small></section>
 <section className="sheet13 idea13"><div className="opAgent13"><i className="cwOrb"/>8ty · до покрытия дефицита смены</div><h2>{!g.connected?'Нужна сверка остатков':!p.capacity?'Нет ёмкости для акции':p.net>0?'Прогноз +'+rub(p.net):'Сохраните прямой тариф'}</h2>
 <p>{p.organic} ночей заложено без акции. {p.nights} новых ночей при скидке {g.rate}%. {g.rate?'Для выхода в плюс нужно '+p.threshold+' доп. ночей.':''} {p.gap?'Не хватает '+p.gap+' мин уборки.':''}</p>
 <div className="line13"><button className="primary13" onClick={()=>nav(12)}>Сравнить тарифы</button><button onClick={()=>openTab(3)}>Проверить смену</button></div>
 <button onClick={()=>discuss('Заполнить свободные ночи',context,true)}>Обсудить с агентом <ArrowRight size={16}/></button>
 </section></div>
 <div className="line13"><button onClick={()=>openTab(2)}>Гости в 8ty · {ctx.p.scope}</button><button onClick={()=>nav(8)}>Доступ PMS</button></div>
 </>
}
export function Resources({ctx}:any){
 const {g,write,p,discuss,nav,openTab,persist,o}=ctx
 const a=estimate(g),v=o.workload||{mins:20,people:2,meal:65,staff:480}
 const peak=p.max?.count||0,people=peak*v.people,portions=Math.round(people*v.meal/100)
 const rows=Array.from({length:5},(_,i)=>scenario(g,i))
 return <>
 <section className="sheet13"><div className="line13"><h2>Подготовка к пику</h2><small>{p.scope} · по доступным датам</small></div>
 {p.max?<><p>{short(p.max.date)} ожидается {peak} броней. Ниже — модель нагрузки на ресепшен и кухню. Для уборки нужны выезды и фактические номера.</p>
 <div className="metrics13"><div><strong>{peak*v.mins}</strong>Минут размещения</div><div><strong>{Math.max(0,peak*v.mins-v.staff)}</strong>Не хватает минут</div><div><strong>{portions}</strong>Завтраков на утро</div></div>
 <details><summary>Настроить нормы и запас</summary><div className="form13">{Object.entries({mins:'Минут на бронь',people:'Гостей на бронь',meal:'Завтракают, %',staff:'Доступно минут'}).map(([k,l])=><label key={k}>{l}<input type="number" min="0" value={v[k]} onChange={e=>persist({workload:{...v,[k]:Math.min(k==='meal'?100:k==='people'?10:10000,Math.max(0,Math.floor(+e.target.value)))}})}/></label>)}</div></details>
 <div className="line13"><button onClick={()=>discuss('Усилить ресепшен',short(p.max.date)+' · пик '+peak+' броней. Расчёт '+peak*v.mins+' мин при доступных '+v.staff+'. Согласуйте смену и проверьте '+portions+' порций завтрака по тарифам.')}>Поручить агенту →</button><button onClick={()=>openTab(0)}>К обзору</button></div></>:<p>Нет данных для прогноза.</p>}</section>
 <Logistics ctx={ctx} work={v}/>
 <section className="sheet13"><div className="line13"><h2>Пять вариантов уборки</h2><small>Отдельно · учебная кампания января</small></div>
 <p>Потребность — {a.visits} уборок. Выберите вариант для пересчёта кампании. Техника, ставки и спрос условные.</p>
 <div className="flowScroll"><table><thead><tr>{['Вариант','Резерв, мин','Стоимость','Маржа',''].map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{rows.map(({name,result:r,model}:any)=><tr key={name}><td>{name}</td><td>{model.extra}</td><td>{rub(r.resources)}</td><td>{rub(r.net)}</td><td><button disabled={g.status!=='draft'} onClick={()=>write({...model,version:g.version+1})}>Выбрать</button></td></tr>)}</tbody></table></div>
 <small>Смена 600 ₽/ч, подрядчик 950 ₽/ч, робот 1 800 ₽ за период плюс резерв. Расходы включены в маржу один раз. Ограничение квоты учитывает доступное время.</small>
 <div className="line13"><button onClick={()=>nav(7)}>Сравнить технику</button><button onClick={()=>nav(5)}>8ty Connect</button><button onClick={()=>discuss('Обеспечить смену','Проверьте бельё для '+a.visits+' уборок, закупку '+a.packs+' упаковок, слоты трансферов и SPA. Нужна сверка графика.',true)}>Обсудить план</button></div></section>
 </>
}
