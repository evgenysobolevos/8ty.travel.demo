import React,{useState} from 'react'
import {ChevronRight,ArrowLeft,Check} from 'lucide-react'
import {paymentError,kopecks,evidence} from './evidence.mjs'
import './evidence.css'

export const cash=(v:number)=>(v/100).toLocaleString('ru-RU')+' ₽'
export function Evidence({quotes,records,save,stats}:any){
 const [id,choose]=useState(''),[form,change]=useState<any>({}),[error,fail]=useState('')
 const q=quotes.find((x:any)=>x.id===id)
 const sums=evidence(quotes,records)
 const count=stats.allTime.salesClassified.reduce((a:number,b:number)=>a+b,0)
 const current=(x:any)=>records[x.id]?.amount===x.amount&&records[x.id]?.label===x.label?records[x.id]:null
 const edit=(x:any)=>{
  const old=current(x)
  choose(x.id);fail('')
  change({ref:old?.ref||'',paid:old?.paid?String(old.paid/100):'',back:String((old?.back||0)/100),verified:false})
 }
 const commit=(state:string)=>{
  const row=state==='reset'?null:{state,amount:q.amount,label:q.label,...(state==='excluded'?{}:{
   paid:kopecks(form.paid),back:kopecks(form.back),verified:form.verified,ref:form.ref.trim().toUpperCase()})}
  const reason=row&&paymentError(row,id,records)
  if(reason){fail(reason);return}
  save(id,row,q.label)
  choose('');fail('')
 }
 if(q)return <div className="evForm">
  <button className="evBack" onClick={()=>choose('')}><ArrowLeft size={16}/>К списку</button>
  <h3>{q.label} · {cash(q.amount*100)}</h3><p>{q.source}</p>
  <p>Проверьте заказ и чек в системе отеля. Одного совпадения цены недостаточно. Если заказ не удалось определить, оставьте его на проверке.</p>
  {[['ref','Код операции без личных данных'],['paid','Оплачено за услугу, ₽'],['back','Возвращено, ₽']].map(([key,l])=><label className="mEntry" key={key}>{l}<input autoComplete="off" maxLength={key==='ref'?36:13} inputMode={key==='ref'?'text':'decimal'} value={form[key]} onChange={e=>{change({...form,[key]:e.target.value});fail('')}}/></label>)}
  <label className="mCheck"><input type="checkbox" checked={form.verified} onChange={e=>change({...form,verified:e.target.checked})}/>Услуга оказана, платёж и возвраты сверены</label>
  {error&&<p role="alert">{error}</p>}
  <div className="bsRow"><button className="bsPrimary" onClick={()=>commit('paid')}>Записать оплату</button>{current(q)?<button onClick={()=>commit('reset')}>Вернуть на проверку</button>:<button onClick={()=>commit('excluded')}>Исключить из расчёта</button>}</div>
  <p>Изменения сохраняются только в этом браузере. В PMS и кассу ничего не записывается.</p>
 </div>
 return <>
  <div className="evSum"><small>{sums.closed?'По ручной сверке за вычетом возвратов':'Согласованные цены · за всё время'}</small><b>{cash(sums.closed?sums.net:sums.agreed)}</b>
  <span>На проверке · {sums.open} из {quotes.length} · {cash(sums.pending)}</span></div>
  <p>В {quotes.length} из {count} обращений с продажей указана цена. {sums.priority>0&&<>Сначала проверьте апгрейды на {cash(sums.priority)}. </>}В диалогах участвовали бот и сотрудники. Оплату и вклад агента нужно подтвердить отдельно.</p>
  <div className="evList">{quotes.map((x:any)=>{
   const r=current(x)
   return <button key={x.id} onClick={()=>edit(x)}><span>{x.label}<small>{!r?'Проверить чек':r.state==='excluded'?'Исключено':r.back===r.paid?'Полный возврат':'Сверено вручную'}</small></span><b>{cash(r?.paid?r.paid-r.back:x.amount*100)}</b>{r?<Check size={16}/>:<ChevronRight size={16}/>}</button>
  })}</div>
  <p>Сверено · {sums.closed}. Исключено · {sums.excluded}. Возвраты · {cash(sums.back)}. Суммы отчёта CSV учитываются отдельно, чтобы избежать дублей.</p>
 </>
}
