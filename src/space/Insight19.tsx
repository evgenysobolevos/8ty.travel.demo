import React,{useState} from 'react'
import {ArrowRight,Activity,ChevronRight,Pause,Play,CheckCircle2} from 'lucide-react'
import {rub} from './control.mjs'
import {names} from './live17.mjs'
import {signals19,timeline19,why19} from './monitor19.mjs'
import './insight19.css'
const sign=(n:number)=>(n>0?'+':'')+rub(n)
const time=(n:number)=>new Date(n).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit',second:'2-digit'})
export function Strip19({z,m,open,paused}:any){
 const last=z.reason19?.[0]
 const count=m.linen.orders.length+m.done.filter(t=>z.records[t.id].actor==='agent').length-m.linen.orders.filter(b=>b.actor!=='agent').length
 return <button className="strip19" onClick={()=>open('Наблюдение')}><span><Activity size={19}/></span><div><b>{paused?'Ожидаю возобновления':z.quiet?'Обновление вручную':z.reads?'Слежу за сменой · '+z.reads+' обновл.':'Слежу за спросом и поставками'}</b><small>{z.reads&&last?last.text:'Сравнил затраты и сроки. Самостоятельно выполнено '+count+'. Проверить условия →'}</small></div><ChevronRight size={17}/></button>
}
export function Growth19({z,open,platform=false,full=false}:any){
 const series=timeline19(z)
 const [pos,select]=useState(-1)
 if(!series.length)return null
 const row=series[pos]||series.at(-1),key=platform?'platform':'hotel'
 const data=[0,...series.map(r=>r[key])],max=Math.max(1,...data),min=Math.min(0,...data)
 const X=(i:number)=>i*300/(data.length-1)
 const Y=(v:number)=>62-54*(v-min)/(max-min)
 const points=data.map((n,i)=>X(i)+','+Y(n)).join(' ')
 const picked=series.indexOf(row)+1
 const plot=<svg viewBox="-4 0 308 70" role="img" aria-label="Вклад по операциям от начала смены" preserveAspectRatio="none">
 <polygon points={'0,'+Y(0)+' '+points+' 300,'+Y(0)} fill="#eaeeff"/>
 <path d={'M0 '+Y(0)+'H300'} stroke="#d7dded" strokeDasharray="3 4"/>
 <polyline points={points} fill="none" stroke="#5145e8" strokeWidth="2.6" vectorEffect="non-scaling-stroke" strokeLinejoin="round"/>
 {data.map((n,i)=><circle key={i} cx={X(i)} cy={Y(n)} r={i===picked?3.4:2.2} fill={i===picked?'#382bce':'white'} stroke="#5145e8"/>)}</svg>
 if(!full)return <button className="plot19" onClick={()=>open('Эффект')}>{plot}<span>С начала смены · {series.length} опер. <ChevronRight size={15}/></span></button>
 return <div className="series19"><div className="plot19">{plot}</div><div className="fact19" aria-live="polite"><small>{time(row.now)} · {row.label}</small><b>{sign(row[platform?'share':'delta'])} → {sign(row[key])}</b><p>{row.why||'Перенос остатка'}</p></div>
 <div className="book19">{series.map((r,i)=><button key={i} onClick={()=>select(i)} aria-pressed={i===picked-1}><span>{r.label}<small>{time(r.now)} · {({agent:'Агент',owner:'Управляющий',staff:'Сотрудник',refund:'Сторно',opening:'Открытие'} as any)[r.actor]}</small></span><b>{sign(r[platform?'share':'delta'])}</b></button>)}</div></div>
}
export function Effect19({z,m,open}:any){
 const [inside,switchTo]=useState(false)
 const rows=timeline19(z),auto=rows.filter(b=>b.actor==='agent').reduce((n,b)=>n+b.delta,0)
 return <section><h2>Накопленный вклад</h2><div className="pills16"><button aria-pressed={!inside} onClick={()=>switchTo(false)}>Отель</button><button aria-pressed={inside} onClick={()=>switchTo(true)}>8ty</button></div>
 <h2 className="sum17">{sign(inside?m.platform:m.net)}</h2>
 <p>{inside?'Доход за вычетом выплат и затрат канала. D90 исключён.':'Автономные действия дали '+sign(auto)+' до возвратов. Остальное — согласованные решения, корректировки и сторно.'}</p>
 <Growth19 {...{z,open,platform:inside,full:true}}/>
 <p>Одна точка — одна исполненная операция. Прогнозы и резервы исключены. Повторные прохождения одной недели не суммируются.</p><button onClick={()=>open('Итог')}>Разобрать экономику →</button></section>
}
export function Explain19({q,m,z,open,send,owner}:any){
 const l=m.linen
 const notes=(z.reason19||[]).filter(r=>r.key===q.id)
 const why=why19(m,z,q.id)
 return <>
 {q.id==='linen'&&<div className="book19">{l.choices.map(b=><div key={b.id}><span>{b.title}<small>{b.eta} мин · {b.why||(b.id===l.best.id?'Выбор агента':'Успевает')}</small></span><b>{rub(b.cost)}</b></div>)}</div>}
 {['reach','offer','linen','support'].includes(q.id)&&<div className="fact19"><b>Почему так</b><p>{why}</p>
 {z.manual?.[q.id]&&q.status==='new'&&<button disabled={!owner} onClick={()=>send('follow',q.id)}>Вернуть выбор агенту</button>}
 {notes.length>0&&<details><summary>Как менялось решение</summary>{notes.slice(0,8).map((r,i)=><p key={i}>{time(r.now)} · {r.text}</p>)}</details>}
 <button onClick={()=>open('Наблюдение')}>Проверить условия →</button></div>}</>
}
export function Monitor19({z,m,open,owner,send,paused}:any){
 const l=m.linen
 const [draft,edit]=useState<any>(null)
 const current=signals19(z)
 const values=draft||current
 const set=(k:string,v:number)=>edit({...values,[k]:v})
 const fields=[['ready','Готовые комплекты без дозакупок',0,200,'шт.'],['local','Цена прачечной за комплект',50,250,'₽'],['eta','Срок прачечной',5,180,'мин'],['deadline','До начала уборки',25,180,'мин'],['organic','Спрос без скидки',1,38,'%'],['delivery','Доставка Telegram',0,100,'%']]
 const apply=()=>{send('reading','',values);edit(null)}
 return <><section><div className="line16"><h2>Наблюдение</h2><button disabled={!owner} onClick={()=>send('stream')}>{z.quiet?<Play size={16}/>:<Pause size={16}/>} {z.quiet?'Включить':'Вручную'}</button></div>
 <p>{z.readAt?'Последняя проверка '+time(z.readAt)+'. ':''}На открытом обзоре проверяю модельные показания каждые 35 секунд. Во время настройки показания зафиксированы. Уже запущенные заказы продолжают исполняться.</p>
 <div className="sensors19">{[['linen','Комплекты белья',l.sig.ready+l.obtained+' из '+l.need,l.missing?'Не хватает '+l.missing:'Запас достаточен'],['offer','Спрос без скидки',current.organic+'%',z.records.offer?.status==='done'?'Тариф исполнен':m.a.rates.best.net>0?'Лучшая скидка '+m.a.rates.best.rate+'%':'Оставить прямой тариф'],['reach','Доставка Telegram',current.delivery+'%',z.records.reach?.status==='done'?'Рассылка исполнена':'План · '+m.ch.name]].map(([k,label,value,hint])=><button key={k} onClick={()=>open(k)}><span>{label}<small>{hint}</small></span><b>{value}</b><ChevronRight size={15}/></button>)}</div>
 <button onClick={()=>open('Эффект')}>Вклад с начала смены →</button></section>
 <section><h2>Изменить обстановку</h2><p>Задайте показания или выберите пример. После применения агент сам проверит сроки, бюджет и полномочия.</p>
 <div className="controls16">{[['Задержка белья',{ready:Math.max(0,l.need-l.obtained-12),eta:45,deadline:90,local:110}],['Срыв доставки',{delivery:20}],['Высокий спрос',{organic:35}],['Запас восстановлен',{ready:l.need}]].map(([label,update]:any)=><button key={label} disabled={!owner||paused} onClick={()=>edit({...current,...update})}>{label}</button>)}</div>
 {fields.map(([k,label,min,max,unit]:any)=><label className="range19" key={k}><span>{label}<b>{values[k]} {unit}</b></span><input type="range" min={min} max={max} value={values[k]} disabled={!owner||paused} onChange={e=>set(k,+e.target.value)}/></label>)}
 <button className="primary16" disabled={!draft||paused||!owner} onClick={apply}>Применить показания <ArrowRight size={16}/></button>
 {draft?<button onClick={()=>edit(null)}>Сбросить</button>:<p aria-live="polite">{z.reason19?.[0]?.text||'Настройки применяются только в демо.'}</p>}
 <small>Потребность — комплект на выезд. Сравнение с доставкой по 185 ₽ за комплект. Дозакупки учитываются отдельно. При росте базового спроса дополнительная отдача скидки снижается до нуля при 38%. Это гипотеза модели.</small></section>
 <section><h2>Пересмотры и решения</h2>{(z.reason19||[]).slice(0,16).map((r,i)=><button key={i} className="trace19" onClick={()=>open(r.key)}><b>{time(r.now)} · {names[r.key]}</b><span>{r.text}</span></button>)}</section></>
}
export function Linen19({m,z,open}:any){
 const l=m.linen
 return <section><h2>Бельё к заездам</h2><p>Нужно {l.need} комплектов. Готово {l.sig.ready}, закуплено {l.obtained}. {l.missing?'Не хватает '+l.missing+'.':'Дефицита нет.'}</p>
 {l.orders.slice().reverse().map((r,i)=><div className="fact19" key={i}><b>{r.vendor} · {r.units} компл.</b><p>{time(r.now)} · {rub(r.cost)} вместо {rub(r.base)} за срочную доставку. Экономия {rub(r.gain)}.</p></div>)}
 <button onClick={()=>open('Наблюдение')}>Проверить запас →</button></section>
}
