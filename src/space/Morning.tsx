import React,{useState} from 'react'
import {ArrowUpRight,ChevronRight,Check} from 'lucide-react'
import {validateReview} from './morning.mjs'
const rub=(v:number)=>v.toLocaleString('ru-RU')+' ₽'
const pct=(v:number)=>v.toLocaleString('ru-RU',{maximumFractionDigits:1})+'%'
export function Week({report:r,review,open,progress}:any){
 const [period,choose]=useState(false)
 const w=period?r.last:r.week
 const paid=w.totalRub?100*w.paidRub/w.totalRub:0
 return <div className="mWeek">
  <div className="daySwitch">{['28 дек — 3 янв','21–27 дек'].map((l,i)=><button key={i} aria-pressed={period===!!i} onClick={()=>choose(!!i)}>{l}</button>)}</div>
  <div className="mAmount">{rub(w.totalRub)}</div>
  <span>{w.bookings} броней по дате заезда</span>
  <div className="mBar"><i style={{width:Math.min(paid,100)+'%'}}/></div>
  <div className="mLine">Оплачено · {pct(paid)}<b>{rub(w.paidRub)}</b></div>
  <div className="mLine">Разница<b>{rub(w.totalRub-w.paidRub)}</b></div>
  <button className="mFoot" onClick={()=>open(period?'trend':review||progress?'balance':'mix')}>{period?'Сравнить с 14–20 декабря':review?'Просрочено по сверке · '+rub(review.risk):progress?'Сверка в работе':'Состав броней и источники'}<ChevronRight size={16}/></button>
 </div>
}
export function Review({report:r,review,progress,update,finish}:any){
 const [checks,tick]=useState<boolean[]>(review?[true,true,true]:progress?.checks||[false,false,false])
 const [amount,enter]=useState(review?String(review.risk):progress?.amount??'')
 const [confirmed,confirm]=useState(false)
 const above=Number(amount)>r.gap
 const invalid=!!amount&&(!/^\d{1,10}$/.test(amount)||Number(amount)>r.week.totalRub)
 const labels=['Проверены отмены и изменения тарифов','Сверены поступления по каждой брони','Исключены платежи, срок которых ещё не наступил']
 return <>
 <p>28 декабря — 3 января · {r.week.bookings} броней. В PMS нет событий отмены. Итоговая разница может включать переплаты и будущие платежи.</p>
 <div className="moneyRows"><div>Брони<b>{rub(r.week.totalRub)}</b></div><div>Оплаты<b>{rub(r.week.paidRub)}</b></div><div>Разница по PMS<b>{rub(r.gap)}</b></div></div>
 <p>Сверьте данные с выпиской и условиями брони вне демо. Гостям ничего не отправится.</p>
 {labels.map((l,i)=><label className="mCheck" key={l}><input type="checkbox" checked={checks[i]} onChange={()=>tick(checks.map((v,k)=>k===i?!v:v))}/>{l}</label>)}
 <label className="mEntry">Просрочено по результатам сверки, ₽<input inputMode="numeric" placeholder="Введите сумму в рублях" value={amount} onChange={e=>{confirm(false);enter(e.target.value.replace(/\s/g,''))}}/></label>
 {invalid&&<p role="alert">Введите целую сумму от 0 до {rub(r.week.totalRub)} в пределах выбранных броней.</p>}
 {above&&!invalid&&<label className="mCheck"><input type="checkbox" checked={confirmed} onChange={()=>confirm(!confirmed)}/>Просрочка выше разницы по PMS. Я проверил переплаты по другим броням.</label>}
 <div className="bsRow">{!review&&<button disabled={invalid} onClick={()=>update(checks,amount)}>Оставить в работе</button>}<button disabled={invalid||(above&&!confirmed)||!validateReview(amount,checks)} className="bsPrimary" onClick={()=>finish(Number(amount))}>Записать итог</button></div>
 <p>Итог введён вручную. Хранится на этом устройстве отдельно от PMS. Черновик сохраняет отметки и введённую сумму.</p>
 </>
}
export function Trend({report:r,plan,store}:any){
 const [v,set]=useState(plan?String(plan):'')
 return <><p>Брони по дате заезда. Вторая неделя учтена по 27 декабря, 18:25 МСК. Отмены не поступали.</p>
 <div className="moneyRows"><div>14–20 декабря<b>{rub(r.previous.totalRub)}</b></div><div>21–27 декабря<b>{rub(r.last.totalRub)}</b></div><div>Изменение<b>{rub(r.change)}</b></div><div>Изменение оплат<b>{rub(r.last.paidRub-r.previous.paidRub)}</b></div></div>
 <h3>План на 28 декабря — 3 января</h3>
 <p>Сравним сумму уже оформленных броней с вашим планом на неделю. Цель сохранится локально.</p>
 <label className="mEntry">План по сумме броней, ₽<input inputMode="numeric" value={v} placeholder="План не задан" onChange={e=>set(e.target.value.replace(/\s/g,''))}/></label>
 {Number(v)>0&&/^\d{1,10}$/.test(v)&&<p>Набрано {pct(100*r.week.totalRub/Number(v))} · {r.week.totalRub<Number(v)?'до цели':'сверх цели'} {rub(Math.abs(r.week.totalRub-Number(v)))}</p>}
 <div className="bsRow"><button className="bsPrimary" onClick={()=>store(Number(v))} disabled={!/^\d{1,10}$/.test(v)||!Number(v)}>Сохранить план</button>{plan>0&&<button onClick={()=>store(0)}>Убрать план</button>}</div></>
}
