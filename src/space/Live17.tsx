import {Plan20,Chat20,useDirector20} from './Director20'
import {Monitor19,Effect19,Linen19,Explain19} from './Insight19'
import {observe19,why19} from './monitor19.mjs'
import React,{useEffect,useState} from 'react'
import {ArrowRight,ChevronRight,CheckCircle2,Clock3,SlidersHorizontal,BookOpen,Wallet,ArrowUpRight,Pause,Play} from 'lucide-react'
import {seed17,model17,transition17,names} from './live17.mjs'
import {rub,short,percent} from './control.mjs'
import {Board16,Guests16,Service16} from './ShiftViews'
import {append,activeCase,updateCase} from './cowork.mjs'
import {steps,stage} from './shift.mjs'
import './live17.css'
import {Top18,Pulse18,Sheet18} from './Pulse18'
const sign=(n:number)=>(n>0?'+':'')+rub(n)
const when=(t:number)=>new Date(t).toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})
const state:any={new:'На решение',team:'В Cowork',reserved:'В работе',done:'Готово',skipped:'Отложено'}
const cause:any={linen:'Уточните остаток белья и подтвердите сроки.',offer:'Сверьте наличие и условия прямого тарифа перед публикацией.',reach:'Проверьте исключения, согласия и текст приглашения.',catalog:'Проверьте расхождение в описании и поле вместимости.',support:'Уточните время выхода подрядчика и стоимость замены.',clean:'Подтвердите график уборок.',stock:'Проверьте остатки и сроки поставки.',desk:'Проверьте график и перерывы.'}
function Rows({rows}:any){return <div>{rows.map(([key,v]:any)=><div className="line16" key={key}><span>{key}</span><b>{v}</b></div>)}</div>}
export function Live17({ctx,tab,photo,select,tabs,details,rehearsal}:any){
 const {s,o,save,shift,stats,nav,openTab,items}=ctx
 const meal=items.find((j:any)=>j.category==='ЗАВТРАКИ'&&j.price&&!j.hidden)
 const [initial]=useState(()=>({...seed17(shift,meal?.price||0,Date.now()),mealRef:meal?.ref}))
 const z=o.live17||initial,price=z.price,owner=ctx.g.role==='owner'
 const m:any=model17(z,shift,price),{x,a,v,ch,tasks,pending,waiting,done}=m
 const [panel,set]=useState<string>(o.focus18||''),[inside,toggle]=useState(false)
 const [receipt,chooseReceipt]=useState('')
 const [trail,remember]=useState<string[]>([]),[focus,setFocus]=useState(4)
 const [expanded,show]=useState(o.trainer?'guide':o.classic||o.deep18?'data':'')
 const expand=(v:string)=>{ctx.persist({deep18:v==='data'});show(v);set('');remember([]);if(v)setTimeout(()=>document.getElementById('more18')?.scrollIntoView(),50)}
 const open=(p='')=>{remember(p&&panel&&p!==panel?[...trail,panel]:[]);set(p)}
 const jump=(t:number)=>{openTab(t);show('');open();window.scrollTo(0,0)}
 const cid=(k:string)=>'live17-'+z.run+'-'+k+(k==='linen'?'-'+m.linen.orders.length:'')
 const team=(k:string)=>s.cases?.find((c:any)=>c.id===cid(k))
 const store=(next:any,base=s)=>{
  if(next===z&&base===s)return
  const head=next.history[0]
  save({...base,operations:{...o,live17:next},log:head&&next!==z?[{time:new Date().toISOString(),text:'Смена · '+head.text,ref:names[head.id]||'Агент'},...base.log]:base.log})
 }
 const change=(type:string,id='',value?:any,auto=false)=>transition17(z,{type,id,value,auto,rev:z.rev},shift,price)
 const send=(type:string,id='',value?:any)=>{if(owner)store(change(type,id,value))}
 const launch=(q:any)=>{send('start',q.id);jump(0)}
 const talk=(q:any,assign=false,question='',board?:any)=>{
  const id=board?crypto.randomUUID():cid(q.id)+(assign?'':'-chat'),now=Date.now()
  if(assign&&team(q.id)){save({...s,currentCase:id});nav(1);return}
  if(assign&&(!owner||z.paused||z.blocked))return
  const text=[board?.summary||'',q.text,why19(m,z,q.id),q.tool+' · '+rub(q.cost)+' · L'+q.level+'.',cause[q.id],'Учебная смена. Внешние действия отключены.'].join(' ')
  const prev=s.cases?.find((c:any)=>c.id===id)
  const base=append({...s,currentCase:prev?.id??null},[question||names[q.id],board?text.trim():question?'Вопрос по смене · '+question+'\n'+text:text,11,'Вернуться в операции'],'general',id,now,!prev)
  const c={...activeCase(base),opsReport:text,board,opsTab:tab,dayRef:q.id,liveRun:z.run}
  if(assign)c.task={owner:q.owner,title:names[q.id],due:'Через 2 часа',stage:0,closed:false,deadline:now+7200000,history:[{time:now,label:'Назначено',note:cause[q.id]}]}
  store(assign?change('team',q.id):z,updateCase(base,c));nav(1)
 }
 useEffect(()=>{if(o.focus18||o.classic||o.trainer)ctx.persist({focus18:null,classic:false,trainer:false})},[])
 useEffect(()=>{
  if(!o.live17){ctx.persist({live17:initial});return}
  if(!owner)return
  if(z.records.reach?.status!=='done'&&(z.price!==(meal?.price||0)||z.mealRef!==meal?.ref)){
    const records={...z.records}
    const reserved=records.reach?.status==='reserved'
    if(reserved)delete records.reach
    const text='Завтрак · '+(meal?meal.name+' · '+rub(meal.price):'нет цены')+(reserved?'. Резерв снят.':'')+' Проверьте рассылку заново.'
    store({...z,records,rev:z.rev+1,mealRef:meal?.ref,price:meal?.price||0,levels:{...z.levels,reach:2},history:[{id:'reach',text,now:Date.now(),seq:z.history.length+1},...z.history]})
    return
  }
  if(z.paused||z.blocked||a.t.incomplete)return
  const accepted=tasks.find(q=>q.status==='team'&&team(q.id)?.task?.closed)
  if(accepted){send('accept',accepted.id);return}
  const ready=pending.find(q=>!q.stop&&q.level===3&&q.cost<=z.limit&&q.id!=='catalog')
  if(ready){store(change('start',ready.id,undefined,true));return}
  const first=waiting.sort((a,b)=>z.records[a.id].at-z.records[b.id].at)[0]
  if(!first)return
  const h=setTimeout(()=>send('done',first.id),Math.max(100,z.records[first.id].at+5200-Date.now()))
  return ()=>clearTimeout(h)
 },[s,owner])
 useEffect(()=>{
  if(!owner||z.quiet||z.blocked||z.paused||a.t.incomplete||panel||expanded||tab!==0||!o.live17)return
  const tick=setInterval(()=>{if(!document.hidden)store(change('reading','',observe19(z,v)))},35000)
  return ()=>clearInterval(tick)
 },[s,panel,expanded,tab,owner])
 const q=tasks.find(q=>q.id===panel)
 const first=pending[0],paused=z.blocked||z.paused||a.t.incomplete
 const director=useDirector20(ctx,z,paused,panel)
 const annual=[...done.filter(q=>z.records[q.id].actor==='agent'),...m.linen.orders.filter(r=>r.actor==='agent')]
 const needsHelp=z.fault&&z.records.support?.status!=='done'
 const calc=(k:string)=>tasks.find(q=>q.id===k)
 const result=(t:any)=>({offer:v.stays.length+' продлений · '+rub(v.receipts)+' оплат',reach:v.active.length+' активаций · '+v.actual.length+' заказов',desk:a.extra+' мин усиления стойки',stock:m.packs+' уп. · '+m.suppliers[0].name,clean:a.clean+' мин дефицита закрыто',catalog:'Проверка принята в Cowork',support:'Замена согласована'})[t.id]
 const entry=(t:any)=><button key={t.id} className="job17" onClick={()=>open(t.id)}>
 <span className={'mark17 '+t.status}>{t.status==='done'?<CheckCircle2 size={19}/>:<Clock3 size={18}/>}</span>
 <span><b>{names[t.id]}</b><small>{t.status==='done'?result(t):t.status==='team'&&team(t.id)?.task?steps[stage(team(t.id).task)]:t.tool+' · L'+t.level}</small></span>
 <strong>{t.status==='done'?(t.value?sign(t.value):'Проверено'):t.status==='new'&&t.value>0?'≈ '+rub(t.value):state[t.status]}</strong><ChevronRight size={16}/></button>
 const inspect=(id:string)=>{chooseReceipt(id);open('Сделки')}
 const view={board:o.board,inspect,focus,x,a,v,shift,stats,s,meal,price,send,choose:open,jump,talk,owner,nav,photo,live:true}
 const campaign=(t:any)=>t.id==='offer'?<>
 <label className="line16">Ночь продления<select aria-label="Ночь продления" disabled={!owner||paused||t.status!=='new'} value={z.day??-1} onChange={e=>{const n=+e.target.value;send('target','offer',n);if(n>=0)setFocus(n)}}><option value={-1}>Вся неделя</option>{a.t.days.map((d,i)=>{const count=a.t.allOpen.filter(r=>r.day===i).length;return <option value={i} key={i} disabled={!count}>{short(d)} · {count} ном.</option>})}</select></label>
 {z.day==null&&t.status==='new'&&a.t.allOpen.some(r=>r.day===focus)&&<button disabled={!owner||paused} onClick={()=>send('target','offer',focus)}>Только {short(a.t.days[focus])}</button>}
 <div className="prices16">{a.rates.grid.filter(r=>r.rate>0).map(r=><button key={r.rate} aria-pressed={z.rate===r.rate} disabled={!owner||paused||t.status!=='new'} onClick={()=>send('rate','offer',r.rate)}><small>−{r.rate}%</small><b>{sign(r.net)}</b><span>{r.nights} ночей</span><em>{r.rate>15?'Выше лимита':r===a.rates.best?'Выбор агента':''}</em></button>)}</div>
 <div className="delta18"><div><small>Без скидки · ночи</small><i style={{width:100*a.offer.base/Math.max(1,a.offer.nights)+'%'}}/><b>{a.offer.base}</b></div><div><small>Прогноз · ночи</small><i style={{width:'100%'}}/><b>{a.offer.nights}</b></div>{t.status==='done'&&<div><small>Итог · ночи</small><i style={{width:100*v.stays.length/Math.max(1,a.offer.nights)+'%'}}/><b>{v.stays.length}</b></div>}</div>
 <p>Прямое бронирование · гости перед выездом · одна свободная ночь в том же номере. Проверка доступности перед оплатой. Скидка до 15%, без суммирования с промокодами.</p>
 <Rows rows={[['Прогноз дополнительной маржи',sign(a.offer.net)],['При изменении спроса на ±30%',sign(a.offer.low)+' … '+sign(a.offer.high)]]}/>
 {t.status==='done'&&<><Rows rows={[[ 'Оплаты',rub(v.receipts)],['Обслуживание',sign(-4500*v.stays.length)],['Базовая маржа',sign(-v.base)],['Результат модели',sign(v.lift)]]}/><details><summary>Сверить по номерам</summary>{v.stays.map(r=><div key={r.id} className="line16"><span>№ {r.room} · {short(a.t.days[r.day])} · {r.id}</span><b>{rub(r.paid)}</b></div>)}</details></>}
 </>:t.id==='reach'?<>
 <div className="choices17">{m.options.map((r,i)=><button key={i} aria-pressed={z.channel===i} disabled={!owner||paused||t.status!=='new'} onClick={()=>send('channel','reach',i)}><b>{r.name}</b><strong>{sign(r.net)}</strong><small>{r.sent} контактов · {rub(r.cost)}</small><small>≈ {r.expected} активаций</small></button>)}</div>
 <p>Прогноз учитывает 14% заказов завтрака и 6% комиссионных экскурсий среди активаций. Один канал на бронь. Учитываем согласие, доступность канала и повторы.</p>
 <div className="note16">«Добро пожаловать в Чепош Парк! Я могу помочь с дорогой, уточнить время заезда или проверить, включён ли завтрак. Открыть план поездки в 8ty?»</div>
 {t.status==='done'&&<Rows rows={[[ 'Новые гости',m.acquired],['Первая польза',v.first],['Оплачено после возвратов',v.actual.length],['Вклад отелю',sign(m.direct)],['Вклад 8ty',sign(m.platform)]]}/>}</>:null
 const controls=(t:any)=><div className="controls16">
 {owner&&t.status==='new'&&!paused&&<>
 {t.level>1&&!t.stop&&<button className="primary16" onClick={()=>launch(t)}>{t.id==='offer'?'Запустить акцию':t.id==='reach'?'Пригласить в демо':'Согласовать'} · {t.cost?rub(t.cost):t.id==='offer'?'−'+z.rate+'%':'0 ₽'}</button>}
 {!z.review?.[t.id]&&<button className={t.level===1?'primary16':''} onClick={()=>talk(t,true)}>Передать в Cowork</button>}
 <button onClick={()=>{send('skip',t.id);open()}}>Отложить</button></>}
 {t.status==='reserved'&&owner&&<button onClick={()=>send('cancel',t.id)}>Отменить резерв</button>}
 {t.status==='skipped'&&owner&&<button onClick={()=>send('return',t.id)}>Вернуть на решение</button>}
 {team(t.id)&&<button onClick={()=>talk(t,true)}>Открыть поручение ↗</button>}
 <button onClick={()=>talk(t)}>Обсудить с агентом ↗</button></div>
 return <>
 <Top18 {...{tab,select,tabs,open,paused,z,expand,expanded}}/>
 <div className="daily16 live17 pulse18">
 {paused&&!panel&&<section role="status"><h2>{z.blocked?"Нет связи с PMS":z.paused?"Смена приостановлена":"Не хватает данных PMS"}</h2><p>Автозапуск остановлен. Резервы сохранены.</p>{(z.blocked||z.paused)&&<button disabled={!owner} onClick={()=>send(z.blocked?"pms":"pause")}>{z.blocked?"Восстановить PMS":"Продолжить работу"}</button>}</section>}
 {tab===0&&<Pulse18 {...{director,m,z,open,jump,talk,first,paused,photo,shift,team,entry,needsHelp,focus,setFocus,expand}}/>}
 {panel&&<Sheet18 panel={panel} close={()=>open()} back={trail.length?()=>{set(trail.at(-1)!);remember(trail.slice(0,-1))}:null}>
 {panel==='Меню'&&<section><h2>Инструменты смены</h2>{[...(director.p?['План','Диалог']:[]),'Наблюдение','Эффект','Итог','Журнал','Данные','Connect','Правила'].map(l=><button key={l} className="cashrow18" onClick={()=>open(l)}>{l==='Connect'?'Сервисы 8ty Connect':l} <ChevronRight size={16}/></button>)}<button className="cashrow18" onClick={()=>expand('data')}>Подробная аналитика →</button><button className="cashrow18" onClick={()=>expand('guide')}>Разобрать смену по шагам →</button></section>}
 {(z.blocked||z.paused)&&<section><h2>{z.blocked?'Связь с PMS потеряна':'Исполнение на паузе'}</h2><p>Сохраняю резервы. Перед продолжением проверю записи и исключу повторные операции.</p><button disabled={!owner} className="primary16" onClick={()=>send(z.blocked?'pms':'pause')}>{z.blocked?'Восстановить PMS':'Продолжить работу'}</button></section>}
 {panel==='План'&&director.p&&<Plan20 d={director} open={open}/>}
 {panel==='Диалог'&&director.p&&<Chat20 d={director} open={open}/>}
 {panel==='Наблюдение'&&<Monitor19 {...{m,z,open,owner,send,paused}}/>}
 {panel==='Эффект'&&<Effect19 {...{m,z,open}}/>}
 {panel==='linen'&&!q&&<Linen19 {...{m,z,open}}/>}
 {q&&<section><div className="line16"><h2>{names[q.id]}</h2><small>{state[q.status]} · L{q.level}</small></div>
 <p>{q.status==='done'?result(q):q.text}</p>
 {q.status==='new'&&q.stop&&<div className="note16">{q.stop} <button onClick={()=>open(z.off?.[q.id]?'Connect':'Правила')}>{z.off?.[q.id]?'К сервисам →':'К правилам →'}</button></div>}
 {z.review?.[q.id]&&<p>Проверено сотрудником. Финальное решение за вами.</p>}
 {campaign(q)}<Explain19 {...{m,z,open,owner,q,send}}/>
 {q.id==='stock'&&<Rows rows={m.suppliers.map(r=>[r.name+' · '+r.time,rub(r.cost)])}/>}
 {q.id==='desk'&&<p>Усиление по 600 ₽/ч. Альтернатива — сверхурочные по 900 ₽/ч.</p>}
 {q.id==='clean'&&<p>Подрядчик на весь объём стоил бы {rub(m.baseClean)}. Робот и бригада — {rub(a.cleaning)}.</p>}
 {q.status==='done'&&['reach','offer'].includes(q.id)&&<div className="note16">Прогноз {sign(q.id==='offer'?a.offer.net:ch.net)} · результат {sign(q.value)} · отклонение {sign(q.value-(q.id==='offer'?a.offer.net:ch.net))}</div>}
 {controls(q)}
 <div className="note16"><b>{q.tool} · {q.owner}</b><p>{q.status==='done'?'Списано':'Стоимость запуска'} {rub(q.cost)} · {q.status==='done'?'вклад':'оценка'} {sign(q.value)}. {q.id==='offer'?'Скидка и переменные расходы входят в оценку.':''}</p>
 <button onClick={()=>jump(q.tab)}>Открыть {['обзор','шахматку','гостей','ресурсы'][q.tab]} →</button><button onClick={()=>open('Connect')}>8ty Connect →</button></div>
 </section>}

 {panel==='Connect'&&<section><div className="line16"><h2>8ty Connect</h2><small>Доступы смены · демо</small></div>
 <p>Отключение остановит новые запуски и снимет резерв. После отмены запланированной операции понадобится новое согласование. Исполненные сделки сохранены.</p>
 {tasks.map(t=><div key={t.id} className="line16"><span><b>{t.tool}</b><small style={{display:'block'}}>{names[t.id]} · {rub(t.cost)} · L{t.level}</small></span>
 {['new','reserved','skipped'].includes(t.status)&&t.id!=='catalog'?<button disabled={!owner} onClick={()=>send('connect',t.id)}>{z.off?.[t.id]?'Подключить':'Отключить'}</button>:<button onClick={()=>open(t.id)}>{state[t.status]} →</button>}</div>)}
 <button onClick={()=>nav(5)}>Весь каталог 8ty Connect ↗</button></section>}
 {panel==='Данные'&&<section><h2>Чепош Парк · срез 28 декабря</h2><p>Админка отеля · 2026 год. Для каждой даты заезда сравниваю два доступных среза. Время предыдущего среза неизвестно.</p>
 <Rows rows={[[ 'Проживают',shift.inhouse],['Заезды сегодня',shift.arrivals],['Выезды сегодня',shift.departures],['Брони на 7 дней',shift.next7.bookings],['В боте',shift.next7.inBot],['Категории в CMS',shift.categories.length]]}/>
 {shift.prior?.slice(0,7).map((r:any)=>{const cur=shift.cohorts.find((b:any)=>b.date===r.date);return cur?<div className="line16" key={r.date}><span>{short(r.date)} · брони / оплаченные</span><b>{r.count} → {cur.count} / {r.paid} → {cur.paid}</b></div>:null})}
 <p>Фото, названия категорий, цена завтрака и агрегаты взяты из среза. Номера, гости, длительность, цены проживания, расписание, сделки и действия агента смоделированы. Отправки отключены. Финансы PMS за 27 декабря доступны в отчётах.</p>
 <button onClick={()=>jump(1)}>Перейти к фонду →</button></section>}
 {panel==='Правила'&&<><section><div className="line16"><h2>Что можно поручить агенту</h2><button disabled={!owner} onClick={()=>send('pause')}>{z.paused?<Play size={16}/>:<Pause size={16}/>}{z.paused?' Продолжить':' Пауза'}</button></div>
 <button onClick={()=>open('Наблюдение')}>Настроить наблюдение →</button><p>L1 — передача человеку. L2 — сначала согласование. L3 — сразу в работу при затратах до {rub(z.limit)} и скидке до 15%. Выбор L3 разрешает запуск в демо. Завершённые операции зафиксированы.</p>
 <label className="line16">Бюджет на неделю<select disabled={!owner} value={z.cap} onChange={e=>send('budget','',+e.target.value)}>{[6000,10000,20000,40000].map(n=><option disabled={n<a.spent+a.reserved} value={n} key={n}>{rub(n)}</option>)}</select></label>
 {[...tasks,...(calc('linen')?[]:[{id:'linen',level:z.levels.linen??3,status:'new'}])].map(t=><div className="line16" key={t.id}><span>{names[t.id]}<small> · {t.id==='linen'&&!m.linen.missing?'Наблюдаю':state[t.status]}</small></span>{t.id==='catalog'?<small>Только сотрудник</small>:<select aria-label={names[t.id]} disabled={!owner||t.status!=='new'} value={t.level} onChange={e=>send('level',t.id,+e.target.value)}>{['L1 · Сотрудник','L2 · Согласовать','L3 · Автоматически'].map((l,i)=><option value={i+1} key={l}>{l}</option>)}</select>}</div>)}
 <p>Самостоятельно выполнено {annual.length} из {done.length+m.linen.orders.length}. {pending.some(t=>t.level===2&&t.id==='offer')?'Для автономного продления выберите L3. Лимит скидки остаётся в силе.':''}</p></section>
 <section><button onClick={()=>open('Connect')}>Проверить доступы 8ty Connect →</button><h2>События смены</h2><div className="controls16">
 <button disabled={!owner||z.blocked} onClick={()=>send('pms')}>Сбой PMS</button>
 <button disabled={!owner||paused||z.fault} onClick={()=>send('fault')}>{z.fault?'Робот недоступен':'Отказ робота'}</button>
 <button disabled={!owner||paused||z.refund||!v.partners.some(b=>b.attribution)} onClick={()=>send('refund')}>Возврат экскурсии</button></div>
 {z.fault&&<button onClick={()=>open('support')}>Открыть замену →</button>}
 <p>Внешние системы не меняются. Возврат доступен после заказа с комиссией. Таймер исполнения работает в открытой смене.</p><button disabled={!owner} onClick={()=>open('Сброс')}>Повторить смену</button></section></>}
 {panel==='Сделки'&&<section><h2>Заказы и возвраты</h2><p>{ch.name} · только модельные коды. Плата за контакт и ИИ отражается в общем расчёте канала.</p>
 {v.orders.filter(b=>!receipt||b.id===receipt).map(b=>{const reversed=b===v.refunded;return <details key={b.id} open={receipt===b.id||reversed}><summary>{b.id} · № {b.room} · {b.service} · {reversed?'Возврат':rub(b.pay)}</summary>
 <p>{short(b.arrival)} · {b.newUser?'Новый гость':'Уже был в 8ty'} · {b.partner?'Партнёр':'Отель'}</p>
 <Rows rows={[[ 'Сумма заказа',rub(b.pay)],...(reversed?[[ 'Возврат гостю',sign(-b.pay)]]:[]),...(b.partner?[[ 'Комиссия 8ty',rub(1500)],['Выплата отелю',rub(b.fee)],...(reversed?[[ 'Отмена комиссии',sign(-1500)],['Отмена выплаты',sign(-b.fee)]]:[])]:[['Кухня',sign(-Math.round(b.pay*.4))]]),['Вклад отелю до стоимости контакта',sign(reversed?0:b.partner?b.fee:b.pay-Math.round(b.pay*.4))],['Вклад 8ty до затрат канала',sign(reversed||!b.partner?0:1500-b.fee)]]}/></details>})}
 {receipt&&<button onClick={()=>chooseReceipt('')}>Показать все заказы</button>}<button onClick={()=>jump(2)}>Перейти к гостям →</button></section>}
 {panel==='Сброс'&&<section><h2>Начать новую смену?</h2><p>Итоги и журнал этой смены сохранятся в архиве. Сохраню последние десять смен.</p><button className="primary16" disabled={!owner} onClick={()=>{ctx.persist({live17:{...seed17(shift,meal?.price||0,Date.now(),z.run+1),mealRef:meal?.ref},archive17:[{run:z.run,history:z.history,ledger19:z.ledger19,net:m.net,platform:m.platform},...(o.archive17||[])].slice(0,10)});jump(0)}}>Начать заново</button><button onClick={()=>open()}>Отмена</button></section>}
 {panel==='Итог'&&<><section><div className="line16"><h2>Вклад за неделю</h2>{director.p&&<button onClick={()=>open('План')}>Сверка января →</button>}<div className="pills16"><button aria-pressed={!inside} onClick={()=>toggle(false)}>Отель</button><button aria-pressed={inside} onClick={()=>toggle(true)}>8ty</button></div></div>
 <h2 className="sum17">{sign(inside?m.platform:m.net)}</h2>
 {needsHelp&&<p>Замена робота пока не подтверждена. Итог предварительный и не содержит доплаты за замену.</p>}
 <button onClick={()=>open('Эффект')}>Как менялся вклад →</button>
 {inside?<><Rows rows={[[ 'Комиссия партнёра',sign(v.commission)],['Доставка приглашений · доход',sign(m.fee)],['Доля отеля',sign(-v.reward)],['Рассылки и ИИ',sign(-v.tools)]]}/>
 <h3>Привлечение · модель 90 дней</h3>
 <Rows rows={[[ 'Новые активации',m.acquired],['Вернулись D7 / D30 / D90',[v.d7,v.d30,v.d90].join(' / ')],['CAC · затраты канала / новые',m.acquired?rub(m.channelCost/m.acquired):'—'],['LTV90 до затрат привлечения',m.acquired?rub(m.grossNew/m.acquired):'—'],['LTV90 / CAC',m.channelCost?(m.grossNew/m.channelCost).toFixed(2)+'×':'—'],['Вклад новых после затрат',sign(m.grossNew-m.channelCost)]]}/>
 <p>Все расходы на доставку (2 ₽ за контакт), ИИ (40 ₽ за активацию) и вознаграждение отнесены к привлечению. Для LTV90 берём комиссию новых гостей и плату за их контакты, плюс 160 ₽ на активного за каждый контрольный период. Прогноз исключён из итога недели.</p></>:<>
 <Rows rows={[[ 'Продления · сверх обычного спроса',sign(v.lift)],['Завтраки за вычетом кухни',sign(v.sales-v.foodCost)],['Доля отеля',sign(v.reward)],['Приглашения',sign(-m.fee)],['Экономия на ресурсах',sign(m.saving)]]}/>
 <h3>Сравнение с ручным планом</h3>{done.filter(t=>['clean','desk','stock','support'].includes(t.id)).map(t=><button key={t.id} className="entry16" onClick={()=>open(t.id)}><small>{names[t.id]}</small><b>{rub(t.cost+t.value)} → {rub(t.cost)}</b><span>{sign(t.value)}</span></button>)}
 {m.linen.orders.length>0&&<button className="entry16" onClick={()=>open('linen')}><small>Поставки белья</small><b>{rub(m.linen.spent+m.linen.saved)} → {rub(m.linen.spent)}</b><span>{sign(m.linen.saved)}</span></button>}
 <p>Сравнение с подрядчиком, сверхурочными и экспресс-поставкой. Закупки учитываются через разницу цен. За завтраки вычтено 40% себестоимости. Объём продаж по каналу не доказывает прирост относительно органического спроса.</p></>}
 {v.refunded&&<div className="note16">Возврат {v.refunded.id} · {rub(v.refunded.pay)}. Отелю −500 ₽, 8ty −1 000 ₽. Уже учтено.</div>}
 {v.orders.length>0&&<button onClick={()=>inspect('')}>Сверить заказы →</button>}<button onClick={()=>jump(2)}>Все гости →</button><button onClick={()=>open('offer')}>Разбор продлений →</button></section>
 <section><h2>Кошелёк агента</h2><Rows rows={[[ 'Лимит',rub(z.cap)],['Резерв',rub(a.reserved)],['Списано',rub(a.spent)],['Доступно',rub(a.balance)]]}/><button onClick={()=>open('Журнал')}>Журнал решений →</button></section></>}
 {panel==='Журнал'&&<section><h2>Журнал смены</h2>{z.history.map((e:any)=><button className="entry16" key={e.seq} onClick={()=>open(names[e.id]?e.id:'Правила')}><small>{when(e.now)} · #{z.run}.{e.seq}</small><b>{names[e.id]||'Агент'}</b><span>{e.text}</span></button>)}
 {o.archive17?.map((b:any)=><details key={b.run}><summary>Смена № {b.run} · отель {sign(b.net)} · 8ty {sign(b.platform)}</summary>{b.history.map((e:any)=><p key={e.seq}>{names[e.id]} · {e.text}</p>)}</details>)}</section>}
 </Sheet18>}
  {tab===1&&<><section><div className="line16"><h2>Свободные ночи</h2>{director.p&&<button onClick={()=>open('План')}>Прогноз на январь →</button>}<small>Потенциал продления · модель</small></div>
 <div className="bars17">{a.t.days.map((d,i)=>{const sold=a.t.rooms.filter(r=>r.cells[i]).length+v.stays.filter(r=>r.day===i).length,holes=a.t.allOpen.filter(r=>r.day===i).length-v.stays.filter(r=>r.day===i).length
 return <button key={d} onClick={()=>open('offer')}><b>{holes}</b><i><em style={{height:100*holes/a.t.rooms.length+'%'}}/><span style={{height:100*sold/a.t.rooms.length+'%'}}/></i><small>{short(d)}</small></button>})}</div>
 <p>Синим показаны занятые ночи, зелёным — свободные сразу после выезда. Цифра над днём показывает, скольким гостям можно предложить продление.</p>{entry(calc('offer'))}</section><Board16 {...view}/></>}
 {tab===2&&<><section><h2>Канал приглашений</h2>{entry(calc('reach'))}<button onClick={()=>open('Итог')}>Экономика отеля и 8ty →</button></section><Guests16 {...view}/></>}
 {tab===3&&<><section><h2>Ресурсы смены</h2>{director.p&&<button onClick={()=>open('План')}>Закупки и график на январь →</button>}{!calc('linen')&&<button onClick={()=>open('linen')}>Бельё · {m.linen.sig.ready+m.linen.obtained} из {m.linen.need} →</button>}{tasks.filter(t=>t.tab===3).map(entry)}
 {!z.fault&&<button disabled={!owner||paused} onClick={()=>send('fault')}>Проверить отказ робота</button>}</section><Service16 {...view}/></>}
 </div>
 <div id="more18" className="tools18"><button aria-expanded={expanded==='data'} onClick={()=>expand(expanded==='data'?'':'data')}>{expanded==='data'?'Свернуть':(['Аналитика и сверка PMS','Сценарии загрузки','Воронка и каналы','Расчёт смен и закупок'][tab])} <ChevronRight size={17}/></button>
 {expanded==='guide'&&<button onClick={()=>expand('')}>Закрыть разбор</button>}</div>
 {expanded==='data'&&details}
 {expanded==='guide'&&<><small>Пошаговая проверка · отдельный расчёт без влияния на текущую смену</small>{rehearsal}</>}
 </>
}
