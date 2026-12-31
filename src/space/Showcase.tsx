import {investment} from './invest.mjs'
import React,{useState} from 'react'
import {Mountain, CalendarRange, Bot, ArrowUpRight, Clock, Building, Sparkles, Check, ShieldCheck, Banknote, Truck} from 'lucide-react'
const rub=(v:number)=>Math.round(v).toLocaleString('ru-RU')+' ₽'
function GuideValue({s}:any){
 const [requests,change]=useState(10),[fulfilled,orders]=useState(5)
 const paid=s.jobs.filter((j:any)=>j.partner&&j.attributed&&j.status==="done"&&j.paid)
 const used=s.jobs.filter((j:any)=>j.partner).reduce((a:number,j:any)=>a+j.cost,0)
 return <div className="vGuide">
 <label>Запросы за неделю · {requests}<input type="range" min={0} max={20} value={requests} onChange={e=>{change(+e.target.value);orders(Math.min(fulfilled,+e.target.value))}}/></label>
 <label>Оплачены и исполнены по инвайту · {fulfilled}<input type="range" min={0} max={requests} value={fulfilled} onChange={e=>orders(+e.target.value)}/></label>
 <p>Прогноз после расходов · <b>{((fulfilled*50000-requests*85)/100).toLocaleString('ru-RU')} ₽</b></p>
 <small>Запрос через сотрудника · 0,85 ₽. В режиме самостоятельного выбора · 0,05 ₽. Прогноз рассчитан для запросов через сотрудника.</small>
 <p>Демо за всё время · начислено {rub(paid.length*500)}, расходы {(used/100).toLocaleString('ru-RU')} ₽</p>
 </div>
}
const apps=[
 {name:'Гид по Алтаю',icon:Mountain,desc:'Прогулка появится в плане гостя.',cost:'от 0,05 ₽ за запрос',value:'500 ₽ отелю после оказания и оплаты по приглашению',to:10,link:'В план гостя'},
 {name:'Прогноз спроса',icon:CalendarRange,desc:'Проверьте свободные ночи и сравните акции.',cost:'Без оплаты в демо',value:'Загрузка и прогноз маржи по датам',to:11,link:'В шахматку'},
 {name:'План уборки',icon:Bot,desc:'Сопоставьте загрузку с возможностями смены.',cost:'Без оплаты в демо',value:'Дефицит смены в минутах',to:13,link:'К ресурсам'},
 {name:'TravelLine PMS',icon:Building,desc:'Проверьте права на изменение тестовых броней.',cost:'Тариф по договору',value:'Подтверждение действий через Demo PMS',to:3,link:'К размещению'}
]
export function Plugins({s,nav,run,connect,write,g,adjust}:any){
 const [filter,set]=useState('')
 const [installed,toggle]=useState(false)
 const flags=[s.partner,g.connected,g.robot,write]
 return <><div className="opLine"><input aria-label="Найти плагин" placeholder="Инструменты отеля" value={filter} onChange={e=>set(e.target.value)}/><button aria-pressed={installed} className={installed?'bsSelected':''} onClick={()=>toggle(!installed)}>Для отеля · {flags.filter(Boolean).length}</button><button onClick={()=>document.getElementById("guestServices")?.scrollIntoView()}>Для гостей · {Object.keys(s.access||{}).length} подключено ↓</button><small>Без внешних списаний</small>{s.calls?.some((c:any)=>c.state==='held')&&<button className="bsPrimary" onClick={()=>document.getElementById('connectPending')?.scrollIntoView({block:'center'})}>Проверить резервы · {s.calls.filter((c:any)=>c.state==='held').length}</button>}</div>
 <div className="bsDuo">{apps.map(({name,icon:Icon,desc,cost,value,to,link},i)=>{
 if((installed&&!flags[i])||!(name+desc+value).toLowerCase().includes(filter.toLowerCase()))return null
 const flip=()=>i===0?run('partner'):i===3?connect():adjust(i===1?{connected:!g.connected}:{robot:!g.robot})
 const locked=[1,2].includes(i)&&g.status!=='draft'
 return <div key={name} className="bsBox appTile"><div className="bsBetween"><i className={"vApp vApp"+i}><Icon size={23}/></i><small>{flags[i]?'Подключено':'Доступно'}</small></div><h2>{name}</h2><p>{desc}</p><b>{value}</b><small>Расход отеля · {cost}</small>
 <details><summary>Что изменится</summary><p>{["После выбора гостем заявка поступит сотруднику. За подключение не платите. При возврате вознаграждение сторнируется.","Проверка доступности перед согласованием кампании. Данные недели учебные.","Шесть уборок освободят 45 минут с учётом проверки. Назначения персоналу не отправляются.","Проверьте заселение и подтверждение услуг. Финансовые операции извне недоступны."][i]}</p>{i===0&&<GuideValue s={s}/>}</details>
 <div className="bsRow">{flags[i]&&<button className="bsPrimary" onClick={()=>nav(link===apps[0].link&&s.invite!=='opened'?3:to)}>{i===0&&s.invite!=='opened'?'К приглашению':link}<ArrowUpRight size={16}/></button>}
 {(!flags[i]||i!==3)&&<button disabled={locked} onClick={flip}>{locked?'Условия зафиксированы':flags[i]?'Отключить':i===3?'Настроить PMS':'Подключить'}</button>}</div></div>})}
 {!apps.some((a,i)=>(!installed||flags[i])&&(a.name+a.desc+a.value).toLowerCase().includes(filter.toLowerCase()))&&<p>Нет подходящих подключений. <button onClick={()=>{set('');toggle(false)}}>Сбросить</button></p>}</div></>
}
const equipment=[
 {name:'Доставка в номер',maker:'KEENON',icon:Truck,price:1200000,lease:35000,desc:'Проверить пороги, лифт, связь и передачу гостю.'},
 {name:'Уборка помещений',maker:'Pudu Robotics',icon:Bot,price:1600000,lease:48000,desc:'Проверить покрытие, перепады высот и доступность станции.'},
 {name:'Умный номер',maker:'SberDevices',icon:Sparkles,price:90000,lease:2900,desc:'Проверить сеть, совместимость и очистку данных после выезда.'}
]
export function Equipment({photos,s,save,nav,shift}:any){
 const d=s.deviceCase?.settings
 const [saving,changeSaving]=useState<number>(d?.saving??21000)
 const [idx,choose]=useState<number>(d?.idx??0),[months,m]=useState<number>(d?.months??36),[advance,a]=useState<number>(d?.advance??20),[rate,r]=useState<number>(d?.rate??18),[mode,set]=useState<string>(d?.mode??'Кредит')
 const current=equipment[idx]
 const [jobs,volume]=useState<number>(d?.jobs??(shift?.next7?.bookings?Math.round(shift.next7.bookings*30/7):450))
 const [checked,check]=useState(!!d?.checked&&!d?.unsafe),[unsafe,block]=useState(!!d?.unsafe),[manual,override]=useState(!!d?.manual),[leasePrice,leaseSet]=useState<number>(d?.leasePrice??current.lease)
 const effect=idx===0&&!manual?jobs*55-12000:saving
 const calc=(device:any,type:string)=>investment({price:device.price,months,advance,rate,mode:type,lease:device===current?leasePrice:device.lease,saving:effect})
 const summary=calc(current,mode),floor=Math.ceil((summary.equivalent+12000)/55)
 function stage(){
  const entry={...summary,settings:{idx,mode,months,advance,rate,jobs,saving,leasePrice,checked,unsafe,manual},name:current.name,mode,idx,effect,jobs,status:checked&&!unsafe&&summary.net>0?'Готово к пилоту':'Нужна проверка'}
  save({...s,deviceCase:entry,log:[{time:new Date().toISOString(),text:current.name+' · '+entry.status,ref:'Техника'},...s.log]})
 }
 const monthly=(p:number)=>calc(equipment.find(d=>d.price===p),'Кредит').payment
 return <><div className="bsBetween"><div className="bsRow">{['Кредит','Лизинг','Покупка'].map(x=><button key={x} className={mode===x?'bsSelected':''} onClick={()=>set(x)}>{x}</button>)}</div><small>Сценарии цен · без коммерческих предложений</small></div>
 <div className="bsGrid">{equipment.map(({icon:Icon,name,maker,price,lease},i)=><button key={maker} className="opDevice" aria-pressed={idx===i} onClick={()=>{if(i===idx)return;choose(i);leaseSet(lease);check(false);block(false);override(false);changeSaving([21000,28000,2500][i])}}>{photos?<img src={photos[i]} alt={maker}/>:<Icon size={50} strokeWidth={1.3}/>}<small>{maker} · {["Butlerbot W3","CC1","SberPortal"][i]}</small><b>{name}</b><strong>{rub(mode==='Покупка'?price:mode==='Лизинг'?(i===idx?leasePrice:lease):monthly(price))}{mode!=='Покупка'&&' / мес.'}</strong></button>)}</div>
 <div className="bsBox"><h2>{current.name}</h2><p>{current.desc}</p>{photos&&<small>Фото · {["RobotXShop","PB Tech","Технопарк"][idx]} · иллюстрация класса устройства</small>}
 {mode==='Кредит'&&<div className="bsGrid">{([['Срок, мес.',months,12,60,m],['Аванс, %',advance,0,80,a],['Ставка, %',rate,0,40,r]] as const).map(([label,v,min,max,setValue])=><label key={label}>{label} · {v}<input type="range" min={min} max={max} value={v} onChange={e=>setValue(+e.target.value)}/></label>)}</div>}
 <div className="opRows"><div>Цена<b>{rub(current.price)}</b></div>{mode!=='Покупка'&&<><div>Аванс<b>{rub(current.price*(mode==='Лизинг'?0.2:advance/100))}</b></div><div>Всего<b>{rub(mode==='Кредит'?current.price*advance/100+monthly(current.price)*months:current.lease*36+current.price*.21)}</b></div></>}</div><small>{mode==='Лизинг'?'36 месяцев, 20% аванс, 1% выкуп.':mode==='Кредит'?'Аннуитет, без комиссий и страховки. Округление до рубля.':'Разовый платёж.'} Доступность поставки требует проверки.</small>
 {idx===0&&<div><p>{shift?.next7?.bookings?'В снимке PMS '+shift.next7.bookings+' броней на ближайшие 7 дней. Стартовая модель — одна доставка на бронь с пересчётом на 30 дней.':'Количество доставок задаётся в модели.'} За доставку высвобождается 10 минут × 550 ₽/ч × 60% = 55 ₽. Обслуживание обходится в 12 000 ₽ в месяц.</p>
 <label>Доставок в месяц · {jobs}<input aria-label="Доставок в месяц" type="range" min="0" max="2000" value={jobs} onChange={e=>{volume(+e.target.value);override(false)}}/></label>
 <p>Порог окупаемости с учётом всех выплат — {floor} доставок в месяц. Время сотрудников даёт денежную экономию только при фактическом снижении расходов.</p></div>}
 {mode==='Лизинг'&&<label>Платёж в месяц · {rub(leasePrice)}<input type="range" min="0" max="100000" step="500" value={leasePrice} onChange={e=>leaseSet(+e.target.value)}/></label>}
 <details open={idx!==0}><summary>Указать экономию вручную</summary><label>После обслуживания · {rub(effect)} / мес.<input type="range" min="0" max="100000" step="500" value={Math.max(0,effect)} onChange={e=>{override(true);changeSaving(+e.target.value)}}/></label></details>
 <div className="mkNumbers"><div><small>Первый взнос</small><b>{rub(summary.deposit)}</b></div><div><small>Каждый месяц</small><b>{rub(summary.payment)}</b></div><div><small>Выкуп</small><b>{rub(summary.end)}</b></div></div>
 <h2>{rub(summary.net)} за {summary.length} мес.</h2><p>Экономия после обслуживания {rub(effect*summary.length)} − выплаты {rub(summary.total)}. {summary.net<=0?'Агент рекомендует отложить покупку.':'Агент предлагает проверить эффект на пилоте.'}</p>
 <details><summary>Сравнить полную стоимость</summary>{['Кредит','Лизинг','Покупка'].map(m=>{const r=calc(current,m);return <p key={m}>{m} · {rub(r.total)} за {r.length} мес. · {rub(r.equivalent)} в среднем за месяц</p>})}<p>Сроки могут отличаться. Остаточная стоимость и дисконтирование исключены.</p></details>
 <h3>Готовность к пилоту</h3><div className="vChips"><button disabled={unsafe} aria-pressed={checked} onClick={()=>check(!checked)}>{checked?'Площадка проверена':'Подтвердить проверку'}</button><button aria-pressed={unsafe} onClick={()=>{block(!unsafe);check(false)}}>{idx===2?'Сеть недоступна':'Заснеженный маршрут'}</button></div>
 <p>{unsafe?'Автоматизация заблокирована. Нужна ручная проверка сотрудником. Задание не отправлялось.':checked?'Проверка отмечена в демо.':'Сначала проверьте условия установки на объекте.'}</p>
 <div className="bsRow"><button className="bsPrimary" onClick={stage}>Сохранить расчёт</button><button onClick={()=>nav(6)}>Финансы ↗</button><button onClick={()=>nav(11,3)}>План смены ↗</button></div>
 {s.deviceCase&&<p role="status">Сохранено · {s.deviceCase.mode} · {s.deviceCase.name} · {s.deviceCase.status} · {rub(s.deviceCase.net)}. Демо без заказа.</p>}
 </div></>
}
