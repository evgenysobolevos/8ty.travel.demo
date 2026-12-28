export function paymentError(row,id,records){
 if(row.state==='excluded')return ''
 if(!row.verified)return 'Проверьте оказание услуги и поступление оплаты.'
 if(!/^[A-Z0-9_-]{2,36}$/.test(row.ref))return 'Укажите обезличенный код операции из 2–36 символов.'
 if(Object.entries(records).some(([key,x])=>key!==id&&x.ref===row.ref))return 'Этот код операции уже использован.'
 if(!Number.isSafeInteger(row.paid)||row.paid<=0||row.paid>1e11)return 'Укажите сумму оплаты больше нуля.'
 if(!Number.isSafeInteger(row.back)||row.back<0||row.back>row.paid)return 'Проверьте возврат. Он не может превышать оплату.'
 return ''
}
export function evidence(quotes,records={}){
 const sum={priority:0,agreed:0,pending:0,open:0,closed:0,excluded:0,paid:0,back:0,net:0}
 for(const q of quotes){
  const r=records[q.id]
  sum.agreed+=q.amount*100
  if(r?.amount!==q.amount||r?.label!==q.label||paymentError(r,q.id,records)){
   sum.open++;sum.pending+=q.amount*100
   if(q.label==='Апгрейд номера')sum.priority+=q.amount*100
  }else if(r.state==='excluded'){sum.excluded++}
  else {sum.closed++;sum.paid+=r.paid;sum.back+=r.back}
 }
 sum.net=sum.paid-sum.back
 return sum
}
export function kopecks(text){
 if(!/^\d{1,10}([.,]\d{1,2})?$/.test(text))return NaN
 const [whole,fraction='']=text.split(/[.,]/)
 return Number(whole)*100+Number(fraction.padEnd(2,'0'))
}
