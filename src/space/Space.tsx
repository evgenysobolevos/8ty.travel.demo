import {mount32} from './Revenue32.mjs'
import {mount27} from './revenue27.mjs'
import Commercial26 from './Commercial26'
import Guests21 from './Guests21'
import {syncShift} from './autopilot.mjs'
import {respond} from './mission.mjs'
import {usePulse} from "./Pulse"
import {append,activeCase,resolve} from "./cowork.mjs"
import Today from "./Today"
import {catalogOrders,catalogRequest,awaitingQuote} from './catalogBridge.mjs'
import {reconcileWelcome} from './morning.mjs'
import {needsReview} from './state.mjs'
import {Authority,Roles} from './Authority'
import {BusinessFinance} from './BusinessFinance'
import {Market,Wallet as AgentWallet} from './Market'
import {mount35} from './Profile35.mjs'
import {Switcher, Trend, Timeline} from './Workday'
import './refine.css'
import {Desk} from "./Desk"
import React, { useState, useEffect } from "react";
import { CalendarRange, ChartNoAxesCombined, Megaphone, Layers3 } from "lucide-react"
import {Control} from './Control'
import {Operations} from "./Operations"
import {Equipment, Plugins} from "./Showcase"
import {initialGrowth, estimate, phases} from "./growth.mjs"
import "./operations.css"
import {
  LayoutGrid,
  Sparkles,
  Users,
  Store,
  Network,
  Wallet,
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  Menu,
  X,
  Car,
  Sun,
  Flower2,
  Waves,
  MapPin,
  Check,
  History,
  MonitorSmartphone,
  Inbox,
  Eye,
  Send,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { Logo, money } from "../components";
import { active, labels, step, totals, seed, split } from "./state.mjs";
import { pmsBookings } from "../pms.mjs";
import raw from "./data.json";

const data: any = raw,
  stats = data.stats;
const images = [
  "/assets/cheposh-hero.jpg",
  "/assets/cheposh-room.jpg",
  "/assets/cheposh-restaurant.jpg",
];
const [hotel, room, food] = images;
const pages = [
  ["Сегодня", LayoutGrid],
  ["Агент", Sparkles],
  ["Заявки", Inbox],
  ["Гости", Users],
  ["Мой отель", Store],
  ["8ty Connect", Network],
  ["Финансы", Wallet],
  ["Устройства и роботы", MonitorSmartphone],
  ["Полномочия", SlidersHorizontal],
  ["Активность", History],
  ["План гостя", Eye], ["Операции", CalendarRange], ["Привлечение",Megaphone], ["Оптимизация",Layers3], ["Продажи",ChartNoAxesCombined],
] as const;
const stages = [
  ["UI-233", "Трансфер", "Из аэропорта в Чепош", "11 октября · 12:00", Car],
  ["UI-001", "Меню", "Завтрак «Сила Чепоша»", "12 октября · 09:00", Sun],
  ["UI-235", "Экскурсии", "Алтайский Марс", "12 октября · 10:00", MapPin],
  ["UI-196", "СПА", "Восстанавливающий массаж", "13 октября · 11:00", Flower2],
  ["UI-208", "Бани", "Аренда малой бани", "13 октября · 18:00", Waves],
] as const;
const fmt = (n: number) => n.toLocaleString("ru-RU");
const key =
  "8ty-space-v1-cheposh-" + (data.privateData ? "internal" : "sample");
const titles = [
  "Чепош Парк",
  "Агент отеля",
  "Заявки гостей",
  "Гости и приглашения",
  "Мой отель",
  "8ty Connect",
  "Финансы",
  "Техника для отеля",
  "Полномочия агента",
  "История действий",
  "Поездка на Алтай","Шахматка","Привлечение","План ресурсов","Продажи",
];
const Mark = ({ children }: any) => <span className="bsMark">{children}</span>;
const Metric = ({ label, value, hint }: any) => (
  <div className="bsBox bsMetric">
    <small>{label}</small>
    <strong>{value}</strong>
    <small>{hint}</small>
  </div>
);
function Revenue32(props:any){
  const host=React.useRef<HTMLDivElement>(null)
  const latest=React.useRef(props)
  latest.current=props
  React.useLayoutEffect(()=>mount32(host.current!,{
    state:latest.current.s.revenue32,view:props.view,compact:props.compact,
    open:()=>latest.current.toggle(true),exit:props.view==='attract'?undefined:()=>latest.current.toggle(false),
    legacy:()=>latest.current.legacy(true),
    persist:(next:any,version:number)=>{
      const {s,save}=latest.current
      if((s.revenue32?.v??1)!==version)return false
      const text=next.events?.[0]?.text||'Обновлён коммерческий план'
      const ref=JSON.stringify(next.acquisition)!==JSON.stringify(s.revenue32?.acquisition)?'Привлечение':'Тарифы'
      return save({...s,revenue32:next,log:[{ref,time:new Date().toISOString(),text},...s.log]})
    }
  }),[props.compact,props.view])
  return <div style={{width:'100%',minWidth:0,gridColumn:'1 / -1'}} ref={host}/>
}

function Revenue27(props:any){
  const host=React.useRef<HTMLDivElement>(null)
  const latest=React.useRef(props)
  latest.current=props
  React.useLayoutEffect(()=>mount27(host.current!,{
    state:latest.current.s.revenue27,view:props.view,compact:props.compact,
    open:()=>latest.current.toggle(true),exit:()=>latest.current.toggle(false),
    persist:(next:any,version:number)=>{
      const {s,save}=latest.current
      if((s.revenue27?.v??1)!==version)return false
      save({...s,revenue27:next})
      return true
    }
  }),[props.compact,props.view])
  return <div style={{width:'100%',minWidth:0,gridColumn:'1 / -1'}} ref={host}/>
}

function Profile35({s,save,go,nav,query,allowed,closed}:any){
  const host=React.useRef<HTMLDivElement>(null)
  const latest=React.useRef({s,save,allowed,closed})
  latest.current={s,save,allowed,closed}
  useEffect(()=>{
    if(!host.current)return
    return mount35(host.current,{...data,overrides:s.overrides,embedded:true,query,profile:s.profile,meal:s.meal,byCar:s.byCar,
    orders:catalogOrders(s),openRequests:()=>nav(2),openRules:()=>nav(8),
    request:(x:any,l:number)=>{
      const ctx=latest.current
      const next=catalogRequest(ctx.s,x,l,ctx.allowed,ctx.closed)
      ctx.s=next
      ctx.save(next)
      return {jobs:catalogOrders(next),label:next.log[0].text}
    },pics:{hero:hotel,room,restaurant:food,breakfast:food,spa:data.spa||room,pool:hotel,...data.pics}},(snapshot:any)=>{
      const state=latest.current.s
      const overrides={...state.overrides}
      for(const [ref,p] of Object.entries<any>(snapshot.changes)){
        if(!data.items.some((x:any)=>x.ref===ref)&&ref!=='BUFFET')continue
        overrides[ref]={...overrides[ref],...p}
      }
      const event=snapshot.events[0]
      const log=event?[{ref:"Меню",time:new Date().toISOString(),text:event.label},...state.log]:state.log
      const next={...state,profile:structuredClone({...snapshot,orders:[]}),overrides,log};latest.current.s=next;latest.current.save(next)
    },()=>go("Hotel"))
  },[])
  return <div style={{gridColumn:'1 / -1',minWidth:0}}>
    <div ref={host}/>
    <div className="bsRow"><button onClick={()=>nav(1)}>Обсудить в Cowork</button><button onClick={()=>nav(5)}>8ty Connect</button><button onClick={()=>nav(10)}>План поездки</button></div>
  </div>
}
export default function Space({ account, go, connect, act }: any) {
  const [conflict,reportConflict]=useState(false)
  const [original]=useState(()=>{try{return localStorage.getItem(key)}catch{return null}})
  const lastWritten=React.useRef(original)
  const [s, set] = useState(() => {
    try {
      return reconcileWelcome(JSON.parse(original || "null") || seed(),data.items,data.shift?.observed,undefined);
    } catch {
      return seed();
    }
  });
  const meal=s.meal||'Не включён',car=!!s.byCar
  const [finder,find]=useState(false),[filter,setFilter]=useState('Все'),[origin,remember]=useState(0)
  const [rights,rightsSet]=useState<any>(s.rights||{})
  const [page, P] = useState(()=>document.querySelector('meta[name="8ty-commercial"]')?14:document.querySelector('meta[name="8ty-guests"]')?3:document.querySelector('meta[name="8ty-operations"]')?11:document.querySelector('meta[name="8ty-cowork"]')?1:0),
    [drawer, D] = useState(false),
    [query, Q] = useState(""),
    [pick, S] = useState<any>(null),
    [msg, M] = useState(""),
    [edit, E] = useState<any>(null),
    [limit, L] = useState(s.limit),
    [budget, B] = useState<number|string>(s.budget / 100),
    [mode, U] = useState(s.mode),
    [timeout, T] = useState(false),
    [axis, A] = useState("arrival"),
    [selected, W] = useState("2026-W52"),
    
    

    [reset, J] = useState(false);
  const write = account.integration?.permissions.includes("create");
  const items = [...data.items,...(stats?[{ref:"BUFFET",group:"Меню",category:"ЗАВТРАКИ",name:"Шведский стол",priceKop:195000}]:[])].map((a: any) => ({
    ...a,
    price: a.priceKop == null ? null : a.priceKop / 100,
    ...s.overrides[a.ref],
  }));
  const plans: any[] = stages.map(([ref, group, title, slot, icon]) => {
    const a = items.find((x: any) =>
      stats ? x.ref === ref : x.group === group,
    );
    return {
      ...a,
      title: a.name||title,
      slot,
      icon,
      auto: group === "Меню" || group === "Трансфер",
    };
  });
  if (s.partner || s.jobs.some((j: any) => j.partner && active(j)))
    plans.splice(4, 0, {
      ref: "partner-tour",
      name: "Прогулка с гидом",
      title: "Прогулка с гидом",
      group: "Партнёр",
      slot: "13 октября · 14:00",
      icon: MapPin,
      price: 10000,
      partner: true,
      auto: false,
    });
  const bookingId = "DEMO-" + account.hotel.id + "-1";
  const booking = account.integration
    ? pmsBookings(account).find((b: any) => b.id === bookingId)
    : null;
  const stay = (
    {
      confirmed: "Бронь подтверждена",
      checked_in: "Гости заселены",
      checked_out: "Гости выехали",
      cancelled: "Бронь отменена",
    } as any
  )[booking?.status];
  const closed =
    booking && ["checked_out", "cancelled"].includes(booking.status);
  function operate(operation: string) {
    if (write && act("pms_booking", { operation, bookingId }))
      M("Статус размещения обновлён в Demo PMS");
  }
  const open = s.jobs.filter(active),
    queue = open.filter(
      (j: any) => j.status === "queued" || j.status === "unknown",
    ),
    t = totals(s);
  const dataLabel = stats ? "Срез отеля · 28 дек 2026" : "Пример · демоданные";
  const [guestFocus,focusGuest]=useState<any>(null)
  const [legacy27,showLegacy27]=useState(false)
  const [revenueOpen,setRevenueOpen]=useState(false)
  const [opTab,showOperations]=useState(0)
  function nav(n: number,view?:number) {
    setRevenueOpen(false)
    showLegacy27(false)
    if(n!==3)focusGuest(null)
    if(n===11){
      const c=page===1?activeCase(s):null
      showOperations(view??c?.opsTab??0)
      if((c?.dayRun||c?.liveRun)&&view===c.opsTab){
        save({...s,operations:{...s.operations,classic:false,trainer:!!c.dayRun,board:c.liveRun===s.operations?.live17?.run?c.board:null,focus18:!c.board&&c.liveRun===s.operations?.live17?.run?c.dayRef:null}})
      }else if(c?.opsPeriod&&view===c.opsTab){
        const [from,to]=c.opsPeriod
        save({...s,operations:{...s.operations,from,to,classic:true,trainer:false,batch:null}})
      }
    }

    if(n===1&&page!==1)remember(page)
    M("");setFilter("Все")
    P(n);
    D(false);
    S(null);
    E(null);
    Q("");
    T(false);
    J(false);
    window.scrollTo(0, 0);
  }
  function save(next: any) {
    next=reconcileWelcome(next,data.items,data.shift?.observed,s);
    try {
      if(localStorage.getItem(key)!==lastWritten.current){
        reportConflict(true)
        return false
      }
      const raw=JSON.stringify(next)
      localStorage.setItem(key, raw)
      lastWritten.current=raw
    } catch {
      M("Изменения доступны только до закрытия страницы");
    }
    set(next)
    return true
  }
  const offerings=[...plans,...items.filter((x:any)=>!plans.some(a=>a.ref===x.ref))];
  function run(type: string, fields: any = {}) {
    try {
      const next = step(
        s,
        { type, ...fields },
        { allowed: write && booking && !closed, closed, items: offerings },
      );
      M(next.log[0].text);
      return save(next);
    } catch (e: any) {
      M(e.message);
      return false;
    }
  }
  useEffect(() => {
    if (!msg) return;
    const id = setTimeout(() => M(""), 3900);
    return () => clearTimeout(id);
  }, [msg]);
  useEffect(() => {
    const close = (e: KeyboardEvent) => {
      if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'&&!document.querySelector('.bsShade')){
        e.preventDefault();find(true)
      }
      if (e.key === "Escape") {
        D(false);
        E(null);
        S(null);
        J(false);
      }
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const link = (name: string, fn: () => void, Icon: any = ChevronRight) => (
    <button className="bsLine" onClick={fn}>
      {name}
      <Icon size={18} />
    </button>
  );
  const action = (j: any, type: string, label: string) => (
    <button onClick={() => run(type, { id: j.id })}>{label}</button>
  );
  const guestPlans=closed?[]:plans.filter(a=>!a.hidden&&(!a.partner||s.partner)&&!(car&&a.group==='Трансфер')&&!(meal!=='Не включён'&&a.group==='Меню'))
  const unavailable = (j:any) => j.status==="queued" && (closed || !offerings.some((x:any)=>x.ref===j.ref&&!x.hidden))
  const jobs = (list: any[], guest = false) =>
    list.length ? (
      list.map((j) => (
        <div key={j.id} className="bsOrder">
          <small>
            {j.id} · L{j.level} · {j.slot}
          </small>
          <div className="bsBetween">
            <b>{j.name}</b>
            <b>{money(j.price)}</b>
          </div>
          <div className="bsRow">
            <Mark>{labels[j.status]}</Mark>
            {j.paid && <Mark>Оплачено</Mark>}
          </div>
          <div className="bsRow">
            {needsReview(s,j)&&<p role="status">{j.group==='Трансфер'?'Выбрана поездка на машине.':'Изменились условия завтрака.'} {j.paid?'Оплата сохранена. Для проверки и возврата обратитесь к сотруднику.':'Оплата приостановлена. Проверьте заявку с сотрудником. Изменение плана не отменяет заказ.'}</p>}
            {unavailable(j)&&<p role="status">{closed?"Поездка завершена. Подтверждение закрыто.":"Услуга снята с продажи. Заявка сохранена без списания."}</p>}
            {!guest && unavailable(j) && !closed && <button onClick={()=>nav(4)}>Проверить каталог</button>}
            {!guest && !needsReview(s,j) && !unavailable(j) &&
              j.status === "queued" && (awaitingQuote(j,offerings)
             ? <button onClick={()=>nav(10)} title="Перейти в демо гостя для подтверждения">Запросить согласие гостя · {money(awaitingQuote(j,offerings).price)}</button>
             : action(j, "accept", "Подтвердить"))}
            {guest&&!needsReview(s,j)&&!unavailable(j)&&awaitingQuote(j,offerings)&&<button onClick={()=>run("requote",{id:j.id,price:awaitingQuote(j,offerings).price,consent:true})}>Согласиться с новой ценой · {money(awaitingQuote(j,offerings).price)}</button>}
            {!guest &&
              j.status === "unknown" &&
              action(j, "verify", "Сверить с симулятором")}
            {!guest &&
              j.status === "confirmed" && !needsReview(s,j) &&
              action(j, "finish", "Отметить исполнение")}
            {["confirmed", "done"].includes(j.status) &&
              !j.paid && !needsReview(s,j) &&
              action(j, "pay", "Оплатить в демо")}
            {["confirmed", "queued"].includes(j.status) &&
              !j.paid &&
              action(j, "cancel", "Отменить")}
            {!guest && j.paid && action(j, "refund", "Вернуть оплату")}
            {guest && active(j) && (
              <button onClick={() => nav(2)}>
                К сотруднику <ArrowUpRight size={16} />
              </button>
            )}
          </div>
        </div>
      ))
    ) : (
      <p>Здесь появятся заявки из плана гостя.</p>
    );
  const jump = (n: number, text: string) => (
    <button className="bsPrimary" onClick={() => nav(n)}>
      {text}
      <ArrowRight size={17} />
    </button>
  );
  const current=activeCase(s)
  const chat=current?.turns||[]
  function answer(rows:any[],kind='',independent=false){
    const row=rows[0]
    const group=kind||({2:'requests',3:'guests',4:'catalog',6:'finance',8:'rules',12:'growth',13:'growth'} as any)[row[2]]||'general'
    save(append(s,row,group,crypto.randomUUID(),Date.now(),independent))
  }
  function discuss(lead:any) {
    if(lead.key==='menu'){nav(1);remember(4);return}
    const tips:Record<string,string>={
      welcome:'Спросите, удобно ли гостю открыть план поездки. Если да, покажите, где найти услуги отеля. Сохранение текста на главной не отправляет сообщений.',
      week:'Без списка броней могу показать проверку только на учебной группе. Не включайте отправку по одному лишь числу заездов.'
    }
    const row=['Что делать сейчас? '+lead.title, [lead.detail,tips[lead.key]].filter(Boolean).join(' '),lead.page??0,lead.page===null?'Вернуться к задаче':lead.label]
    if(chat[0]?.[1]!==row[1])answer([row],({balance:'payments',week:'guests',welcome:'guests'} as any)[lead.key],true)
    nav(1)
  }
  function ask(q: string) {
    if(!q.trim())return
    q=q.trim().slice(0,2000)
    if(/(?:отмен(?:и|яй)|аннулируй|удали).{0,55}брон|брон.{0,55}(?:отмени|аннулируй|удали)/i.test(q)){
      answer([[q,'Брони не изменены. У меня нет доступа к отмене в PMS. Сначала проверьте конкретную бронь, условия тарифа и согласие гостя в системе отеля.',3,'Проверить гостей']]);return
    }
    if(/кошел[еёь]к|wallet|резерв.*connect|расход.*агент/i.test(q)){
       const balance=totals(s)
       answer([[q,'Для задач осталось '+balance.available/100+' ₽. Потрачено '+balance.spent/100+' ₽, в резерве '+balance.held/100+' ₽. '+(balance.held?'До повторного запроса проверьте ответ.':'Незакрытых резервов нет.'),6,'Проверить журнал']]);return
    }
    if(/окуп|робот|лизинг/i.test(q)&&s.deviceCase){
       const d=s.deviceCase
       answer([[q,d.name+' · '+d.mode+'. За '+d.length+' мес. выплаты '+money(d.total)+', результат '+money(d.net)+'. '+(d.net<=0?'Предлагаю отложить покупку.':d.status),7,'Пересчитать']]);return
    }
    const mission=respond(s,g,q,crypto.randomUUID(),Date.now())
    if(mission){save(mission);return}
    const result=resolve(q,{stats,shift:data.shift,reports:data.reports,s,g,queue},current?.kind)
    if(result){answer([[q,...result.slice(0,3),result[4]]],String(result[3]));return}
    if(stats&&/оборот|оплачен|сколько брон|финанс|выруч/i.test(q)){
      answer([[q,'По PMS на 27 декабря сумма подтверждённых броней '+money(amount('totalRub'))+', отражено оплат '+money(amount('paidRub'))+'. Данные об отменах отсутствуют. Для денежного потока нужна выписка.',6,'Проверить оплаты'],...chat]);return
    }
    if(/загруз|акци|свобод|ноч|уборк|продаж|скидк|кампан|смен/i.test(q)){
      const a=estimate(g)
      const resource=/уборк|смен/i.test(q)
      answer([[q,resource?'Для '+a.visits+' уборок нужно '+a.work+' мин. Дефицит '+a.gap+' мин.':'Январь · симуляция. Свободно '+a.free+' ночей, из них '+a.organic+' ожидаются без акции. Выбранный вариант даёт прогноз '+money(a.net)+' при '+a.nights+' дополнительных ночах. Заявки не отправлялись.',resource?13:12,resource?'План ресурсов':'Открыть расчёт'],...chat])
      return
    }
    const reply = /заяв|ответ|очеред|сегодня/i.test(q)
      ? [
          queue.length
            ? "Ожидают решения · " +
              queue.map((a: any) => a.name + " (" + a.id + ")").join(", ")
            : "Сейчас нет заявок, которые требуют ответа сотрудника.",
          2,
          "Заявки",
        ]
      : /трансфер|завтрак|массаж|баня/i.test(q)
        ? [
            plans
              .filter((a) =>
                q
                  .toLowerCase()
                  .includes(
                    (
                      {
                        Меню: "завтрак",
                        Трансфер: "трансфер",
                        СПА: "массаж",
                        Бани: "баня",
                      } as any
                    )[a.group],
                  ),
              )
              .map(
                (a) =>
                  a.title +
                  " · " +
                  money(a.price) +
                  (a.hidden ? " · скрыто" : ""),
              )
              .join(". ") + ". Проверьте расписание перед подтверждением.",
            4,
            "Витрина",
          ]
        : /бюджет|денег|оплат|заработ|расход|финанс/i.test(q)
          ? [
              "В демо оплачено " +
                money(t.paid) +
                ", оплачено и исполнено " +
                money(t.earned) +
                ". Расход агента " +
                money(t.spent / 100) +
                ".",
              6,
              "Финансы",
            ]
          : /гост|пригла/i.test(q)
            ? [
                "Рассылки на паузе. Можно показать письмо виртуальному гостю и открыть его поездку без отправки в Telegram.",
                3,
                "Гости",
              ]
            : /авто|правил|полномоч/i.test(q)
              ? [
                  "Общий режим L" +
                    s.mode +
                    ". Исключения по услугам: "+Object.keys(s.rights||{}).length+". " +
                    (write
                      ? "Тестовая PMS разрешает запись."
                      : "Для L3 подключите Demo PMS с правом создания.") +
                    " Лимит " +
                    money(s.limit) +
                    ".",
                  8,
                  "Полномочия",
                ]
              : [
                  "В локальной версии я могу разобрать заявки, приглашения, цены на трансфер и завтрак, бюджет или правила агента.",
                  0,
                  "Обзор",
                ];
    answer([[q, ...reply], ...chat]);
    
  }
  const weeks = stats?.[axis] || [],
    wk = weeks.find((a: any) => a.week === selected) || weeks[0];
  const amount = (field: string) =>
    weeks.reduce((n: number, a: any) => n + a[field], 0);
  
  useEffect(()=>{
    const next=syncShift(s,data.shift,Date.now(),data.reports)
    if(next!==s)save(next)
  },[s])
  const g=s.growth||initialGrowth()
  const pulse=usePulse({s,g,queue,stats,reports:data.reports,shift:data.shift},key)
  const saveGrowth=(growth:any)=>save({...s,growth,...(growth.supply&&growth.supply.received!==g.supply?.received?{log:[{ref:'Закупка',time:new Date().toISOString(),text:'Поставка · принято '+growth.supply.received+' из '+growth.supply.count+' уп.'},...s.log]}:{})})
  const work=<Operations page={page} g={g} save={saveGrowth} nav={nav}/>
  const figures=stats?<div className="bsGrid">
    <Metric label="Сумма броней" value={money(amount('totalRub'))} hint={fmt(stats.arrival.reduce((a:number,r:any)=>a+r.bookings,0))+" подтверждения · 27.12.26"}/>
    <Metric label="Оплачено по PMS" value={money(amount('paidRub'))} hint={(100*amount("paidRub")/amount("totalRub")).toLocaleString("ru-RU",{maximumFractionDigits:1})+"% суммы броней"}/>
    <Metric label="Средний чек" value={money(Math.round(amount('totalRub')/stats.arrival.reduce((a:number,r:any)=>a+r.bookings,0)))} hint="До сверки отмен"/>
  </div>:<div className="bsBox">Сводка PMS доступна в закрытой сборке. В открытом демо используются только учебные операции.</div>

  const stayCard = booking ? (
    <div className="bsBox">
      <div className="bsBetween">
        <h2>Размещение</h2>
        <Mark>{stay}</Mark>
      </div>
      <b>{booking.room}</b>
      <p>11–14 октября · {booking.guest} · Demo PMS</p>
      <p>
        Проживание {money(booking.total)} · оплачено {money(booking.paid)}.
        Услуги оплачиваются отдельно.
      </p>
      {write && !closed && (
        <div className="bsRow">
          {booking.status === "confirmed" && (
            <button onClick={() => operate("checkin")}>Заселить</button>
          )}
          {booking.paid < booking.total && (
            <button onClick={() => operate("payment")}>
              Принять остаток в демо
            </button>
          )}
          {booking.status === "checked_in" && (
            <button
              disabled={
                booking.paid < booking.total ||
                open.length > 0 ||
                s.jobs.some((j: any) => j.status === "done" && !j.paid)
              }
              onClick={() => operate("checkout")}
            >
              Оформить выезд
            </button>
          )}
        </div>
      )}
      {booking.status === "checked_in" && (
        <small>
          Перед выездом завершите заявки и закройте оплату проживания и услуг.
        </small>
      )}
      {link("Открыть шахматку", () => go("Operations"))}
    </div>
  ) : (
    <div className="bsBox">{link("Связать поездку с Demo PMS", connect)}</div>
  );
  const report = (<>

      {stats && (
        <div className="bsBox">
          <div className="bsBetween">
            <h2>По неделям</h2>
            <Mark>PMS · 27.12.26</Mark>
          </div>

          <div className="bsRow">
            {[
              ["arrival", "По заезду"],
              ["created", "По созданию"],
            ].map(([id, n]) => (
              <button
                key={id}
                className={axis === id ? "bsSelected" : ""}
                onClick={() => {
                  A(id);
                  W("2026-W52");
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <Trend stats={stats} axis={axis} selected={selected} select={W}/>
          <div className="bsRow">
            <select
              aria-label="Неделя"
              value={wk.week}
              onChange={(e) => W(e.target.value)}
            >
              {weeks.map((a: any) => (
                <option key={a.week}>{a.week}</option>
              ))}
            </select>
            <b>
              {wk.bookings} броней · {money(wk.totalRub)}
            </b>
          </div>
          <p>
            {wk.week} · {wk.quality} · оплачено {money(wk.paidRub)}.{" "}
            {wk.paidRub > wk.totalRub
              ? "Оплата выше суммы брони. Требуется сверка."
              : ""}
          </p>
          <small>
            Два разреза одного оборота. Отмены не поступали. W42–W49 неполные,
            W52 до 18:25 МСК. В разбивке создания не хватает 5 заявок, у 2
            подтверждений нет даты. Суммы броней не равны прибыли.
          </small>
        </div>
      )}
  </>)
  const invalidRule=!/^\d+$/.test(String(limit))||Number(limit)>100000?'Лимит услуги — от 0 до 100 000 ₽, без копеек.':
    !/^\d+(?:\.\d{1,2})?$/.test(String(budget))||Number(budget)>100000?'Укажите бюджет от 0 до 100 000 ₽ с точностью до копейки.':
    Math.round(Number(budget)*100)<t.held+t.spent?'Бюджет должен покрывать резерв и расходы.':''
  const finance=(<>{figures}<AgentWallet {...{s,nav}}/>
      {stats&&<div className="bsBox"><div className="bsBetween"><h2>Оплата бронирований</h2><Mark>Срез PMS · 27 декабря</Mark></div>
      <div className="vMeter"><i style={{width:100*amount("paidRub")/amount("totalRub")+"%"}}/></div>
      <div className="bsBetween"><b>{(100*amount("paidRub")/amount("totalRub")).toFixed(1)}% оплачено</b><span>Разница · {money(amount("totalRub")-amount("paidRub"))}</span></div>
      <p>Разницу нужно сверить с заездами, отменами и выпиской. В неё входят будущие проживания.</p>
      <details><summary>Как сверены брони</summary>
      <p>По датам заезда · {fmt(stats.arrival.reduce((a:number,r:any)=>a+r.bookings,0))}. По датам создания · {fmt(stats.created.reduce((a:number,r:any)=>a+r.bookings,0))}. Без даты создания · {stats.missingCreatedAt.bookings} на {money(stats.missingCreatedAt.totalRub)}.</p>
      <p>События отмен отсутствуют. Недели 42–49 по дате создания неполные. В неделе 37 по заездам оплаты выше суммы броней. Проверьте доплаты и корректировки в PMS.</p></details>
      {link("Проверить недели в продажах",()=>nav(14))}</div>}
      <BusinessFinance {...{s,save,nav}}/>{work}{report}<small className="bsKicker">Отдельно · тестовые услуги</small>
      <div className="bsGrid">
        <Metric
          label="Оплачено в демо"
          value={money(t.paid)}
          hint="За вычетом возвратов"
        />
        <Metric
          label="Исполнено и оплачено"
          value={money(t.earned)}
          hint="Услуги этой сессии и сохранённые"
        />
      </div>
      <div className="bsBox">
        <h2>Вклад услуг в доход отеля</h2>
        <h3>{money(t.direct + t.hotel)}</h3>
        <p>
          Собственные услуги {money(t.direct)} · от партнёра {money(t.hotel)}.
          До вычета затрат.
        </p>
        {s.jobs
          .filter((j: any) => j.partner)
          .map((j: any) => (
            <div className="bsOrder" key={j.id}>
              <b>
                {j.id} · {labels[j.status]}
              </b>
              <small>
                {j.attributed
                  ? "Есть активация инвайта"
                  : "Без активации инвайта"}{" "}
                · гид {money(split(j).provider)} · отель {money(split(j).hotel)}{" "}
                · 8ty {money(split(j).platform)}
              </small>
            </div>
          ))}
        {link("Партнёрские услуги", () => nav(5))}
      </div>
      <div className="bsBox">
        <h2>Детализация по заявкам</h2>
        <p>
          Расход на обработку входит в общий кошелёк агента.
          Списание сохраняется и при отмене.
        </p>
        {s.jobs.map((j: any) => (
          <div key={j.id} className="bsOrder">
            <b>
              {j.id} · {j.name}
            </b>
            <small>
              Ledger · L{j.level} · расход {money(j.cost / 100)} · резерв{" "}
              {money(j.hold / 100)} ·{" "}
              {j.paid ? "получено " + money(j.price) : labels[j.status]}
            </small>
          </div>
        ))}
        {link("Настроить бюджет", () => nav(8))}
      </div>
    </>)
  if(conflict)return <main className="bs" style={{maxWidth:570,margin:"14vh auto",padding:24,display:"block"}}>
    <section className="bsBox" role="alert">
      <h2>В другой вкладке изменились данные</h2>
      <p>Последнее действие не сохранено. Обновите страницу и проверьте актуальные условия перед повторным решением.</p>
      <button autoFocus className="bsPrimary" onClick={()=>location.reload()}>Загрузить актуальные данные</button>
    </section>
  </main>
  return (
    <div className="bs v4" data-view={page}>
      {finder&&<Switcher pages={pages} nav={nav} close={()=>find(false)} items={items} openItem={(a:any)=>{nav(4);Q(a.ref)}}/>}
      {drawer && (
        <button
          aria-label="Закрыть меню"
          className="bsScrim"
          onClick={() => D(false)}
        />
      )}
      <aside className={drawer ? "bsOpen" : ""}>
        <div className="bsLogo">
          <Logo />
          <small>
            Business
            <br />
            Space
          </small>
        </div>
        <button className="bsHotel" onClick={() => go("start")}>
          <img src={hotel} alt="" />
          <span>
            Чепош Парк<small>Сменить отель</small>
          </span>
          <ChevronRight size={15} />
        </button>
        <nav>
          {[0,1,11,3,2,4,14,12,13,6,5,7,8,9,10].map(i=>{const [label,Icon]=pages[i];return (
            <button
              data-nav={i} key={label}
              aria-current={page === i ? "page" : undefined}
              onClick={() => nav(i,0)}
            >
              <Icon size={19} />
              {label}
              {i === 2 && !!queue.length && <Mark>{queue.length}</Mark>}
            </button>
          )})}
        </nav>
        <button className="bsExit" onClick={() => go("Overview")}>
          Hotel Account <ArrowUpRight size={16} />
        </button>
      </aside>
      <main>
        <header>
          <button className="bsMenu" aria-label="Меню" onClick={() => D(true)}>
            <Menu size={21} />
          </button>
          <span className="vCrumb">Чепош Парк <ChevronRight size={14}/> {pages[page][0]}</span>
          <div className="vBarTools">
          <button className="vFind" aria-label="Поиск по отелю" onClick={()=>find(true)}><Search size={17}/><span>Поиск　⌘ K</span></button>
          {page!==1&&page!==10&&<button onClick={()=>nav(1)}><Sparkles size={16}/>Агент</button>}
          </div>
          <button onClick={() => nav(page === 10 ? 0 : 10)}>
            {page === 10 ? "В отель" : "Вид гостя"} <ArrowUpRight size={16} />
          </button>
        </header>
        <article key={page}>
          {page!==0&&page!==1&&page!==11&&page!==12&&page!==3&&page!==14&&<div className="vTop"><h1>{titles[page]}</h1><span>{page===10?'Гостевой режим':'Демо · без отправки'}</span></div>}
          {page===0&&s.calls?.some((c:any)=>c.state==="held")&&<div className="bsBox bsBetween"><div><b>Проверить ответы партнёров</b><p>До сверки не повторяю вызов. В резерве Connect {(s.calls.filter((c:any)=>c.state==="held").reduce((n:number,c:any)=>n+c.reserve,0)/100).toLocaleString("ru-RU")} ₽.</p></div><button onClick={()=>nav(5)}>К проверке</button></div>}
          {page===0&&<Today {...{stats,reports:data.reports,shift:data.shift,hotel,g,nav,queue,items,write,s,save,open,discuss,toggleMenu:()=>D(true)}}/>}
          {[1,11,12,14].includes(page)&&!legacy27&&<Revenue32 legacy={showLegacy27} {...{s,save}} compact={page!==12&&!revenueOpen} view={page===12?'attract':page===1?'agent':page===11?'ops':'sales'} toggle={(open:boolean)=>{setRevenueOpen(open);window.scrollTo(0,0)}}/>}
          {legacy27&&<Revenue27 {...{s,save}} compact={false} view="sales" toggle={()=>{showLegacy27(false);window.scrollTo(0,0)}}/>}
          {page===11&&!revenueOpen&&s.deviceCase&&<div className="bsBox bsBetween"><div><b>{s.deviceCase.name} · {s.deviceCase.status}</b><p>До подтверждения пилота оставляю нагрузку на смене.</p></div><button onClick={()=>nav(7)}>Проверить технику</button></div>}
          {page===11&&!revenueOpen&&<Control {...{s,save,nav,g,stats,shift:data.shift,reports:data.reports,items,photo:data.dayPhotos,tab:opTab,openTab:showOperations}}/>}
          {page===12&&s.guests21?.draft?.length>0&&<div className="bsBox"><h2>Возврат гостей · {s.guests21.draft.length}</h2><p>Демо · сохранена аудитория с согласием. Рассылка на паузе.</p>{link("Открыть аудиторию",()=>{focusGuest("draft");nav(3)})}</div>}
          {page===12&&!legacy27&&<details className="bsBox"><summary>Архив · отдельная январская модель на шесть номеров</summary>{work}</details>}
          {page===13&&work}
          {page===14&&!revenueOpen&&<Commercial26 {...{stats,g,nav,saveGrowth}} daily={data.commercialDaily} />}
          {page===1&&!revenueOpen&&<Desk {...{pulse,run,items,shift:data.shift,reports:data.reports,chat,ask,nav,queue,work,g,save,s,stats,origin,place:pages[origin][0],jobs}}/>}
          {page === 2 && (
            <>
              {Object.values(s.guests21?.states||{}).some((t:any)=>t.status==="staff")&&<div className="bsBox"><h2>Поручения из профилей · демо</h2>{Object.entries(s.guests21.states).filter(([,t]:any)=>t.status==="staff").map(([id,t]:any)=><div key={id}>{link(t.title,()=>{focusGuest(s.guests21.events.find((e:any)=>e.id===+id)?.guest);nav(3)})}</div>)}</div>}
              {s.guests21?.cases23?.some((r:any)=>r.status==='review') && (
                <div className="bsBox">
                  <h2>Проверить с поставщиком · демо</h2>
                  {s.guests21.cases23.filter((r:any)=>r.status==='review').map((r:any)=>(
                    <div key={r.number}>{link(`№ ${r.number} · ${r.chosen.name} · ${r.chosen.price.toLocaleString('ru-RU')} ₽`,()=>{focusGuest(r.gid);nav(3)})}</div>
                  ))}
                </div>
              )}
              <div className="bsBox">
                <div className="bsBetween"><h2>Услуги поездки</h2><Mark>Ждут ответа · {queue.length}</Mark></div>
                <div className="vChips">{['Все','Мой ответ','В работе','Закрытые'].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
                {jobs(filter==='Все'?s.jobs:filter==='Мой ответ'?queue:s.jobs.filter((j:any)=>!!active(j)===(filter==='В работе')))}
                {jump(10, "Открыть поездку")}
              </div>
              <div className="bsBox">
                {link(
                  "Запросы на размещение · " + account.requests.length,
                  () => go("Requests"),
                )}
                {link("Задачи смены и шахматка", () => go("Operations"))}
              </div>
            </>
          )}
          {page === 3 && (
            <>
              <Guests21 {...{data,s,g,save,nav,plans,focus:guestFocus}}/>
              <details className="bsBox"><summary>Учебная бронь, приглашение и отчёты предыдущего среза</summary>
              {stats&&<div className="bsGrid"><Metric label="В отеле" value={stats.today.inhouse} hint="Срез 28 декабря"/><Metric label="Заезды" value={stats.today.arriving} hint="По данным отеля"/><Metric label="Выезды" value={stats.today.leaving} hint="По данным отеля"/></div>}
              <div className="bsDuo vGuests">{stayCard}
              <div className="bsBox">
                <div className="bsBetween">
                  <h2>Приглашение в 8ty</h2>
                  <Mark>Рассылка выключена</Mark>
                </div>
                <p>Виртуальный гость · 11–14 октября</p>
                <div className="bsInset">
                  Добро пожаловать в Чепош Парк! В вашем плане можно заказать
                  трансфер, выбрать завтрак и согласовать время для бани.
                </div>
                <div className="bsRow">
                  <button
                    className="bsPrimary"
                    onClick={() => {
                      if (run("invite") && s.invite === "ready") nav(10);
                    }}
                  >
                    {
                      (
                        {
                          off: "Создать тестовый инвайт",
                          ready: "Открыть от лица гостя",
                          opened: "Отозвать тестовый инвайт",
                        } as any
                      )[s.invite]
                    }
                  </button>
                  <small>
                    {s.invite === "opened"
                      ? "Активирован"
                      : s.invite === "ready"
                        ? "Ожидает активации"
                        : "Не выпущен"}
                  </small>
                </div>
              </div>
              </div>
              {stats && (
                <>
                  {data.shift&&<div className="bsBox"><small>Ближайшие семь дней · срез 28.12.26</small><h2>{data.shift.next7.bookings} броней</h2><p>В боте {data.shift.next7.inBot} · до проверки согласия и исключений {data.shift.next7.candidatesBeforeChecks}. Автоотправка на паузе.</p></div>}
                  <div className="bsBox">
                    <h2>Как гости используют 8ty</h2>
                    <p>Аналитика бота · 28.12.26 · всё время</p>
                    {[
                      [
                        "Активации",
                        stats.allTime.activated,
                        stats.allTime.base,
                      ],
                      [
                        "Написали",
                        stats.allTime.dialog,
                        stats.allTime.activated,
                      ],
                      [
                        "Признак покупки",
                        stats.allTime.buyersClassified,
                        stats.allTime.dialog,
                      ],
                    ].map(([l, v, d]: any) => (
                      <div key={l} className="bsOrder">
                        <div className="bsBetween">
                          {l}
                          <b>
                            {v} из {fmt(d)}
                          </b>
                        </div>
                        <progress value={v} max={d} />
                      </div>
                    ))}
                    <small>
                      Признак покупки требует сверки с платежом. В отдельном
                      реестре инвайтов {stats.guestReport.activated} активации
                      из {fmt(stats.guestReport.invites)}.
                    </small>
                  </div>
                  <div className="bsBox">
                    <h2>Обращения</h2>
                    <p>
                      {stats.allTime.bot} из {stats.allTime.requests} с меткой
                      «бот». В {stats.allTime.staff} участвовал сотрудник.
                    </p>
                    {data.reports.topics.map(([n, v, b, h]: any) => (
                      <div className="bsOrder" key={n}>
                        {n}
                        <small>
                          Бот {b} · с сотрудником {h} · всего {v}
                        </small>
                      </div>
                    ))}
                    <p>
                      Кампании Telegram · отправлено{" "}
                      {data.reports.campaigns.sent}, прочитано{" "}
                      {data.reports.campaigns.read}, ответили{" "}
                      {data.reports.campaigns.replied}, кликов{" "}
                      {data.reports.campaigns.clicked}. Показатели пересекаются.
                    </p>
                  </div>
                </>
              )}
              <div className="bsBox">
                {link("Брони и размещение", () => go("Operations"))}
                {link("Подключения", () => go("Integrations"))}
              </div>
            </details>
            </>
          )}

          {page === 4 && <Profile35 {...{s,save,go,nav,query,allowed:write&&booking&&!closed,closed}}/>}
          {page === 5 && (
            <>
              <Plugins s={s} nav={nav} run={run} write={write} connect={connect} g={g} adjust={(patch:any)=>{if(g.status==='draft')saveGrowth({...g,...patch,version:g.version+1})}}/>
              <Market {...{s,save,nav,run,catalog:data.catalog.map((x:any)=>x.id.startsWith('SIM-')?{...x,reserveKop:Math.ceil(x.estimatedKop*1.25),proof:'Тестовый ответ поставщика'}:x)}}/>
            </>
          )}
          {page === 6 && finance}
          {page === 7 && (
            <>
              <Equipment photos={data.devices} {...{s,save,nav,shift:data.shift}}/>
              {link("Проверить экран от лица гостя",()=>nav(10))}
            </>
          )}
          {page === 8 && (
            <>
              <div className="bsBox vRules"><Roles s={s}/>
                <h2>Услуги в поездке</h2>
                <p>
                  Для проживания и скидок действуют отдельные правила Hotel
                  Account.
                </p>
                {[
                  "L1 · Гость оформляет сам",
                  "L2 · Подтверждает сотрудник",
                  "L3 · По правилу агента",
                ].map((n, i) => (
                  <button
                    className={"bsLine " + (mode === i + 1 ? "bsSelected" : "")}
                    key={i}
                    onClick={() => {U(i + 1);rightsSet({})}}
                  >
                    {n}
                    {mode === i + 1 && <Check size={18} />}
                  </button>
                ))}
                <h2>Исключения</h2>
                {plans.filter(a=>a.auto).map(a=><div key={a.ref} className="bsBetween bsOrder"><b>{a.group==='Меню'?'Завтрак':'Трансфер'}</b><select aria-label={'Режим · '+a.group} value={rights[a.ref]??0} onChange={e=>rightsSet({...rights,[a.ref]:+e.target.value})}><option value={0}>Общий режим · L{mode}</option><option value={1}>Гость сам</option><option value={2}>Сотрудник</option><option value={3}>По правилу</option></select></div>)}
                <p>Выбор общего режима сбрасывает исключения. Изменения вступят в силу после сохранения.</p>
                <p>
                  Автоподтверждение в симуляторе доступно для трансфера и
                  завтрака после согласия гостя, при наличии права создания в
                  Demo PMS и в пределах лимита. Для остальных услуг нужен
                  сотрудник.
                </p>
                <div className="bsDuo">
                  <label>
                    Лимит услуги, ₽
                    <input
                      type="number"
                      min="0"
                      value={limit}
                      onChange={(e) => L(e.target.value)}
                    />
                  </label>
                  <label>
                    Бюджет агента, ₽
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={budget}
                      onChange={(e) => B(e.target.value)}
                    />
                  </label>
                </div>
                <div className="bsRow">
                  <button
                    className="bsPrimary" disabled={!!invalidRule}
                    onClick={() =>
                      run("settings", {
                        mode,rights,
                        limit: Number(limit),
                        budget: Math.round(Number(budget) * 100),
                      })
                    }
                  >
                    Сохранить правила
                  </button>
                  <Mark>Сейчас L{s.mode}</Mark>
                </div>{invalidRule&&<p role="alert">{invalidRule}</p>}<Authority {...{s,plans,mode:invalidRule?s.mode:mode,limit:invalidRule?s.limit:limit,budget:invalidRule?s.budget/100:budget,rights:invalidRule?(s.rights||{}):rights,allowed:write&&booking&&!closed,closed,save:(next:any)=>{save(next);U(next.mode);rightsSet(next.rights);B(next.budget/100);L(next.limit);M("Автозаказы приостановлены")}}}/>
              </div>
              <div className="bsBox">
                <h2>Системы отеля</h2>
                {link(
                  write ? "Demo PMS · запись доступна" : "Подключить Demo PMS",
                  connect,
                )}
                {link("Условия проживания и скидки", () => go("Policies"))}
                {link("Все интеграции", () => go("Integrations"))}
              </div>
            </>
          )}
          {page===8&&work}
          {page===9&&<Timeline {...{s,g,nav}}/>}
          {page === 9 && (
            <div className="bsBox">
              {document.querySelector('.offline-banner button')&&link("Начать весь показ заново",()=>document.querySelector<HTMLButtonElement>('.offline-banner button')?.click())}
              {link("История Hotel Account", () => go("Activity"))}
              {link("Сбросить тестовые услуги и настройки", () => J(true))}
            </div>
          )}
          {page === 10 && (
            <>
              <div className="bsHero bsTrip">
                <img src={room} alt="Домик в Чепош Парке" />
                <div>
                  <span>Чепош Парк · двое гостей</span>
                  <h2>Три ночи у Катуни</h2>
                  <span>11–14 октября · {stay || "пример брони"}</span>
                </div>
              </div>
              {s.jobs.length > 0 && (
                <div className="bsBox">
                  <h2>Мои заявки</h2>
                  {jobs(s.jobs, true)}
                </div>
              )}
              <div className="bsBox">
                <h2>{closed ? "Поездка завершена" : "План поездки"}</h2>
                {!closed&&<div className="bsInset">
                  <div className="bsRow"><label>Завтрак · <select aria-label="Тариф завтрака" value={meal} onChange={e=>save({...s,meal:e.target.value})}>{['Не включён','Включён','Уточнить'].map(x=><option key={x}>{x}</option>)}</select></label>
                  <button aria-pressed={car} onClick={()=>save({...s,byCar:!car})}>{car?'Еду на машине ✓':'Еду на машине'}</button></div>
                  <p>{meal==='Включён'?'Завтрак включён в тариф. Отдельные заказы проверьте в «Моих заявках».':meal==='Уточнить'?'Уточните питание на стойке. До проверки я не предложу платный завтрак.':plans[1].hidden?'Завтрак из меню временно недоступен.':'12 октября · завтрак по меню '+money(plans[1].price)+' на человека.'}</p>
                  {car&&<p>Вместо трансфера — бесплатная парковка у верхней стойки регистрации.</p>}
                </div>}
                <p>
                  Время и доступность смоделированы. Цены ·{" "}
                  {stats
                    ? "снимок каталога 28.12.26 с локальными правками"
                    : "пример"}
                  .
                </p>
                {guestPlans
                  .map(({ icon: Icon, ...a }) => (
                    <div key={a.ref} className="bsPlan">
                      <div className="bsSymbol">
                        {a.group==='Меню'||a.group==='СПА'&&data.spa?<img src={a.group==='Меню'?food:data.spa} alt=""/>:<Icon size={22} />}
                      </div>
                      <div>
                        <small>{a.slot}</small>
                        <b>{a.title}</b>
                        <small>
                          {a.partner
                            ? "Местный гид · партнёр · 2 часа"
                            : a.group === "Меню"
                              ? "Завтрак не включён · одна порция"
                              : a.group === "Трансфер"
                                ? "Встреча в аэропорту Горно-Алтайска"
                                : "Согласовать с отелем"}
                        </small>
                      </div>
                      <button
                        disabled={
                          closed || open.some((j: any) => j.ref === a.ref)
                        }
                        onClick={() => {
                          T(false);
                          S(a);
                        }}
                      >
                        {open.some((j: any) => j.ref === a.ref)
                          ? "В работе"
                          : money(a.price)}
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  ))}
                {!closed&&!guestPlans.length && (
                  <p>Пока нет доступных предложений.</p>
                )}
              </div>
            </>
          )}
        </article>
      </main>
      {(pick || edit || reset) && (
        <div
          className="bsShade"
          onClick={() => {
            S(null);
            E(null);
            J(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Подтверждение"
            className="bsBox"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bsBetween">
              <Mark>Демонстрация</Mark>
              <button
                aria-label="Закрыть"
                onClick={() => {
                  S(null);
                  E(null);
                  J(false);
                }}
              >
                <X size={18} />
              </button>
            </div>
            {reset && (
              <>
                <h2>Очистить сценарий?</h2>
                <p>
                  Услуги, журнал, подборка, инвайт и правила Business Space
                  будут сброшены. Настройки PMS и исходные снимки останутся.
                </p>
                <button
                  onClick={() => {
                    save({...s,...seed(),profile:null,access:{},entries:[],calls:[],unmet:{},rights:{},bankDraft:null,terminalDraft:null,creditDraft:false,deviceCase:null,meal:null,byCar:false});
                    L(7000);
                    B(100);
                    U(2);rightsSet({});
                    
                    nav(0);
                  }}
                >
                  Сбросить
                </button>
              </>
            )}
            {pick && (
              <>
                {pick.group === "Меню" && (
                  <img
                    className="bsFood"
                    src={food}
                    alt="Ресторан Чепош Парк"
                  />
                )}
                <h2>{pick.title}</h2>
                <p>
                  {pick.slot} · {money(pick.price)}
                </p>
                {pick.partner && (
                  <div className="bsInset">
                    Два часа с местным гидом для двоих. Встреча у ресепшена.
                    Демо партнёра · доступны отмена и полный возврат через
                    отель.
                  </div>
                )}
                {pick.group === "Трансфер" && (
                  <div className="bsInset">
                    Сравнение с такси · симуляция
                    <p>
                      Машина отеля · {money(pick.price)} со встречей. Такси · 5
                      400–6 800 ₽ по оценке, стоимость нужно уточнить при
                      вызове.
                    </p>
                    <button
                      onClick={() => {
                        S(null);
                        M(
                          "Вы выбрали самостоятельную поездку. Заказ не создан.",
                        );
                      }}
                    >
                      Доберусь самостоятельно
                    </button>
                  </div>
                )}
                {Math.min(s.rights?.[pick.ref]||s.mode,pick.level??3) === 3 &&
                write &&
                booking &&
                !closed &&
                pick.auto &&
                pick.price <= s.limit ? (
                  <label className="bsRow">
                    <input
                      type="checkbox"
                      checked={timeout}
                      onChange={(e) => T(e.target.checked)}
                    />
                    Смоделировать потерю ответа
                  </label>
                ) : (
                  <p>
                    {Math.min(s.rights?.[pick.ref]||s.mode,pick.level??3) === 1
                      ? "Для оформления обратитесь на стойку отеля. Мы запишем только выбор."
                      : "Сотрудник проверит доступность. Оплата отдельно."}
                  </p>
                )}
                <button
                  className="bsPrimary"
                  onClick={() => {
                    if (
                      run("request", {
                        id: pick.ref,
                        consent: true,
                        price: pick.price,
                        timeout,
                      })
                    ) {
                      S(null);
                      window.scrollTo(0, 0);
                    }
                  }}
                >
                  {Math.min(s.rights?.[pick.ref]||s.mode,pick.level??3) === 1
                    ? "Оформлю сам"
                    : "Согласен на " + money(pick.price)}
                </button>
              </>
            )}
            {edit && (
              <>
                <h2>{edit.name}</h2>
                <label>
                  Цена в демо, ₽
                  <input
                    type="number"
                    value={edit.price}
                    onChange={(e) => E({ ...edit, price: e.target.value })}
                  />
                </label>
                <label className="bsRow">
                  <input
                    type="checkbox"
                    checked={!!edit.hidden}
                    onChange={(e) => E({ ...edit, hidden: e.target.checked })}
                  />
                  Скрыть из плана
                </label>
                <p>Принятые заявки сохраняют согласованную цену.</p>
                <button
                  className="bsPrimary"
                  onClick={() => {
                    if (
                      run("edit", {
                        id: edit.ref,
                        name: edit.name,
                        hidden: !!edit.hidden,
                        price: Number(edit.price),
                      })
                    )
                      E(null);
                  }}
                >
                  Применить в демо
                </button>
              </>
            )}
          </div>
        </div>
      )}
      {msg && (
        <div className="bsToast" role="status">
          {msg}
        </div>
      )}
    </div>
  );
}





