import {step} from './state.mjs'

const status={queued:'Запрос отправлен',confirmed:'Подтверждено',done:'Выполнено',cancelled:'Отменено',unknown:'На сверке',refunded:'Возврат'}
export function catalogOrders(s){
  return s.jobs.filter(j=>!j.partner&&status[j.status]).map(j=>({
    id:j.id,name:j.name,ref:j.ref,price:j.price,level:j.level,cost:j.directCost??Math.round(.55*j.price),
    paid:j.paid,status:status[j.status]
  }))
}
export function catalogRequest(s,x,level,allowed,closed){
  const current=s.overrides[x.ref]||{}
  const item={...x,...current,slot:'Из каталога',auto:['Меню','Трансфер'].includes(x.group)}
  const max=s.rights?.[item.ref]??s.mode
  const next=step(s,{type:'request',id:x.ref,price:x.price,consent:true,cap:Math.min(level,max)}, {allowed,closed,items:[item]})
  return next
}
export function awaitingQuote(j,items){
  const x=items.find(a=>a.ref===j.ref)
  return j.status==='queued'&&x&&!x.hidden&&x.price!==j.price?x:null
}
