import React,{useState} from 'react'
import {ArrowUpRight,ChevronRight,ReceiptText,TrendingUp,Clock3} from 'lucide-react'
import {totals} from './state.mjs'
import {breakfast,header,reconcile} from './value.mjs'
const rub=(kop:number)=>(kop/100).toLocaleString('ru-RU',{maximumFractionDigits:2})+' ₽'
const date=(day:string)=>day.split('-').reverse().join('.')
const rows=(data:any[])=> <div className="moneyRows">{data.map(([label,value])=><div key={label}>{label}<b>{value}</b></div>)}</div>
const slider=(title:string,v:number,change:any,max:number,unit='',step=1)=><label className="valRange"><span>{title}<b>{v}{unit}</b></span><input aria-label={title} type="range" min={0} max={max} step={step} value={v} onChange={e=>change(+e.target.value)}/></label>
export default function Value({stats,shift,items,s,nav,Drawer,faq,prepare,proof,openProof,quotes}:any){
 const [panel,set]=useState(''),[error,err]=useState(''),[report,put]=useState<any>(null)
 const [orders,quantity]=useState(3),[share,rate]=useState(40),[minutes,mins]=useState(4),[hour,wage]=useState(600)
 const meal=items.find((x:any)=>x.category==='ЗАВТРАКИ'&&x.price>0&&!x.hidden&&x.ref!=='BUFFET')
 const plan=breakfast(meal?.price||0,orders,share)
 const amount=totals(s)
 const close=()=>{set('');err('')}
 const demo=s.jobs.length>0
 const titles:any={money:'Сверка с отчётом отеля',meal:'Завтрак при заселении',time:'Время сотрудников',demo:'Заказы в демо'}
 const example=()=>put({...reconcile([header,'2026-12-28;A;T1;продажа;закрыто;432000;0;172800','2026-12-28;B;T2;экономия;закрыто;90000;0;0','2026-12-28;C;T3;комиссия;закрыто;50000;0;0','2026-12-28;D;T4;расход;закрыто;0;0;12000'].join('\n')),example:true})
 const [sample,setSample]=useState(false)
 const upload=async(file:File)=>{
   err('')
   try{
    if(file.size>1000000)throw Error('Максимальный размер файла — 1 МБ.')
    const result=reconcile(await file.text())
    put(result);setSample(false);close()
   }catch(e:any){err(e.message)}
 }
 const summary=report&&rows([['Продажи отеля за вычетом возвратов',rub(report.sales)],['Комиссии отелю',rub(report.fees)],['Сокращение затрат',rub(report.saved)],['Затраты по задачам',rub(-report.cost)],['Итого по файлу',rub(report.net)]])
 return <section id="agent-value" className="dayCard valCard">
  <div className="dayFlex"><h2>Вклад агента</h2><button onClick={()=>set('money')} className="valLink"><ReceiptText size={16}/> CSV</button></div>
  {report?<div className="valFact"><small>{report.example?'Учебный пример · вымышленные суммы':'По файлу'} · {date(report.from)}{report.from===report.to?'':' — '+date(report.to)}</small><strong>{rub(report.net)}</strong>
   <p>Продажи и комиссии {rub(report.sales+report.fees)} · экономия {rub(report.saved)} · затраты {rub(report.cost)}</p><button className="valText" onClick={()=>put(null)}>{report.example?'Закрыть пример':'Убрать отчёт'}</button></div>:
   quotes.length?<><div className="evSummary"><small>{proof.closed?'Оплачено за вычетом возвратов · ручная сверка':'Согласовано с гостями · оплата не подтверждена'}</small>
    <b>{rub(proof.closed?proof.net:proof.agreed)}</b>
    <p>{proof.closed||proof.excluded?'Осталось проверить · '+proof.open+' из '+quotes.length+'. Исключено · '+proof.excluded+'.':proof.priority?'Начните с апгрейдов на '+rub(proof.priority)+'. Оплаты по диалогам ещё не сверены.':'Оплаты по диалогам ещё не сверены.'}</p>
    <button onClick={openProof}>{proof.open?'Сверить с чеками':'Посмотреть итог'} <ChevronRight size={16}/></button></div>
    <button className="valText evExample" onClick={example}>Показать пример расчёта <ArrowUpRight size={14}/></button></>:
   <div className="valFact"><small>По данным отеля · за всё время</small><strong>Доход пока не подтверждён</strong>
    <p>{stats.allTime.buyersClassified} гостей с признаком покупки. Для расчёта нужны суммы продаж, возвратов и затрат.</p><button className="valText" onClick={example}>Показать пример расчёта <ArrowUpRight size={14}/></button></div>}
  {demo&&<button className="valDemo" onClick={()=>set('demo')}>Демо · продажи и комиссии {rub((amount.direct+amount.hotel)*100)} <ChevronRight size={16}/></button>}
  <div className="valIdeas"><small>Расчётные сценарии</small>
   {meal&&<button onClick={()=>set('meal')}><i><TrendingUp size={19}/></i><span>Предложить завтрак<small>{meal.name}</small><small>Порций · {orders} × {rub(meal.price*100)}</small></span><b>{rub(plan.margin)}<small>маржа</small></b><ChevronRight size={16}/></button>}
   {faq>0&&<button onClick={()=>set('time')}><i><Clock3 size={19}/></i><span>Ответы на вопросы<small>{faq} FAQ × {minutes} мин</small></span><b>{faq*minutes} мин<small>{rub(Math.round(faq*minutes*hour*100/60))} времени</small></b><ChevronRight size={16}/></button>}
  </div>
  {panel&&<Drawer title={titles[panel]} close={close}>
   {panel==='money'&&<>
    {report&&<>{report.example&&<p>Учебный пример. Три завтрака, комиссия за экскурсию и отменённая платная переработка. Все суммы вымышлены.</p>}{summary}<p>Закрытые операции · {report.count}. Исключено из дохода · {report.excluded}. Возвраты {rub(report.returns)} уже вычтены. Суммы из файла не проверены банком.</p><button onClick={()=>put(null)}>Убрать отчёт</button></>}
    <p>Сопоставьте заказ с задачей 8ty и платежом. Включайте только оказанные оплаченные услуги, полученные комиссии и документированное снижение расходов. Не включайте расчётную стоимость времени.</p>
    <label className="valFile">Загрузить CSV<input aria-label="Загрузить CSV" type="file" accept=".csv,text/csv" onChange={e=>{const f=e.target.files?.[0];if(f)upload(f);e.target.value=''}}/></label>
    {error&&<p role="alert">{error}</p>}
    <p>Без имён и контактов. Файл обрабатывается на устройстве. После ухода с главной итог сбросится. Новый файл заменяет предыдущий.</p>
    <div className="bsRow"><a download="8ty.csv" href={'data:text/csv;charset=utf-8,'+encodeURIComponent('\uFEFF'+header+'\r\n')}>Скачать шаблон</a><button onClick={()=>setSample(!sample)}>Формат файла</button></div>
    {sample&&<><p>UTF-8 · разделитель «;». Дата ГГГГ-ММ-ДД. ID операции уникален. ID задачи обязателен для учёта. Используйте латиницу, цифры, дефис или подчёркивание.</p><p>Вид — продажа, комиссия, экономия или расход. Статус — закрыто, ожидание или отмена. Суммы в копейках, пустые суммы замените нулями. Для расхода заполните только затраты.</p><p>Для партнёра укажите только долю отеля. Возврат укажите в исходной закрытой строке. Затраты, включая стоимость агента, укажите один раз. Они учитываются и при отмене или ожидании. Итог показывает связанные операции, прирост относительно продаж без агента требует отдельной проверки.</p></>}
   </>}
   {panel==='meal'&&<>
    <p>При заселении уточните, включён ли завтрак. Если нет, предложите «{meal.name}» за {rub(meal.price*100)}. Сначала подтвердите цену и наличие у кухни. Онлайн-продажа не запускается.</p>
    <div className="valBig">Модель · маржа до прочих затрат<b>{rub(plan.margin)}</b></div>
    {slider('Порции',orders,quantity,Math.max(3,shift?.arrivals||20))}
    {slider('Переменные затраты',share,rate,100,'%')}
    {rows([['Продажи',rub(plan.revenue)],['Переменные затраты',rub(-plan.cost)]])}
    <p>Цена из каталога. Объём и доля затрат — допущения. Дополнительный спрос и расходы агента не проверены.</p>
    <button className="bsPrimary" onClick={()=>{close();prepare(meal)}}>Подготовить текст для стойки</button>
    <button onClick={()=>nav(4)}>Проверить каталог <ArrowUpRight size={16}/></button>
   </>}
   {panel==='time'&&<>
    <p>В отчёте {faq} ответов на частые вопросы с меткой «бот». Проверьте выборку диалогов на повторную работу сотрудников.</p>
    <div className="valBig">Модель · стоимость времени<b>{rub(Math.round(faq*minutes*hour*100/60))}</b></div>
    {slider('Минут высвобождено на ответ',minutes,mins,15)}
    {slider('Стоимость часа',hour,wage,2000,' ₽',50)}
    <p>За весь период · {faq*minutes} мин. Денежная экономия возникает только при реальном сокращении затрат, например оплаченных переработок.</p>
    <button className="bsPrimary" onClick={()=>nav(3)}>К обращениям</button>
   </>}
   {panel==='demo'&&<><p>Только оплаченные и исполненные заказы в этой демонстрации. После возврата сумма исключается.</p>
    {rows([['Услуги отеля',rub(amount.direct*100)],['Доля отеля у партнёров',rub(amount.hotel*100)],['Расход агента',rub(-amount.spent)],['После расходов агента',rub((amount.direct+amount.hotel)*100-amount.spent)]])}
    <p>Себестоимость услуг отеля не вычтена. В отчёт отеля эти суммы не попадают.</p><button onClick={()=>nav(2)}>К заявкам</button></>}
  </Drawer>}
 </section>
}
