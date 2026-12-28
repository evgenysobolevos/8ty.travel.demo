import React,{useState} from 'react'
import {CalendarCheck,Plane,KeyRound,ConciergeBell,QrCode,Tv,MapPin,Heart} from 'lucide-react'
import {channelsFor,life,reconcile} from './decisions.mjs'
import {rub,short,channels} from './control.mjs'
const icons=[CalendarCheck,Plane,KeyRound,ConciergeBell,QrCode,Tv,MapPin,Heart]
const guest=['Ваша бронь в Чепош Парке готова. Проверить даты и добавить поездку в план?','До заезда два дня. Подобрать трансфер или уточнить ранний заезд?','Показать дорогу до отеля и время заселения?','Я на связи во время отдыха. Что подготовить к вашему приезду?','Посмотреть меню и выбрать завтрак в номер?','Откройте консьержа на телефоне. Чем вам помочь?','Подобрать свободное время в SPA или экскурсию на завтра?','Сохранить понравившиеся места и маршрут поездки?']
export function Channels({ctx,set,mode}:any){
 const {p,reach:c}=ctx
 const rows=channelsFor(p.candidates,c)
 const selected=rows[c.channel]
 return <>
 <section className="sheet13"><div className="line13"><h2>Как предложить помощь</h2><small>Сценарии · отправка выключена</small></div>
 <p>Одна аудитория, восемь альтернатив. Цель — первая решённая задача. Прогнозы каналов нельзя складывать.</p>
 <div className="channels14">{rows.map((r:any)=>{const Icon=icons[r.i];return <button key={r.i} aria-pressed={c.channel===r.i} onClick={()=>set({channel:r.i,activate:r.i===c.channel?c.activate:channels[r.i][3]})}><Icon/><b>{r.label}</b><span>{r.benefit}</span><small>{r.value} с результатом · {rub(r.hotel)}</small></button>})}</div></section>
 <div className="duo13"><section className="sheet13 idea13"><div className="opAgent13"><i className="cwOrb"/>Глазами гостя</div><h2>{guest[c.channel]}</h2><small>Пример сообщения · {String(selected.label).toLowerCase()}</small></section>
 <section className="sheet13"><h2>{selected.label}</h2><p>{selected.price} ₽ за контакт в модели. Для {selected.sent} контактов ожидается {selected.activated} активаций. Плата отеля — {rub(selected.fee)}.</p><small>{['Нужна интеграция с подтверждением брони','Нужны время заезда, канал и согласие','Сверить отмены и часовой пояс','Нужен индивидуальный код на стойке','Нужна привязка QR к проживанию','Нужно подключить ТВ и сброс при выезде','Уточнить частоту и доступность услуг','Нужно отдельное согласие на коммуникацию'][c.channel]}</small>
 <button className="primary13" onClick={()=>mode('Модель')}>Настроить сценарий →</button></section></div></>
}
export function Cohort({ctx,set,owner}:any){
 const {reach:c,p}=ctx,x=life(p.candidates,c)
 const ranges=owner?[['d7','D7, %',60],['d30','D30, %',30],['d90','D90, %',15],['cross','Другие сферы, %',40],['future','Маржа за период, ₽',100]]:[['minutes','Минут на задачу',8]]
 return <section className="sheet13"><div className="line13"><h2>{owner?'Удержание новых гостей':'Польза отеля и гостя'}</h2><small>Сценарий · отдельный расчёт</small></div>
 {owner?<><div className="metrics13">{[['Первая задача',x.first],['D7',x.d7],['D30',x.d30],['D90',x.d90]].map(([l,v])=><div key={l}><strong>{v}</strong>{l}</div>)}</div>
 <p>Переходят в другие сферы к D90 — {x.cross}. Затраты на нового гостя с результатом — {x.unit===null?'—':rub(x.unit)}. Будущая маржа за 90 дней на нового активированного — {x.ltv===null?'—':rub(x.ltv)}. Это сценарная оценка, полный LTV пока неизвестен.</p>
 <small>Доли считаются от новых гостей с первой решённой задачей. Переходы — от D90. Маржа учитывается один раз за каждый из трёх периодов активности. В текущий результат не добавляется.</small></>:<><div className="metrics13"><div><strong>{ctx.m.value}</strong>Решённых задач</div><div><strong>{x.minutes} мин</strong>Освободится у команды</div></div><p>Время показываем отдельно. Денежная экономия по умолчанию равна нулю. Укажите её только при сокращении реальных расходов.</p></>}
 <details><summary>Изменить допущения</summary><div className="form13">{ranges.map(([key,l,v]:any)=><label key={key}>{l}<input type="number" min="0" max={key==='future'?100000:100} value={c[key]??v} onChange={e=>set({[key]:Math.floor(Math.max(0,Math.min(+e.target.value,key==='future'?100000:100)))})}/></label>)}</div></details></section>
}
function Check({entry,ctx}:any){
 const {o,persist}=ctx
 const prior=o.outcomes?.[entry.id]
 const [value,edit]=useState<any>({own:0,partner:0,refunds:0,minutes:0})
 const result=prior||reconcile(entry,value)
 return <section className="sheet13"><small>{short(entry.from)} — {short(entry.to)} · {channels[entry.channel][0]} · демо</small>
 <h2>{prior?'Сценарий сверен':'Сопоставить прогноз и исполнение'}</h2>
 <p>Прогноз без экономии — {rub(entry.hotel-entry.saved)}. Введите только дополнительные исполненные заказы и измеренное время. Для партнёрских сделок учитываем только новые оплаченные сделки первой поездки.</p>
 {!prior&&<div className="form13">{Object.entries({own:'Свои заказы',refunds:'Возвраты своих заказов',partner:'Партнёрские с атрибуцией',minutes:'Свободное время, мин'}).map(([k,l])=><label key={k}>{l}<input type="number" min="0" value={value[k]} onChange={e=>edit({...value,[k]:+e.target.value})}/></label>)}</div>}
 {result?<><div className="metrics13"><div><strong>{rub(result.amount)}</strong>Вклад по модели</div><div><strong>{rub(result.delta)}</strong>Отклонение</div><div><strong>{result.minutes}</strong>Минут</div></div>
 {prior?<p>Свои заказы · {prior.own}, возвраты · {prior.refunds}, партнёрские · {prior.partner}. {prior.delta<0?'Проверьте конверсию и маржу перед повторением.':'Сравните с контрольной группой до масштабирования.'}</p>:<button onClick={()=>persist({outcomes:{...o.outcomes,[entry.id]:result}},'Сверка модели · '+rub(result.amount))}>Зафиксировать учебный результат</button>}</>:<p>Проверьте количество заказов и возвратов.</p>}</section>
}
export function Outcome({ctx}:any){return <>{ctx.o.ledger?.filter((x:any)=>x.terms).map((entry:any)=><Check key={entry.id} {...{entry,ctx}}/>)}</>}
