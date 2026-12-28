import React,{useEffect,useState,useRef} from 'react'
import {steps,stage} from './shift.mjs'
const labels:any={start:'Взять в работу',submit:'На проверку',accept:'Принять',return:'На доработку',comment:'Комментарий',reopen:'Возобновить'}
export function TeamHub({tasks}:any){
 const [user,set]=useState<any>(null),[error,warn]=useState(''),[token,key]=useState('')
 const [notes,edit]=useState<any>({}),[busy,lock]=useState(false)
 const session=useRef(0),working=useRef(false)
 async function send(action:string,t?:any){
  if(working.current)return
  const n=session.current
  working.current=true;lock(true)
  try{
   const body=action==='schedule'?{action,minutes:t.minutes}:action==='create'?{action,id:t.id,owner:t.task.owner,title:t.task.title,minutes:Math.ceil((t.task.deadline-Date.now())/60000)}:{action,id:t?.id,rev:t?.rev,note:notes[t?.id]||''}
   const r=await fetch('/api/team',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(body),redirect:'error'})
   if(n!==session.current)return
   if(!r.ok)throw Error(r.status===409?'Запись изменилась. Обновите очередь.':r.status===403?'Недостаточно прав.':r.status===400?'Проверьте срок и текст.':'Проверьте подключение и ключ команды.')
   const data=await r.json()
   if(n!==session.current)return
   set(data);if(action!=='list'){warn('');edit((old:any)=>({...old,[t.id]:''}))}
  }catch(e:any){if(n===session.current)warn(e.message)}
  finally{lock(false);working.current=false}
 }
 useEffect(()=>{if(!user)return;const id=setInterval(()=>send('list'),20000);return()=>clearInterval(id)},[user,token])
 if(location.protocol==='file:')return <div className="bsBox">Локальная смена · для совместной работы нужен сервер команды.</div>
 const manager=user?.role==='Управляющий'
 return <details className="bsBox hub11"><summary>Общая очередь · {user?.role||'войти'}</summary>
 {!user?<><p>Для отдельного сервера отеля. Ключ действует в этой вкладке.</p><input type="password" autoComplete="off" aria-label="Ключ команды" value={token} onChange={e=>key(e.target.value)}/><button disabled={busy||!token} onClick={()=>{warn('');send('list')}}>Подключиться</button></>:<>
 <button onClick={()=>{session.current++;key('');set(null);edit({});warn('')}}>Выйти</button>
 <button disabled={busy} onClick={()=>{warn('');send('list')}}>Обновить</button>
 {manager&&<><h3>Сводка по общей очереди</h3><p>Сервер создаёт отчёт даже при закрытой вкладке. Время ежедневного и еженедельного отчёта — 08:00 МСК.</p>
 {['Пауза','Каждый час','Ежедневно','По понедельникам'].map((l,i)=>{const minutes=[0,60,1440,10080][i];return <button key={l} disabled={busy||(user.rule?.period||0)===minutes*60000} onClick={()=>send('schedule',{minutes})}>{l}</button>})}
 <p>{user.rule?.period?'Следующий отчёт · '+new Date(user.rule.due).toLocaleString('ru-RU'):'Сводки отключены'}</p>
 {user.reports.map((r:any)=><p key={r.time}>{new Date(r.time).toLocaleString('ru-RU')} · открыто {r.open} · к проверке {r.waiting} · просрочено {r.late} · закрыто {r.closed}</p>)}</>}
 {manager&&tasks.filter((c:any)=>c.task.stage===0&&c.task.deadline>Date.now()&&!user.jobs.some((j:any)=>j.id===c.id)).map((c:any)=><div key={c.id}><p>{c.task.title} · {c.task.owner}</p><small>В общую очередь уйдёт копия заголовка, исполнителя и оставшегося срока. Локальная задача останется отдельно.</small><button disabled={busy} onClick={()=>send('create',c)}>Передать в команду</button></div>)}
 {user.jobs.map((t:any)=><div key={t.id}><h3>{t.title}</h3><b>{steps[stage(t)]} · {t.owner}</b><p>{t.alarm?'Просрочено · ':''}{new Date(t.deadline).toLocaleString('ru-RU')}</p>
 {t.history.map((h:any,i:number)=><p key={i}>{h.role} · {h.label} · {new Date(h.time).toLocaleString('ru-RU')}<br/>{h.note}</p>)}
 <textarea aria-label="Комментарий для команды" value={notes[t.id]||''} maxLength={1200} onChange={e=>edit({...notes,[t.id]:e.target.value})}/>
 {[...([['start'],['submit'],manager?['accept','return']:[],manager?['reopen']:[]][stage(t)]),'comment'].map(k=><button key={k} disabled={busy||(['return','comment','submit'].includes(k)&&!notes[t.id]?.trim())} onClick={()=>send(k,t)}>{labels[k]}</button>)}
 </div>)}</>}
 {error&&<p role="alert">{error}</p>}</details>
}

export function Advisor({ctx,question,insert}:any){
 const [token,key]=useState(''),[busy,lock]=useState(false),[err,warn]=useState('')
 const send=async()=>{
  if(!question.trim()||busy)return
  lock(true);warn('')
  try{
   const {current,shift,g,queue}=ctx
   const context={turns:current?.turns.slice(0,4).map((t:any)=>[String(t[0]).slice(0,400),String(t[1]).slice(0,600)]),shift:shift&&{arrivals:shift.arrivals,departures:shift.departures,observed:shift.observed},queue:queue.length,simulation:{days:g.days,cap:g.cap,plan:current?.plan}}
   const res=await fetch('/api/team',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify({action:'advise',question,context}),redirect:'error',signal:AbortSignal.timeout(50000)})
   if(!res.ok)throw Error('Проверьте доступ владельца и настройки локальной модели.')
   const {answer}=await res.json()
   insert(question,answer)
  }catch(e:any){warn(e.message)}finally{lock(false)}
 }
 return <details className="hub11"><summary>Обсудить с локальной моделью</summary>
 <p>Введите вопрос выше. На сервер отеля уйдут вопрос, последние четыре пары сообщений, числа заездов, выездов и заявок, даты и параметры модели кампании. Доступ управляющего, только анализ.</p>
 <input aria-label="Ключ управляющего" type="password" autoComplete="off" value={token} onChange={e=>key(e.target.value)}/>
 <button type="button" disabled={busy||!token||!question.trim()} onClick={send}>{busy?'Анализирую…':'Получить рекомендацию'}</button>
 {err&&<p role="alert">{err}</p>}</details>
}
