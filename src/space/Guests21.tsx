import React, {useLayoutEffect, useRef} from 'react'
import {mountGuests21,operations25,roster21} from './guests21.mjs'

// A private build can supply an updated anonymous daily snapshot via data.guestShift.
// The sample branch contains no production guest records or private business totals.
function snapshot(data:any) {
 if (data.privateData && data.guestShift) return data.guestShift
 const stats=data.privateData?data.stats:null
 if(!stats?.today || !Array.isArray(data.shift?.cohorts))
  return {real:false,days:[[19,14,1],[9,5,0],[11,8,2],[13,11,0],[4,2,1],[20,12,0],[11,9,1]],inhouse:48,leaving:14}
 const days=Array.from({length:7},(_,i)=>{
  const date=new Date(Date.parse(data.shift.observed)+86400000*i).toISOString().slice(0,10)
  const row=data.shift.cohorts.find((c:any)=>c.date===date)
  return [i===0?stats.today.arriving:row?.count??0,row?.paid??null,row?.inBot??row?.bot??0]
 })
 return {real:true,days,inhouse:stats.today.inhouse,leaving:stats.today.leaving,
  bot:stats.allTime,invites:[stats.guestReport.activated,stats.guestReport.invites]}
}
export default function Guests21(props:any){
 const ref=useRef<HTMLDivElement>(null)
 const current=useRef(props)
 current.current=props
 useLayoutEffect(()=>{
  const {s,data,g,plans,nav,focus}=current.current
  const live=s.operations?.live17
  const input=snapshot(data)
  const policy={owner:g.role==='owner',rights:s.rights||{},mode:s.mode,limit:s.limit,
    food:plans.find((p:any)=>p.group==='Меню'),ride:plans.find((p:any)=>p.group==='Трансфер'),
    stop:!!(live?.paused||live?.blocked)}
  return mountGuests21(ref.current!,{data:input,state:s.guests21,focus,policy,
   nav:(n:number)=>nav(n,n===11?2:undefined),
   save:(next:any)=>{
    const {save,s:prev}=current.current
    const event=next.events[0]
    const entry={time:new Date().toISOString(),text:'Гости · демо · '+(event?.text||'Смена'),ref:''}
    save({...prev,guests21:next,guestLoad25:input?.real?operations25(next,roster21(input),policy):null,log:[entry,...prev.log]})
   }})
 },[])
 return <div ref={ref}/>
}