import React, {useLayoutEffect, useRef} from 'react'
import {mount26} from './commercial26.mjs'

export default function Commercial26(props:any){
 const el=useRef<HTMLDivElement>(null)
 const current=useRef(props)
 current.current=props
 useLayoutEffect(()=>mount26(el.current!,{
  stats:props.stats,daily:props.daily,g:props.g,
  nav:(i:number)=>current.current.nav(i),
  persist:(next:any,version:number)=>{
   if(current.current.g.version!==version)return false
   current.current.saveGrowth(next)
   return true
  }
 }),[])
 return <div ref={el}/>
}
