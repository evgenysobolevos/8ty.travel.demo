export function weekly(stats,shift){
 if(!shift||!stats)return null
 const i=stats.arrival.findIndex(r=>r.fromDate===shift.observed)
 if(i<2)return null
 const [previous,last,week]=stats.arrival.slice(i-2,i+1)
 const gap=week.totalRub-week.paidRub
 const change=last.totalRub-previous.totalRub
 return {previous,last,week,gap,change,pct:previous.totalRub?change/previous.totalRub*100:null,
  share:week.totalRub?100*week.paidRub/week.totalRub:null,
  key:[stats.asOf,week.fromDate,week.totalRub,week.paidRub].join('/')}
}
export function managerTasks(base,report,check,reception){
 if(!report||reception||report.gap<=0||check?.key===report.key)return base
 const task={key:'balance',page:null,title:'Сверьте оплаты до заезда',due:'На этой неделе',hint:'Оплаты по броням',
 detail:'По заездам этой недели в PMS осталось сверить '+report.gap.toLocaleString('ru-RU')+' ₽. Сначала исключите отмены и брони с оплатой при заселении. Сроки платежей в отчёте не указаны.',
 label:'Начать сверку'}
 const i=base.findIndex(x=>['welcome','week','growth','menu'].includes(x.key))
 return [...base.slice(0,i<0?base.length:i),task,...(i<0?[]:base.slice(i))]
}
export function validateReview(value,checked){
 return checked.length===3&&checked.every(Boolean)&&/^\d{1,10}$/.test(value)
}
