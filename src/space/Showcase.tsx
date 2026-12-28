import React,{useState} from 'react'
import {Mountain, CalendarRange, Bot, ArrowUpRight, Clock, Building, Sparkles, Check, ShieldCheck, Banknote, Truck} from 'lucide-react'
const rub=(v:number)=>Math.round(v).toLocaleString('ru-RU')+' ₽'
const apps=[
 {name:'Гид по Алтаю',icon:Mountain,desc:'Прогулка появится в плане гостя.',cost:'0,85 ₽ за запрос',value:'500 ₽ отелю после оказания и оплаты по приглашению',to:10,link:'В план гостя'},
 {name:'Прогноз спроса',icon:CalendarRange,desc:'Проверьте свободные ночи и сравните акции.',cost:'Без оплаты в демо',value:'Загрузка и прогноз маржи по датам',to:11,link:'В шахматку'},
 {name:'План уборки',icon:Bot,desc:'Сопоставьте загрузку с возможностями смены.',cost:'Без оплаты в демо',value:'Дефицит смены в минутах',to:13,link:'К ресурсам'},
 {name:'TravelLine PMS',icon:Building,desc:'Проверьте права на изменение тестовых броней.',cost:'Тариф по договору',value:'Подтверждение действий через Demo PMS',to:3,link:'К размещению'}
]
export function Plugins({s,nav,run,connect,write,g,adjust}:any){
 const [filter,set]=useState('')
 const [installed,toggle]=useState(false)
 const flags=[s.partner,g.connected,g.robot,write]
 return <><div className="opLine"><input aria-label="Найти плагин" placeholder="Поиск по задачам" value={filter} onChange={e=>set(e.target.value)}/><button aria-pressed={installed} className={installed?'bsSelected':''} onClick={()=>toggle(!installed)}>Подключены · {flags.filter(Boolean).length}</button><small>Модельные условия · без списаний</small></div>
 <div className="bsDuo">{apps.map(({name,icon:Icon,desc,cost,value,to,link},i)=>{
 if((installed&&!flags[i])||!(name+desc+value).toLowerCase().includes(filter.toLowerCase()))return null
 const flip=()=>i===0?run('partner'):i===3?connect():adjust(i===1?{connected:!g.connected}:{robot:!g.robot,extra:0})
 const locked=[1,2].includes(i)&&g.status!=='draft'
 return <div key={name} className="bsBox appTile"><div className="bsBetween"><Icon size={28}/><small>{flags[i]?'Подключено':'Доступно'}</small></div><h2>{name}</h2><p>{desc}</p><b>{value}</b><small>Расход отеля · {cost}</small>
 <div className="bsRow">{flags[i]&&<button className="bsPrimary" onClick={()=>nav(link===apps[0].link&&s.invite!=='opened'?3:to)}>{i===0&&s.invite!=='opened'?'К приглашению':link}<ArrowUpRight size={16}/></button>}
 {(!flags[i]||i!==3)&&<button disabled={locked} onClick={flip}>{locked?'Условия зафиксированы':flags[i]?'Отключить':i===3?'Настроить PMS':'Подключить'}</button>}</div></div>})}
 {!apps.some((a,i)=>(!installed||flags[i])&&(a.name+a.desc+a.value).toLowerCase().includes(filter.toLowerCase()))&&<p>Нет подходящих подключений. <button onClick={()=>{set('');toggle(false)}}>Сбросить</button></p>}</div></>
}
const equipment=[
 {name:'Доставка в номер',maker:'KEENON',icon:Truck,price:1200000,lease:35000,desc:'Проверить пороги, лифт, связь и передачу гостю.'},
 {name:'Уборка помещений',maker:'Pudu Robotics',icon:Bot,price:1600000,lease:48000,desc:'Проверить покрытие, перепады высот и доступность станции.'},
 {name:'Умный номер',maker:'SberDevices',icon:Sparkles,price:90000,lease:2900,desc:'Проверить сеть, совместимость и очистку данных после выезда.'}
]
export function Equipment(){
 const [idx,choose]=useState(0),[months,m]=useState(36),[advance,a]=useState(20),[rate,r]=useState(18),[mode,set]=useState('Кредит')
 const current=equipment[idx]
 const monthly=(v:number)=>v*(1-advance/100)*(rate?(rate/1200)/(1-(1+rate/1200)**(-months)):1/months)
 return <><div className="bsBetween"><div className="bsRow">{['Кредит','Лизинг','Покупка'].map(x=><button key={x} className={mode===x?'bsSelected':''} onClick={()=>set(x)}>{x}</button>)}</div><small>Сценарии цен · без коммерческих предложений</small></div>
 <div className="bsGrid">{equipment.map(({icon:Icon,name,maker,price,lease},i)=><button key={maker} className="opDevice" aria-pressed={idx===i} onClick={()=>choose(i)}><Icon size={50} strokeWidth={1.3}/><small>{maker}</small><b>{name}</b><strong>{rub(mode==='Покупка'?price:mode==='Лизинг'?lease:monthly(price))}{mode!=='Покупка'&&' / мес.'}</strong></button>)}</div>
 <div className="bsBox"><h2>{current.name}</h2><p>{current.desc}</p>
 {mode==='Кредит'&&<div className="bsGrid">{([['Срок, мес.',months,12,60,m],['Аванс, %',advance,0,80,a],['Ставка, %',rate,0,40,r]] as const).map(([label,v,min,max,setValue])=><label key={label}>{label} · {v}<input type="range" min={min} max={max} value={v} onChange={e=>setValue(+e.target.value)}/></label>)}</div>}
 <div className="opRows"><div>Цена<b>{rub(current.price)}</b></div>{mode!=='Покупка'&&<><div>Аванс<b>{rub(current.price*(mode==='Лизинг'?0.2:advance/100))}</b></div><div>Всего<b>{rub(mode==='Кредит'?current.price*advance/100+monthly(current.price)*months:current.lease*36+current.price*.21)}</b></div></>}</div><small>{mode==='Лизинг'?'36 месяцев, 20% аванс, 1% выкуп.':mode==='Кредит'?'Аннуитет, без комиссий и страховки. Округление до рубля.':'Разовый платёж.'} Доступность поставки требует проверки.</small></div></>
}
