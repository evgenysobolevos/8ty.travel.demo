// Entirely synthetic, deliberately detached from PMS and the revenue ledger.
export const night=[
 {at:'00:45',name:'Апгрейд · услуга оказана',income:6000,cost:1200,saved:0,proof:'Учебный чек N01 · доплата 6 000 ₽, расходы 1 200 ₽.'},
 {at:'02:10',name:'Убрана лишняя смена подрядчика',income:0,cost:0,saved:1800,proof:'N02 · заявка на 1 800 ₽ снята до оплаты, штрафа нет.'},
 {at:'04:20',name:'Остановлен повторный заказ',income:0,cost:0,saved:0,proof:'N03 · совпали идентификаторы. Риск двойного списания не включён в экономию.'}
]
export const requests=[
 {id:'A1',room:201,time:'09:00',price:1500,ready:true,consent:true},
 {id:'A2',room:203,time:'09:30',price:1800,ready:true,consent:true},
 {id:'A3',room:205,time:'10:00',price:2400,ready:true,consent:true},
 {id:'A4',room:208,time:'10:15',price:1400,ready:false,consent:true},
 {id:'A5',room:209,time:'10:30',price:1700,ready:true,consent:false}
]
export const initial=()=>({step:0,level:1,cap:2000,done:[],blocked:[],log:[]})
export function report(rows=night){
 return rows.reduce((v,r)=>({income:v.income+r.income,cost:v.cost+r.cost,saved:v.saved+r.saved,net:v.net+r.income-r.cost+r.saved}),{income:0,cost:0,saved:0,net:0})
}
export function reason(s,r){
 if(s.done.some(d=>d.id===r.id))return 'Подтверждено'
 if(s.blocked.includes(r.id)||!r.ready)return 'Номер не готов'
 if(!r.consent)return 'Ждём согласия гостя'
 if(r.price>s.cap)return 'Выше лимита'
 return ''
}
export const eligible=s=>requests.filter(r=>!reason(s,r))
export function apply(s,action,id,time=Date.now()){
 const write=(msg,patch)=>({...s,...patch,log:[{time,msg},...s.log].slice(0,100)})
 if(action==='next'&&s.step<3)return write(['Разобрал заявки','Проверил готовность и согласие','Сопоставил цены с лимитом'][s.step],{step:s.step+1})
 if(action==='revoke'&&s.level>1)return write('Полномочия отозваны. Новые подтверждения остановлены.',{level:1})
 if(action==='cap'&&Number.isInteger(id)&&id>=0&&id<=3000&&id!==s.cap)
  return write('Новый лимит '+id+' ₽. Согласуйте правило заново.',{cap:id,level:1})
 if(action==='room'&&requests.some(r=>r.id===id&&r.ready)&&!s.done.some(d=>d.id===id)){
  const blocked=s.blocked.includes(id)?s.blocked.filter(k=>k!==id):[...s.blocked,id]
  return write('Статус '+id+' изменён. Повторная проверка перед исполнением.',{blocked,level:1})
 }
 if(s.step!==3)return s
 if(action==='delegate'&&s.level===1)return write('L2 · подтверждение по одной заявке',{level:2})
 if(action==='auto'&&s.level===2&&eligible(s).length&&s.done.some(d=>d.level===2))
  return write('L3 · автоматическое подтверждение в пределах '+s.cap+' ₽ за заявку до конца этого пакета',{level:3})
 if((action==='approve'&&s.level===2)||(action==='tick'&&s.level===3)){
  const r=eligible(s).find(x=>x.id===id)
  if(!r)return s
  const last=eligible(s).length===1
  return write('L'+s.level+' · '+r.id+' · подтверждение DEMO-'+r.id+' · '+r.price+' ₽ без оплаты'+(last?' · правило завершено':''),{done:[...s.done,{...r,time,level:s.level}],level:last?1:s.level})
 }
 return s
}
