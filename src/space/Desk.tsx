import React,{useState} from 'react'
import {ArrowUp,Paperclip,Sparkles,Check,ClipboardList,FileSpreadsheet} from 'lucide-react'
import {previewMenu} from './menu.mjs'

export function Desk({items,chat,ask,nav,queue,work,g,save,s,stats}:any){
 const [mode,set]=useState('Спросить')
 const [input,write]=useState('')
 const [warning,warn]=useState('')
 const menu=items.filter((a:any)=>a.group==='Меню'&&a.price)
 const draft=s.menuDraft
 function preview(text:string){
  try{
   const rows=previewMenu(text,items)
   save({...s,menuDraft:rows})
   warn(rows.length?'':'Цены совпадают. Изменений нет.')
  }catch(e){save({...s,menuDraft:null});warn((e as Error).message)}
 }
 function publish(){
  if(!draft?.length)return
  const overrides={...s.overrides}
  for(const row of draft){
   const match=items.find((a:any)=>a.ref===row.ref)
   if(!match||match.price!==row.old){warn('Каталог изменился. Сравните цены повторно.');return}
   overrides[row.ref]={price:row.price,hidden:!!match.hidden}
  }
  save({...s,overrides,menuDraft:null,log:[{time:new Date().toISOString(),ref:'Меню',text:'Обновление в демо · '+draft.map((r:any)=>r.name+' '+r.old+' → '+r.price+' ₽').join(', ')},...s.log]})
  warn('Меню обновлено в демо. Предыдущие заказы сохранены.')
 }
 return <div className="deskGrid">
  <div className="deskMain">
   <div className="bsRow">{['Спросить','Сверить меню','Поручения'].map(m=><button key={m} className={m===mode?'bsSelected':''} onClick={()=>set(m)}>{m}{m==='Сверить меню'&&draft?.length?' · '+draft.length:''}</button>)}</div>
   {mode==='Спросить'&&<>
    <div className="bsBox deskPrompt">
     <Sparkles size={25} color="#3027dd"/><h2>Что поручить агенту?</h2>
     <form onSubmit={e=>{e.preventDefault();ask(input);write('')}}>
      <textarea rows={3} value={input} placeholder="Проверь загрузку на январь…" aria-label="Вопрос агенту" onChange={e=>write(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask(input);write('')}}}/>
      <div className="bsBetween"><button type="button" onClick={()=>set('Сверить меню')}><Paperclip size={16}/>Прайс</button><button className="bsPrimary" disabled={!input.trim()} aria-label="Задать вопрос"><ArrowUp size={18}/></button></div>
     </form>
     <small>Локальный деморежим · ответы по данным отеля и сценариям</small>
    </div>
    {chat.map(([q,r,n,name]:any,i:number)=><div className="bsBox" key={i}><small>{q}</small><p>{r}</p><button onClick={()=>nav(n)}>{name} →</button></div>)}
    <div className="bsRow">{['Как увеличить загрузку?','Хватит ли смены?','Кто ждёт ответа?','Сколько стоит трансфер?','Что с бюджетом?','Как включить авто?'].map(q=><button key={q} onClick={()=>ask(q)}>{q}</button>)}</div>
   </>}
   {mode==='Поручения'&&<>{work}<div className="bsBox"><h2>Обращения · {queue.length}</h2>{queue.map((j:any)=><p key={j.id}>{j.name} · {j.id}</p>)}<button onClick={()=>nav(2)}>Разобрать заявки →</button></div></>}
   {mode==='Сверить меню'&&<div className="bsBox"><FileSpreadsheet/><h2>Обновление прайса</h2><p>Загрузите CSV или TSV до 256 КБ. Код или точное название, затем цена в рублях через точку с запятой. Обработка на устройстве.</p>
   <div className="bsRow"><label className="deskLoad">Выбрать файл<input type="file" accept=".csv,.tsv,.txt" onChange={async e=>{
     const file=e.target.files?.[0];e.target.value=''
     if(!file)return
     if(file.size>262144){warn('Файл больше 256 КБ');save({...s,menuDraft:null});return}
     try{preview(await file.text())}catch{warn('Не удалось прочитать файл')}
   }}/></label>
   <button onClick={()=>preview(menu.slice(0,3).map((a:any,i:number)=>a.ref+';'+(a.price+(i===0?100:0))).join('\n'))}>Взять пример</button></div>
   <p role="status">{warning}</p>
   {!!draft?.length&&<><small>Изменения · {draft.length} · прежняя и новая цена</small>{draft.map((r:any)=><div key={r.ref} className="bsOrder"><b>{r.name}</b><p>{r.old} → {r.price} ₽</p></div>)}<div className="bsRow"><button className="bsPrimary" onClick={publish}>Подтвердить в демо</button><button onClick={()=>{save({...s,menuDraft:null});warn('Черновик удалён')}}>Отменить</button></div></>}
   <button onClick={()=>nav(4)}>Открыть каталог →</button></div>}
  </div>
  <div className="deskRail"><div className="bsBox"><small>Контекст работы</small><h2>Чепош Парк</h2><button onClick={()=>nav(11)}>Январь · {g.days.join(', ')} →</button><button onClick={()=>nav(4)}>Каталог · {items.length} →</button><button onClick={()=>nav(14)}>{stats?'Срез PMS · 27.12':'Продажи'} →</button></div>
  <div className="bsBox bsTint"><ClipboardList size={22}/><h2>На контроле</h2><button onClick={()=>set('Поручения')}>Кампания № {g.number} →</button><button onClick={()=>nav(2)}>Ждут ответа · {queue.length} →</button><button onClick={()=>nav(9)}>Журнал →</button></div></div>
 </div>
}
