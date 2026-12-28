import React,{useEffect,useRef,useState} from 'react'
import {ArrowRight,ArrowUp,ChevronRight,Check,Pause,Play,Sparkles} from 'lucide-react'
import {prior20,fresh20,periods20,plan20,advance20,stages20,channels20} from './director20.mjs'
import {local20,prompt20,summary20} from './talk20.mjs'
import {short,rub} from './control.mjs'
import './director20.css'
const sign=(n:number)=>(n>0?'+':'')+rub(n)
const headings=['Согласовать план','Получить отклики','Подтвердить закупку','Утвердить график','Следующая неделя']
const modes=['approve','respond','purchase','service','next']
export function useDirector20(ctx:any,z:any,paused:boolean,panel:string){
 const {o,shift,stats,g}=ctx,owner=g.role==='owner'
 const periods=periods20(stats,shift)
 const s:any=o.director20||fresh20()
 const p:any=plan20(s,periods)
 const blocked=paused||!owner
 const ref=useRef<any>(null)
 const [busy,wait]=useState(false)
 const [editing,edit]=useState(false)
 useEffect(()=>edit(false),[panel,s.stage])
 const run=(type:string,value?:any,auto=false)=>{
  if(blocked||!p)return
  const next=advance20(s,periods,{type,value,auto,seq:s.seq})
  if(next!==s)ctx.persist({director20:next},'Январь · '+next.events[0].text)
 }
 const running=!(editing&&s.stage===1)&&p&&!s.hold&&!blocked&&(s.stage===1||s.stage===2&&s.config.buyAuto||s.stage===3&&s.config.serviceAuto)
 useEffect(()=>{
  if(!running)return
  const h=setTimeout(()=>run(modes[s.stage],undefined,true),Math.max(300,(s.at||Date.now())+(s.stage===1?9500:5200)-Date.now()))
  return ()=>clearTimeout(h)
 },[ctx.s,s.stage,running])
 const bridge=(window as any).manager20
 const commit=(record:any)=>{if(owner)ctx.persist({director20:{...s,chat:[...s.chat,record].slice(-30)}})}
 ref.current={s,commit}
 useEffect(()=>{const active=ref;active.current={s,commit};return ()=>{active.current=null}},[])
 const ask=async(text:string,ai=false)=>{
  if(!p||!owner||busy||!text.trim())return
  const question=text.trim().slice(0,1000)
  const record=local20(question,s,periods,null)
  if(bridge&&ai){
   wait(true)
   const start=s.seq
   try{
    const reply=await bridge(prompt20(s,p,question,{limit:z.cap,alerts:z.reason19?.slice(0,3).map((r:any)=>r.text)}))
    ref.current?.commit({...record,text:(ref.current.s.seq!==start?'План изменился во время ответа. ':'')+reply,model:true})
   }catch{ref.current?.commit({...record,text:'Модель не ответила. '+record.text})}
   finally{wait(false)}
  }else commit(record)
 }
 return {periods,s,p,run,edit,blocked,running,ask,busy,bridge:!!bridge,owner,reset:()=>{if(owner&&!s.hold&&s.stage===4)ctx.persist({director20:fresh20()})}}
}
export function Outlook20({d,open}:any){
 if(!d.p)return null
 const {p,s}=d,{row,base,current:t}=p
 const initial=Math.round(base.nights/5.04)
 return <section className="out20"><div>
 <div className="kicker20"><Sparkles size={16}/>План агента · {row.label} · модель</div>
 <h2>{s.stage===4?'Вклад за неделю '+sign(t.net):s.hold||d.blocked&&s.stage?'План на паузе':s.stage?(d.running?'Исполняю план · ':'Нужно решение · ')+stages20[s.stage].toLowerCase():initial<p.c.target?'Загрузка ниже цели на '+(p.c.target-initial)+' п. п.':'Проверил план загрузки'}</h2>
 <p>{row.pms} броней в PMS. {t.channel==='none'?'Сохраняю прямой тариф.':channels20[t.channel]+' −'+t.discount+'% · '+(s.responses==null?'ожидаю':'получено')+' '+t.extra+' новых броней.'} {t.ops.packs} уп. для кухни · {t.ops.robot?'ТО '+short(row.days[t.ops.day]):'уборка вручную'}.</p>
 <div className="buttons18"><button className="primary16" onClick={()=>open('План')}>Открыть план <ArrowRight size={16}/></button><button onClick={()=>open('Диалог')}>Обсудить с 8ty</button></div></div>
 <button className="outGraph20" onClick={()=>open('План')}><small>Загрузка · {s.responses==null?'прогноз':'по откликам'}</small><b>{initial}% → {t.ops.occ}%</b><i><em style={{width:initial+'%'}}/><span style={{width:Math.max(0,t.ops.occ-initial)+'%'}}/></i><small>{s.stage===4?'Сверено':'Ожидаемый вклад'} · {sign(t.net)}</small></button></section>
}
function Rows20({rows}:any){return <>{rows.map(([key,value]:any)=><div className="line16" key={key}><span>{key}</span><b>{value}</b></div>)}</>}
export function Plan20({d,open}:any){
 const {s,p,periods,run,blocked,running}=d
 const {base,row,c,chosen:t,current:r,options}=p
 const [selected,pick]=useState(0),[reply,enter]=useState(''),[confirm,check]=useState(false)
 const update=(patch:any)=>run('configure',{...c,...patch})
 const total=s.history.reduce((n,h)=>n+h.net,0),last=s.history.at(-1),finished=s.stage===4&&s.week===periods.length-1
 const fields=[['target','Цель загрузки',20,90,1,'%'],['limit','Лимит расходов',0,300000,1000,'₽'],['discount','Максимальная скидка',0,20,5,'%'],['boost','Дополнительные прямые брони',0,150,1,''],['stock','Запас на кухне',0,600,1,'порц.']]
 const estimated=Math.round(base.nights/5.04)
 return <>
 <section><div className="line16"><h2>{row.label}</h2><button onClick={()=>open('Диалог')}>Обсудить →</button></div>
 <p>{summary20(s,p)}</p>
 {s.stage>=2&&t.ops.packs!==r.ops.packs&&<p>После откликов изменил закупку с {t.ops.packs} до {r.ops.packs} уп. Бюджет кухни {sign(r.ops.goods-t.ops.goods)} к плану.</p>}
 <div className="steps20">{['План','Спрос','Кухня','Уборка','Итог'].map((l,i)=><div key={l} className={s.stage===i?'now20':s.stage>i?'done20':''}><i>{s.stage>i?<Check size={14}/>:i+1}</i>{l}</div>)}</div>
 <div className="hint20" aria-live="polite"><b>{s.hold?'На паузе':s.stage===0?p.why:s.events[0]?.text}</b>
 <p>{s.stage===0?(t.channel==='none'?'Без кампании. ':'Кампания требует решения управляющего. ')+[c.buyAuto?'Закупка по правилу':'Закупку согласовать',c.serviceAuto?'график по правилу':'график согласовать'].join(', ')+'.':running?'Следующий шаг агент выполнит сам. Можно поставить план на паузу.':s.stage===4?'Итого за '+s.history.length+' нед. · '+sign(total)+'. '+(t.impressions?'Прогноз откликов для такой же кампании теперь '+Math.round(t.impressions*prior20(s.history,t.channel,t.discount).rate)+' вместо '+t.expected+'.':'Без кампании оценка отклика не меняется.'):'Ожидаю решения управляющего.'}</p>
 {s.stage===1&&<label>Смоделировать число откликов<input type="number" aria-label="Отклики кампании" value={reply} placeholder={'Авто · до '+t.impressions} min="0" max={t.impressions} onChange={e=>{enter(e.target.value);d.edit(e.target.value!=='')}}/></label>}
 {blocked&&<small>Проверьте доступ владельца, состояние PMS и паузу агента.</small>}
 <div className="buttons18">{!finished&&!s.hold&&<button className="primary16" disabled={blocked||(!s.stage&&p.blocked)||(s.stage===1&&reply!==''&&(!Number.isInteger(+reply)||+reply<0||+reply>t.impressions))} onClick={()=>{run(modes[s.stage],s.stage===1&&reply!==''?+reply:undefined);enter('')}}>{headings[s.stage]} <ArrowRight size={15}/></button>}
 {s.stage>0&&s.stage<4&&<button disabled={blocked} onClick={()=>run('hold')}>{s.hold?<Play size={15}/>:<Pause size={15}/>}{s.hold?'Продолжить':'Пауза плана'}</button>}
 {s.stage===1&&<button disabled={blocked} onClick={()=>run('withdraw')}>Снять резерв</button>}</div></div>
 <Rows20 rows={[[ 'Сейчас → с кампанией',estimated+'% → '+r.ops.occ+'%'],['Цель',c.target+'%'],['Лимит на неделю',rub(c.limit)],['В резерве / списано',rub(p.reserve)+' / '+rub(p.spent)],['Осталось вне резерва',rub(c.limit-p.reserve-p.spent)]]}/>
 <small>Будущая неделя имеет отдельный бюджет. До согласования максимальная потребность с учётом откликов — {rub(t.risk)}. Расходы текущей смены сюда не входят.</small>
 {!s.stage&&<details><summary>Изменить условия и полномочия</summary>{fields.map(([id,label,min,max,step,u]:any)=><label className="range19" key={id}><span>{label}<b>{c[id]} {u}</b></span><input type="range" min={min} max={max} step={step} disabled={blocked} value={c[id]} onChange={e=>update({[id]:+e.target.value})}/></label>)}
 <label className="line16">Канал<select value={c.channel} disabled={blocked} onChange={e=>update({channel:e.target.value})}>{Object.entries({auto:'Выбор агента',...channels20}).map(([key,l])=><option key={key} value={key}>{l}</option>)}</select></label>
 {Object.entries({robot:'Робот доступен',buyAuto:'L3 · закупка в пределах плана',serviceAuto:'L3 · выбрать и перенести ТО'}).map(([k,l])=><label className="check20" key={k}><input type="checkbox" checked={c[k]} disabled={blocked} onChange={e=>update({[k]:e.target.checked})}/>{l}</label>)}</details>}
 </section>
 <section><h2>Как связаны решения</h2>
 <h3>1. Загрузка и привлечение</h3>
 <div className="bars17">{row.days.map((day,i)=><button key={i} title={r.ops.daily[i]+' из 72'} onClick={()=>pick(i)} aria-pressed={selected===i}><b>{r.ops.daily[i]}</b><i><em style={{height:r.ops.added[i]/.72+'%'}}/><span style={{height:base.usual[i]/.72+'%'}}/></i><small>{short(day)}</small></button>)}</div>
 <div className='hint20'>{short(row.days[selected])} · занято {r.ops.daily[selected]} из 72 · добавлено {r.ops.added[selected]} · уборка {r.ops.cleaning[selected]} мин{selected===r.ops.day?' · ТО':''}</div><small>Занятые номера из 72 · синим базовый спрос, зелёным добавленные брони. Модель.</small>
 <p>Охват {t.impressions} · прогноз {t.expected} откликов. {s.responses!=null?'Получено '+s.responses+', принято '+r.extra+' с учётом доступности.':''}</p>
 {options.map(o=><div key={o.channel+o.discount} className={'option20 '+(o===t?'best20':'')}><div><b>{channels20[o.channel]} {o.discount?'−'+o.discount+'%':''}</b><small>{o.reason||(o===t?'В плане':'Допустимо')} · {o.ops.occ}% загрузки</small></div><b>{sign(o.net)}</b></div>)}
 <h3>2. Кухня и поставки</h3><Rows20 rows={[[ 'Без кампании',r.without.packs+' уп.'],['Прогноз → план закупки',t.ops.packs+' → '+r.ops.packs+' уп.'],['На складе / нужно',c.stock+' / '+r.ops.portions+' порц.'],[s.stage>=3?'Закуплено':'Стоимость',rub(r.ops.goods)]]}/>
 <h3>3. Команда и робот</h3>
 <p>{!c.robot?'Робот недоступен. Все уборки выполняет команда.':(s.stage===4?'Назначил':'Предлагаю')+' ТО на '+short(row.days[r.ops.day])+'. '+(c.serviceAuto?'Наименьшая нагрузка среди дней с данными.':'Оставил штатный день до согласования.')}</p>
 <Rows20 rows={[[ 'Пиковая нагрузка',r.ops.peak+' мин'],['Доплата за смены',rub(r.ops.after)],['Экономия от переноса ТО',rub(r.ops.serviceSaving)]]}/>
 <small>Эффект графика уже входит в стоимость смен. Второй раз к марже его не прибавляю.</small></section>
 <section><h2>{s.stage===4?'Результат':'Прогноз'} · {sign(r.net)}</h2>
 <Rows20 rows={[[ 'Оплаты по акции',sign(r.sales)],['Обслуживание',sign(-r.variable)],['Привлечение',sign(-r.ads)],['Скидка существующему спросу',sign(-r.displacement)],['Разница закупок',sign(-r.stockDelta)],['Разница расходов на смены',sign(-r.labor)]]}/>
 <p>Сравнение с той же неделей без кампании. Платежи, размещение и доступы к СберПремьер симулируются.</p>
 <details><summary>Данные и допущения</summary><p>PMS · срез 27 декабря. {row.pms} броней, {rub(row.total)} по заездам. График использует веса доступных дневных строк. {row.days.filter((_,i)=>!base.eligible[i]).map(short).join(', ')||'Нет пропусков'} · даты без строк исключаю из автоматического ТО.</p>
 <p>Модель · две ночи на бронь, ещё 36 переходящих ночей и 0,7 ночи будущего спроса на бронь. ADR {rub(base.adr)}. Обслуживание 3 100 ₽ за ночь, риск замещения — 18% от меньшего из двух объёмов бронирований. Контакт 25 ₽ у партнёра или 12 ₽ напрямую.</p>
 <p>1,25 порции на занятую ночь с запасом 8%. Упаковка на 10 порций стоит 740 ₽. Одна уборка на две занятые комнаты, 40 мин. Мощность команды 540 мин плюс 180 мин с роботом. ТО занимает 180 мин. Доплата 10 ₽/мин.</p></details></section>
 <section><h2>Чему научился агент</h2><p>{last?'За '+last.label+' ожидал '+last.expected+' броней, получил '+last.extra+'. Ошибка прогноза вклада '+sign(last.net-last.forecast)+'.':'После сверки обновлю оценку отклика по каналу. Собственные полномочия агент не расширяет.'}</p>
 {last?.impressions>0&&<p>При тех же условиях · {channels20[last.channel]}, скидка {last.discount}%, {last.impressions} контактов. Прогноз откликов изменился с {Math.round(last.impressions*last.forecastRate)} до {Math.round(last.impressions*prior20(s.history,last.channel,last.discount).rate)}. {last.summary.ops.goods<last.expectedGoods?'Закупка меньше плана на '+rub(last.expectedGoods-last.summary.ops.goods)+'. Эту разницу отдельно к марже не прибавляю.':''}</p>}
 {s.history.map(h=><div className="option20" key={h.date}><span>{h.label}<small>{channels20[h.channel]} · {h.extra} броней</small></span><b>{sign(h.net)}</b></div>)}
 <Rows20 rows={[[ 'Сверено недель',s.history.length],['Вклад за эти недели',sign(total)]]}/>
 <small>Базовая конверсия 6,4% у партнёра и 3,8% напрямую с весом 200 контактов. Затем учитываю наблюдаемые отклики и охват с поправкой на скидку. Это локальная калибровка на демоданных.</small>
 <details><summary>Журнал исполнения</summary>{s.events.map((e,i)=><p key={i}>{periods[e.week].label} · {e.text} {e.amount?sign(e.amount):''}</p>)}</details>
 {finished&&<button disabled={blocked} onClick={()=>confirm?d.reset():check(true)}>{confirm?'Подтвердить сброс трёх недель':'Повторить с исходной оценкой'}</button>}</section>
 </>
}
export function Chat20({d,open}:any){
 const {s,p,ask,bridge,busy,run,owner,blocked}=d
 const [draft,type]=useState(''),[ai,model]=useState(bridge)
 const box=useRef<HTMLDivElement>(null)
 useEffect(()=>{if(box.current)box.current.scrollTop=box.current.scrollHeight},[s.chat.length,busy])
 const post=(q:string)=>{if(!busy&&q.trim()){ask(q,ai);type('')}}
 return <section><div className="line16"><h2>Диалог с 8ty</h2><button onClick={()=>open('План')}>К плану →</button></div>
 <small>{bridge?'Локальная модель доступна. Передаются вопрос, недавние реплики и расчёт.':'Автономный файл · диалог по расчётам. Для открытых вопросов доступен запуск с локальной моделью.'}</small>
 {bridge&&<label className="check20"><input type="checkbox" checked={ai} onChange={e=>model(e.target.checked)}/>Обсуждать с локальной моделью</label>}
 <div className="dialog20" ref={box} aria-live="polite">
 <p>{summary20(s,p)}</p>
 {s.chat.map((r,i)=><div key={i}><div className="user20">{r.q}</div><p>{r.text}</p>
 {r.proposal&&i===s.chat.length-1&&r.seq===s.seq&&!s.stage&&<div className="hint20"><b>Черновик условий</b><p>{channels20[r.proposal.channel]||'Выбор агента'} · скидка до {r.proposal.discount}% · лимит {rub(r.proposal.limit)} · цель {r.proposal.target}% · {r.proposal.robot?'с роботом':'без робота'}</p><button disabled={blocked||busy} className="primary16" onClick={()=>{run('configure',r.proposal);open('План')}}>Применить к расчёту</button></div>}</div>)}
 {busy&&<p>Анализирую варианты…</p>}</div>
 <div className="buttons18">{['Почему этот вариант?','А без робота?','Скидка до 10%, бюджет 30 тысяч','Чему научился?'].map(l=><button key={l} disabled={busy||!owner} onClick={()=>post(l)}>{l}</button>)}</div>
 <form onSubmit={e=>{e.preventDefault();post(draft)}} className="send20"><input aria-label="Вопрос о плане" maxLength={1000} value={draft} placeholder="Спросить или изменить условия…" onChange={e=>type(e.target.value)}/><button className="primary16" aria-label="Отправить вопрос" disabled={!draft.trim()||busy||!owner}><ArrowUp size={18}/></button></form>
 <small>Сообщения меняют только черновик. Для исполнения требуется согласование плана.</small></section>
}
