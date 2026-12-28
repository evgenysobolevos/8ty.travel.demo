import {Channels,Outcome,Cohort} from './Channels'
import React,{useState} from 'react'
import {ArrowRight,ChevronRight,ShieldCheck} from 'lucide-react'
import {channels,simulate,initialReach,batchKey,processBatch,rub,percent,short} from './control.mjs'
import {split} from './state.mjs'

const stages=['Без бота','После проверок','Отправлено','Доставлено','Открыли план','Активация','Первая задача решена','Повторное использование','Оплачено и исполнено','Вернулись после поездки']
const percentFields={pass:'Пройдут проверку',delivery:'Доставка',click:'Открытие',activate:'Активация',value:'Первая польза',use:'Использование повторно',buy:'Покупка',retention:'Возврат после покупки',fresh:'Новые пользователи',share:'Доля партнёрских заказов'}
const priceFields={margin:'Доп. маржа своей услуги',reward:'Отелю за партнёрский заказ',saving:'Экономия на решённой задаче',fee:'Плата отеля за кампанию',limit:'Лимит расходов отеля'}
function Lines({rows}:any){return <>{rows.map(([l,v]:any)=><div className="line13 value13" key={l}><span>{l}</span><b>{v}</b></div>)}</>}
export function Activation({ctx,audience}:any){
 const {o,reach:c,persist,p,m,real,nav,discuss,stats,s}=ctx
 const [owner,toggle]=useState(false),[view,mode]=useState(real?'Факт':'Каналы'),[why,explain]=useState(6)
 const set=(changes:any)=>persist({reach:{...c,...changes},batch:null})
 const fields=(labels:any,slider:boolean)=>Object.entries(labels).map(([k,l]:any)=><label key={k}>{l}{slider&&<b>{c[k]}%</b>}<input type={slider?'range':'number'} value={c[k]} min="0" max={slider?100:1000000} onChange={e=>set({[k]:Math.min(slider?100:1000000,Math.max(0,Math.floor(+e.target.value)))})}/></label>)
 const batch=o.batch?.id===batchKey(p,c)?o.batch:null
 const phase=batch?.phase,overlap=o.ledger?.find((e:any)=>e.from<=p.to&&e.to>=p.from)
 const fire=(event:string,text:string)=>{
  const updated=processBatch(o,p,event,new Date().toISOString())
  if(updated!==o)persist(updated,'Демо · '+p.scope+' · '+text)
 }
 const blocks=[p.missing>0&&'Заполните пропуски в данных',!m.sent&&'Нет аудитории',c.fee>c.limit&&'Превышен лимит',c.level===3&&ctx.g.role!=='owner'&&'Правило утверждает владелец',c.reward>c.rate&&'Доля отеля выше комиссии',overlap&&'За эти даты уже есть расчёт в журнале. Повторный запуск заблокирован.'].filter(Boolean)
 const a=stats?.allTime,h=stats?.guestReport,t=stats?.tg
 const paidPartners=s.jobs.filter((j:any)=>j.partner)
 return <>
 <div className="line13"><div className="segment13">{['Факт','Каналы','Модель','Журнал'].map(v=><button key={v} aria-pressed={view===v} onClick={()=>mode(v)}>{({Факт:"Результаты",Каналы:"Каналы",Модель:"Автоматизация",Журнал:"Журнал"} as any)[v]}</button>)}</div><button onClick={()=>nav(3)}>Каналы и приглашения <ChevronRight size={16}/></button></div>
 {view==='Каналы'&&<Channels {...{ctx,set,mode}}/>}
 {view==='Факт'&&<>{real?<><section className="sheet13"><div className="line13"><h2>Подключение по заездам</h2><button onClick={()=>mode("Каналы")}>Выбрать канал →</button></div><div className="metrics13"><div><strong>{p.max?p.bot:"—"}</strong>Брони в боте</div><div><strong>{p.max?p.candidates:"—"}</strong>До проверки</div><div><strong>—</strong>Первая решённая задача</div></div><p>{p.scope} · {p.bot} из {p.count} в боте ({percent(p.bot,p.count)}). Остальные {p.candidates} требуют проверки. Вход в бота не доказывает использование всех сервисов 8ty.</p></section>
 <div className="duo13"><section className="sheet13"><h2>Воронка Telegram</h2><small>За всё время · только путь из рассылки</small>
 {['База заезда','Отправлено','Прочитано','Реакция или ответ','Активация из Telegram'].map((l,i)=>{const ns=[a.base,t.sent,t.read,t.reacted,t.activated];return <div className="bar13" key={l}><div className="line13"><span>{l}</span><b>{ns[i]} · {percent(ns[i],ns[i-1]||a.base)}</b></div><div className="meter13"><i style={{width:ns[i]/a.base*100+'%'}}/></div></div>})}
 <p>Активировали {percent(t.activated,t.sent)} от отправленных. Не нашли в Telegram — {t.notFound}, ограничения и ошибки — {t.errors}.</p></section>
 <section className="sheet13"><h2>Все входы в бота</h2><small>Аналитика бота · за всё время</small><Lines rows={[['База отчёта',a.base],['Активировали',a.activated],['Написали',a.dialog],['С признаком покупки',a.buyersClassified],['Обращения',a.requests],['Закрыто ботом',a.bot],['С участием сотрудника',a.staff]]}/><p>Бот закрыл {percent(a.bot,a.requests)} обращений. Экономия не подтверждена без учёта времени персонала.</p></section></div>
 <div className="duo13"><section className="sheet13"><h2>Реестр приглашений</h2><Lines rows={[['Бронирований в базе',h.bookings],['Выдано инвайтов',h.invites],['Из них сегодня',h.today??'—'],['Активации',h.activated],['Уникальные гости в боте',h.unique]]}/><p>{h.activated} активаций реестра, {a.activated} в отчёте бота и {t.activated} через Telegram имеют разные основания. Их нельзя складывать. Для сверки нужны общие ID брони, гостя и приглашения.</p></section>
 <section className="sheet13"><h2>Продажи из обращений</h2><small>Классификация диалогов · не касса</small><Lines rows={a.categories.map((l:string,i:number)=>[l,a.salesClassified[i]])}/><p>Фактические CAC, удержание, первая решённая задача и LTV требуют событий по пользователям.</p></section></div></>:<section className="sheet13">Для этого режима требуется выгрузка отчётов отеля.</section>}</>}
 {view==='Модель'&&<>
 <div className="duo13">
 <section className="sheet13"><div className="line13"><h2>Подключение гостей</h2><small>Симуляция</small></div>
 <p>{p.candidates} кандидатов до проверок. Один основной контакт на бронь. Автоматическая отправка отключена.</p>
 <label className="select13">Канал и момент<select value={c.channel} onChange={e=>set({channel:+e.target.value,activate:channels[+e.target.value][3]})}>{channels.map(([l],i)=><option key={i} value={i}>{l}</option>)}</select></label>
 <div className="focus13"><b>Польза для гостя</b><span>{channels[c.channel][1]}</span></div>
 <details><summary>Настроить конверсию</summary><div className="form13">{fields({pass:percentFields.pass,activate:percentFields.activate,buy:percentFields.buy},true)}</div></details>
 <details><summary>Все коэффициенты</summary><div className="form13">{fields(Object.fromEntries(Object.entries(percentFields).filter(([k])=>!['pass','activate','buy'].includes(k))),true)}</div></details>
 <details><summary>Маржа, затраты и лимиты</summary><p>Суммы в рублях. Только прирост после прямых расходов. Экономию укажите при фактическом снижении затрат.</p><div className="form13">{fields(priceFields,false)}</div></details>
 <button className="link13" onClick={()=>persist({reach:initialReach(),batch:null})}>Вернуть допущения</button></section>
 <section className="sheet13"><h2>Воронка · модель</h2><small>Доля от предыдущего этапа</small>
 <div className="funnel13">{stages.map((l,i)=><button key={l} aria-pressed={why===i} onClick={()=>explain(i)}><i style={{width:100*m.stages[i]/Math.max(p.candidates,1)+'%'}}/><span>{l}</span><b>{m.stages[i]}</b><span>{percent(m.stages[i],m.stages[Math.max(i-1,0)])}</span></button>)}</div>
 <small>{['Брони минус уже подключённые.','Отмены, дубли, согласия, доступность канала и частота контактов требуют проверки.','Один контакт на подходящую бронь.','Подтверждена доставка или показ.','Переход по персональной ссылке.','Вход в 8ty, включая действующих пользователей.','Например, гость получил ответ от отеля или оформил трансфер.','Гость воспользовался ещё одной функцией.','Одна исполненная покупка на покупателя, возвраты исключены.','В этой модели отслеживаем повторное использование среди покупателей.'][why]}</small>
 </section></div>
 <section className="sheet13"><div className="line13"><h2>Экономика подключения</h2><div className="segment13"><button aria-pressed={!owner} onClick={()=>toggle(false)}>Отель</button><button aria-pressed={owner} onClick={()=>toggle(true)}>8ty · демо</button></div></div>
 <div className="moneyGrid13"><div><div className="amount13">{rub(owner?m.platform:m.hotel)}</div><small>{owner?'Доход 8ty после переменных затрат':'Вклад для отеля'} · прогноз</small>
 <p>{owner?'Новых пользователей — '+m.fresh+'. Расходы на привлечение с вознаграждением в расчёте на нового пользователя — '+(m.cac===null?'нет базы':rub(m.cac))+'. Будущая маржа не включена.':'Собственные заказы — '+m.own+', партнёрские — '+m.partner+'. Вознаграждение отелю предусмотрено для '+m.attributed+' сделок. В расчёте на бронь из аудитории — '+(p.candidates?rub(m.hotel/p.candidates):'нет базы')+'.'}</p></div>
 <div><Lines rows={(owner?[['Комиссии партнёров',m.commission],['Платёж отеля',m.fee],['Вознаграждение отелю',-m.reward],['ИИ, API и канал',-m.cost]]:[['Маржа собственных услуг',m.margin],['Доля партнёрских сделок',m.reward],['Сокращение затрат по допущению',m.saved],['Плата за 8ty',-m.fee]]).map(([k,v]:any)=>[k,rub(v)])}/></div></div>
 {owner&&<details><summary>Внутренние параметры · учебный доступ</summary><p>Канал {channels[c.channel][2]} ₽ за контакт. В этом прототипе обе роли доступны для проверки. Перед публикацией нужен серверный контроль прав.</p><div className="form13">{fields({rate:'Комиссия за заказ, ₽',ai:'ИИ и API на активацию, ₽'},false)}</div></details>}
 <details><summary>Сравнить восемь каналов</summary><p>Альтернативы на одной аудитории. Не суммировать. Ставки и конверсии условные.</p><div className="flowScroll"><table><thead><tr>{['Канал','₽ / контакт','Активации','Первые задачи','Эффект отеля',...(owner?['Результат 8ty']:[])].map(x=><th key={x}>{x}</th>)}</tr></thead><tbody>{channels.map(([l,,price,act],i)=>{const x=simulate(p.candidates,{...c,channel:i,activate:i===c.channel?c.activate:act});return <tr key={i}><td>{l}</td><td>{price}</td><td>{x.activated}</td><td>{x.value}</td><td>{rub(x.hotel)}</td>{owner&&<td>{rub(x.platform)}</td>}</tr>})}</tbody></table></div></details>
 </section>
 <Cohort {...{ctx,set,owner}}/>
 <section className="sheet13 idea13"><div className="opAgent13"><ShieldCheck size={18}/>Права · только учебная кампания</div>
 <div className="segment13">{['L1 · расчёт','L2 · согласование','L3 · по правилу'].map((l,i)=><button key={i} aria-pressed={c.level===i+1} onClick={()=>set({level:i+1})}>{l}</button>)}</div>
 <p>{audience}</p><small>Бюджет {rub(m.fee)} из {rub(c.limit)}. Один контакт на бронь. Выгрузка не содержит индивидуальных согласий. Ни один режим не отправляет сообщения.</small>
 {blocks.length>0&&<p>{blocks.join(' · ')}</p>}
 <div className="line13">{!blocks.length&&c.level>1&&(!phase?<button className="primary13" onClick={()=>fire('review','План подготовлен')}>Подготовить кампанию</button>:phase==='review'&&c.level===2?<button className="primary13" onClick={()=>fire('approve','Согласовано')}>Согласовать {rub(m.fee)}</button>:<button className="primary13" onClick={()=>fire(c.level===3?'auto':'run','Модель рассчитана')}>{c.level===3?'Применить правило в демо':'Смоделировать запуск'}</button>)}
 {phase&&phase!=='complete'&&<button onClick={()=>fire('cancel','Отменено')}>Отозвать</button>}
 {overlap&&<button onClick={()=>mode('Журнал')}>Открыть запись</button>}
 <button onClick={()=>discuss('Активация гостей',audience)}>Обсудить в Cowork <ArrowRight size={16}/></button></div></section>
 </>}
 {view==='Журнал'&&<><Outcome ctx={ctx}/><section className="sheet13"><h2>Кампании · симуляция</h2><p>Изолированный журнал сценариев. Результаты не зачисляются в кошелёк. Периоды защищены от повторного запуска.</p>
 {(o.ledger||[]).map((e:any)=><details key={e.id}><summary>{short(e.from)} — {short(e.to)} · {channels[e.channel][0]} · {rub(e.hotel)}</summary><p>L{e.level} · {new Date(e.time).toLocaleString('ru-RU')} · {e.activated} активаций · {e.orders} заказов · плата {rub(e.fee)}. {owner?'Эффект 8ty '+rub(e.platform):''}</p></details>)}
 {!o.ledger?.length&&<small>Нет запусков. Согласуйте модель на вкладке «Автоматизация».</small>}</section>
 <section className="sheet13"><h2>Партнёрские заказы · демо</h2><p>Правило модели — первая поездка нового гостя по приглашению отеля, после исполнения и оплаты. В тестовых заказах признак приглашения заменяет проверку первой поездки. Отмена или возврат снимает начисление. Независимый вход не создаёт права отеля на комиссию. Рейтинг предложений не зависит от доли.</p>
 {paidPartners.map((j:any)=><div className="line13" key={j.id}>{j.id} · {j.attributed?'Приглашение':'Прямой вход'}<b>Отель {rub(split(j).hotel)} {owner?'· 8ty '+rub(split(j).platform):''}</b></div>)}
 {stats?.wallet&&<p>Остаток по срезу админки · {stats.wallet.available.toLocaleString('ru-RU')} кредитов. Курс к рублю не задан.</p>}
 <button onClick={()=>nav(6)}>Wallet и Ledger →</button></section></>}
 </>
}
