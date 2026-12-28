import {Inventory,Night} from './Rehearsal'
import React,{useState} from 'react'
import {ArrowUpRight,ArrowRight,ChevronRight,Check,ChartNoAxesCombined,History,Download} from 'lucide-react'
import {append,activeCase,updateCase} from './cowork.mjs'
import {transitionGrowth,phases} from './growth.mjs'
import {calculate,alerts,impact} from './mission.mjs'
import {totals} from './state.mjs'
import {priority,rub,stage} from './shift.mjs'
import './studio.css'

export function Welcome({ctx,select}:any){
 const {shift:s,pulse,ask}=ctx,d=priority(ctx,pulse.now)
 const prev=pulse.runs[1],last=pulse.runs[0]
 const delta=prev&&last?last.actions-prev.actions:null
 return <div className="hello11">
  <div className="cwLine"><span className="briefName"><i className="cwOrb"/>8ty · Чепош Парк</span><button onClick={()=>select('scan')}><History size={16}/>Проверки</button></div>
  <h1>{s?'Доброе утро, Евгений':'Добро пожаловать'}</h1>
  <p>{s?'28 декабря · в отеле '+s.inhouse+' гостя. Сегодня '+s.arrivals+' заезда и '+s.departures+' выездов. ':'Учебная смена. '}{d.lateCount?'Просрочено поручений — '+d.lateCount+'.':d.tasks.length?'Открытых поручений — '+d.tasks.length+'.':''}</p>
  <button className="insight11" onClick={()=>select('scan')}><span><Check size={16}/></span><div>{last?'Проверил очередь и сроки'+(last.gap!=null?', оплаты по PMS':'')+(last.checked?' и цены из диалогов':'')+'.':'Локальная проверка на паузе.'}{delta!=null&&<small>{delta?'Изменение числа решений с прошлой проверки · '+(delta>0?'+':'')+delta:'Число открытых решений не изменилось'}</small>}</div><ChevronRight size={17}/></button>
  {d.p.open>0&&<button className="compact11" onClick={()=>select('cash')}>Согласовано · {rub(d.p.agreed/100)} <small>Нужна сверка оплат</small></button>}
  <Night session={ctx.s.rehearsal} open={()=>select('night')}/>
  <h3>{d.decisions.length?'Вам на решение':'Срочных решений нет'}</h3>
 </div>
}
export function Daily({ctx,select}:any){
 const {pulse,s,ask,nav}=ctx,d=priority(ctx,pulse.now),m=s.localMoney,p=d.p
 const total=impact(m,s.attribution||{})
 return <div className="daily11 tenSummary">
 <div className="cwLine"><b>{m||p.closed?'Вклад агента':'Цены и оплаты'}</b><button onClick={()=>select('cash')} aria-label="Разобрать вклад"><ArrowUpRight size={19}/></button></div>
 <button className="moneyTen" onClick={()=>select('cash')}>
 <span>{total!=null?'Оценка прироста по файлу':m?'Итог по операциям':p.closed?'Оплачено после возвратов':'Согласованные цены из диалогов'}
 <b>{total!=null?rub(total/100):m?rub(m.net/100):p.closed?rub(p.net/100):p.agreed?rub(p.agreed/100):'Нет отчёта'}</b>
 <small>{m?'Экономия '+rub(m.saved/100)+' · затраты '+rub(m.cost/100):p.closed?'Ручная сверка · '+p.closed+' оплат':'Поступление денег не подтверждено'}</small></span></button>
 <button className="link11" onClick={()=>select('cash')}>Сверить вклад агента <ChevronRight size={16}/></button>
 <div className="sep11"/>
 <button className="row11" onClick={()=>select('queue')}><span>В работе · {d.tasks.length+ctx.queue.length}<small>На проверке · {d.tasks.filter((c:any)=>stage(c.task)===2).length}　Просрочено · {d.lateCount}</small></span><ChevronRight/></button>
 <button className="row11" onClick={()=>select('scan')}><span>{pulse.interval?'Автопроверка включена':'Проверки приостановлены'}<small>{pulse.interval?'Каждые '+pulse.interval+' мин · в браузере':'Доступен ручной запуск'}</small></span><ChevronRight/></button>
 <button className="row11" onClick={()=>nav(9)}><span>Журнал действий<small>{s.log[0]?.text||'Пока нет записей'}</small></span><ChevronRight/></button>
 {s.cases?.find((x:any)=>x.plan&&!x.done)&&<button className="link11" onClick={()=>ctx.save({...s,currentCase:s.cases.find((x:any)=>x.plan&&!x.done).id})}>Продолжить план роста <ArrowRight/></button>}
 <button className="planCard11" onClick={()=>ask('Как увеличить прибыль в январе на миллион?')}><ChartNoAxesCombined/><span>План роста на январь<small>Спрос, скидки и ресурсы · модель</small></span><ArrowRight/></button>
 <small>{ctx.shift?'Срез 28.12.2026 · PMS от 27.12':'Демо'} · без внешней отправки</small>
 </div>
}
export function Routine({ctx,close}:any){
 const d=priority(ctx,ctx.pulse.now)
 return <div className="routine11"><h3>Что контролирую</h3>{alerts(ctx,d).map(([k,v,q,on]:any)=><button key={k} disabled={!on} onClick={()=>{close();ctx.ask(q)}}><span>{k}<small>{v}</small></span>{on&&<ChevronRight size={16}/>}</button>)}</div>
}
export function Attribution({ctx}:any){
 const {s,save}=ctx,b=s.attribution||{},m=s.localMoney,value=impact(m,b)
 if(!m)return null
 return <div className="attr11">
 <details><summary>Операции и задачи · {m.rows?.length||0}</summary>{m.rows?.map((row:string)=>{
 const [day,id,task,kind,status,sum,back,cost]=row.split(';')
 return <p key={id}>{day} · {id} · {task||'Нет задачи'}<br/>{kind} · {status} · {rub(+sum/100)}<br/>Возврат {rub(+back/100)} · затраты {rub(+cost/100)}</p>
 })||'Для детализации загрузите файл повторно.'}</details>
 <h3>Оценить прирост</h3><p>Введите сопоставимую маржу без агента и переменные расходы, которые ещё не учтены в файле. Даже при совпадении периодов это оценка, а не доказательство причинности.</p>
 {Object.entries({base:'Базовая маржа, ₽',cost:'Неучтённые расходы, ₽'}).map(([k,l])=><label key={k}>{l}<input inputMode="decimal" value={b[k]||''} onChange={e=>save({...s,attribution:{...b,[k]:e.target.value}})}/></label>)}
 <b>{value===null?'Нужны обе суммы, включая нули':'Оценка прироста · '+rub(value/100)}</b></div>
}

export function Plan({ctx}:any){
 const {s,save,g,current:c,nav}=ctx,p=c.plan
 const a=calculate(g,p)
 const change=(x:any,version=false)=>{
  const plan={...p,...x}
  save(updateCase(s,{...c,plan,versions:version?[{plan,time:Date.now()},...c.versions].slice(0,20):c.versions}))
 }
 const blocked=a.issues.length>0
 const review=()=>{
  if(blocked)return
  const growth=transitionGrowth(a.model,'review',p.baseVersion)
  if(growth.status!=='review')return
  save(updateCase({...s,growth,log:[{ref:'План',time:new Date().toISOString(),text:'Подготовлено к согласованию · модель '+rub(a.net)},...s.log]},{...c,submitted:growth.number,versions:[{plan:p,time:Date.now()},...c.versions]}))
 }
 const rows=[['Маржа новых ночей',a.nights*(a.price-4500)],['Скидка на базовый спрос',-a.loss],['Показ',-a.spend],['Доп. смена и техника',-a.resources],['Итого',a.net]]
 const file=['Чепош Парк · модель · январь · даты '+a.model.days.join(', '),'Цель '+p.goal+' ₽','Скидка '+p.rate+'% · доп. ночи '+a.nights,...rows.map(([k,v])=>k+' · '+v+' ₽'),...a.issues].join('\n')
 return <div className="plan11">
 <small>Учебная шахматка · январь · {a.model.days.join(', ')}</small>
 <h2>План роста</h2>
 <strong>{rub(a.net)}</strong><small>Прогноз изменения маржи за выбранные даты</small>
 <progress max={100} value={a.share}/><div className="cwLine"><span>{a.share.toFixed(1)}% цели</span><span>Ещё {rub(a.remaining)}</span></div>
 <label>Цель на январь, ₽<input type="number" min="1" max="1000000000" value={p.goal||''} onChange={e=>change({goal:Math.max(0,Math.min(1e9,Math.floor(+e.target.value)))})}/></label>
 <Inventory plan={p} g={g} change={change}/>
 <h3>Сравнение скидок</h3>
 {[0,10,15,20].map(rate=>{
  const n=calculate(g,{...p,rate}).net
  return <button className="scenario11" key={rate} aria-pressed={rate===p.rate} onClick={()=>change({rate})}><span>{rate}%</span><i><em style={{width:Math.min(100,Math.abs(n)/Math.max(1,a.capacity*(a.rackRate-4500))*100)+'%'}}/></i><b>{rub(n)}</b></button>
 })}
 <small>Спрос одинаков для платных кампаний. При 0% показ отключён.</small>
 <label>Скидка {p.rate}% · лимит {g.cap}%<input type="range" min="0" max={Math.max(30,p.rate)} value={p.rate} onChange={e=>change({rate:+e.target.value})}/></label>
 <label>Спрос при 15% · {p.demand} ночей. Прогноз · {a.nights} из {a.capacity}<input type="range" min={0} max={Math.max(24,p.demand)} disabled={!p.rate} value={p.demand} onChange={e=>change({demand:+e.target.value})}/></label>
 <details><summary>Как получился прогноз</summary>
 <p>Базовая ночь {a.rackRate} ₽, расходы 4 500 ₽. Из {a.free} свободных ночей заложили {a.organic} продаж без акции. Скидка уменьшает маржу и по этим ночам.</p>
 {rows.map(([k,v]:any)=><div className="cwPair" key={k}>{k}<b>{rub(v)}</b></div>)}
 <button onClick={()=>nav(11)}>Открыть шахматку</button></details>
 <h3>Нагрузка на смену</h3>
 <p>{a.visits} уборок · {a.work} мин. {a.gap?'Не хватает '+a.gap+' мин.':'Есть резерв '+(g.staff+p.extra-a.work)+' мин.'}</p>
 <label><input type="checkbox" checked={p.robot} onChange={()=>change({robot:!p.robot})}/>Помощь робота</label>
 {p.robot&&<label>Лизинг за период, ₽<input type="number" min="0" value={p.lease||''} placeholder="0 · уже в отеле" onChange={e=>change({lease:Math.min(1e8,Math.max(0,Math.round(+e.target.value)))})}/></label>}
 {a.gap>0&&<button onClick={()=>change({extra:p.extra+a.gap})}>Добавить {a.gap} мин</button>}
 {p.extra>0&&<><label>Стоимость часа, ₽<input type="number" value={p.labour||''} min="0" onChange={e=>change({labour:Math.min(1e6,Math.max(0,Math.round(+e.target.value)))})}/></label><button onClick={()=>change({extra:0})}>Снять резерв · {p.extra} мин</button></>}
 <details><summary>8ty Connect · бюджет и права</summary>
 <p>Расчёт локальный · 0 ₽. Бюджет показа {rub(a.spend)} из {rub(g.limit)}. Доступный остаток кошелька сервисов {rub(totals(s).available)} учитывается отдельно. Данные и резерв демонстрационные.</p>
 <h3>Гид по Алтаю</h3><p>От 0,05 ₽ за запрос. Отелю 500 ₽ за оплаченный и завершённый заказ по приглашению. Комиссия исключена из прогноза по номерам.</p>
 <button onClick={()=>ctx.run('partner')}>{s.partner?'Убрать из плана гостя':'Добавить в план гостя · демо'}</button>
 <button onClick={()=>nav(5)}>Проверить интеграции</button><button onClick={()=>nav(8)}>Полномочия</button><button onClick={()=>nav(7)}>Сравнить технику</button></details>
 <div className="decision11"><b>L2 · согласует владелец</b>
 {g.status!=='draft'||p.number!==g.number?<><p>Кампания №{g.number} · {phases[g.status]}. Параметры в документе не меняют переданные условия.</p><button onClick={()=>nav(12)}>Открыть кампанию</button></>:<>
 <p>{a.issues.join(' · ')||'Можно передать на согласование. Показ не запустится.'}</p>
 {p.baseVersion!==g.version&&<button onClick={()=>change({baseVersion:g.version,number:g.number})}>Сверить с текущими условиями</button>}
 <button className="bsPrimary" disabled={blocked||!p.goal} onClick={review}>На согласование в демо</button></>}</div>
 <div className="cwTools"><button onClick={()=>change({},true)}>Сохранить версию</button><a href={'data:text/plain;charset=utf-8,'+encodeURIComponent(file)} download="8ty-plan.txt"><Download size={15}/>План</a></div>
 <details><summary>История версий · {c.versions.length}</summary>{c.versions.map((v:any,i:number)=><button key={i} onClick={()=>change(v.plan)}>{new Date(v.time).toLocaleTimeString('ru-RU')} · {v.plan.rate}% · {v.plan.demand} ночей</button>)}</details>
 </div>
}

export function Attach({ctx,onPick}:any){
 const [err,warn]=useState('')
 const {s,current:c,save}=ctx
 return <div className="routine11">
 <button onClick={()=>onPick('menu')}>Сверить меню<small>CSV, TSV · до 256 КБ</small></button>
 <button onClick={()=>onPick('cash')}>Сверить операции<small>CSV · до 1 МБ</small></button>
 <h3>Вложение к обсуждению</h3>
 <p>Один файл для ручной проверки. Заменит прошлое вложение и останется в браузере. Без отправки и распознавания. Не загружайте персональные данные.</p>
 <input aria-label="Вложение" type="file" accept=".txt,.png,.jpg,.jpeg" onChange={async e=>{
 const f=e.target.files?.[0];if(!f)return
 try{
 if(f.size>256*1024||!['image/png','image/jpeg','text/plain'].includes(f.type))throw Error('Выберите PNG, JPG или TXT до 256 КБ.')
 const file=f.type==='text/plain'?{name:f.name,text:await f.text()}:{name:f.name,src:await new Promise((ok,no)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=()=>no(Error('Не удалось открыть файл'));reader.readAsDataURL(f)})}
 const n=c?s:append(s,[f.name,'Прикрепил файл к рабочей записи. Проверьте его и укажите поручение в заметках.',9,'Журнал действий'],'general',crypto.randomUUID(),Date.now())
 save(updateCase(n,{...activeCase(n),file}))
 onPick('file')
 }catch(ex:any){warn(ex.message)}
 }}/>
 <p role="alert">{err}</p></div>
}
