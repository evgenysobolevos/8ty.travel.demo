import React,{useState} from 'react'
import {terminalSaving} from './invest.mjs'
const rub=(n:number)=>Math.round(n).toLocaleString('ru-RU')+' ₽'
export function BusinessFinance({s,save,nav}:any){
 const [volume,v]=useState(2000000),[rate,r]=useState(2),[offer,o]=useState(1.7),[fee,f]=useState(1500)
 const effect=terminalSaving(volume,rate,offer,fee)
 const project=s.deviceCase
 function plan(title:string){
   save({...s,bankDraft:{title,volume,rate,offer,fee,effect},log:[{time:new Date().toISOString(),ref:'Финансы',text:'Подготовлен черновик · '+title},...s.log]})
 }
 return <div className="bsBox market">
 <small>Сбер для бизнеса · сценарии, без передачи данных</small>
 <h2>Где сократить расходы</h2>
 <p>Поступления по бронированиям включают разные периоды. Для расчёта эквайринга введите месячный оборот по картам.</p>
 <div className="bsGrid">{([['Оборот по картам',volume,v,10000000,50000],['Ставка сейчас, %',rate,r,5,0.05],['Ставка в модели, %',offer,o,5,0.05],['Доп. расходы в месяц',fee,f,20000,500]] as const).map(([label,value,set,max,step])=><label key={label}>{label} · {max===5?value:rub(value)}<input type="range" min="0" max={max} step={step} value={value} onChange={e=>set(+e.target.value)}/></label>)}</div>
 <h3>{rub(effect)} / мес. · {rub(effect*12)} / год</h3>
 <p>{effect>0?'Проверьте выписку за полный месяц и договор перед сменой тарифа.':'При таких условиях менять тариф невыгодно.'} Все параметры условные.</p>
 <div className="bsRow"><button onClick={()=>plan('Сверка эквайринга')}>Подготовить расчёт</button><button onClick={()=>plan('Кредитная линия')}>Оценить кредитную линию</button></div>
 {s.bankDraft&&<div className="bsInset"><b>{s.bankDraft.title} · черновик</b><p>{s.bankDraft.title==='Кредитная линия'?'Для лимита нужны даты обязательных платежей, остаток на счетах и прогноз поступлений. По одной PMS сумму определить нельзя.':rub(s.bankDraft.volume)+' в месяц × ('+s.bankDraft.rate+'% − '+s.bankDraft.offer+'%) − '+rub(s.bankDraft.fee)+' = '+rub(s.bankDraft.effect)}</p><small>Проверяет управляющий. Банк не подключён.</small></div>}
 <h3>Техника и финансирование</h3>
 {project?<p>{project.name} · {project.mode} · {rub(project.total)} за {project.length} мес. Вклад после затрат {rub(project.net)}. {project.net<=0?'Сначала проверьте спрос на пилоте.':'Проверьте маршрут и получите коммерческое предложение.'}</p>:<p>Сравните покупку, лизинг и кредит с учётом аванса и выкупа.</p>}
 <button onClick={()=>nav(7)}>Сравнить варианты ↗</button></div>
}
