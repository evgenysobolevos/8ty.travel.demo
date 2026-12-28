// One export replaces the previous selection. All posted money is in kopecks.
export const header='дата;операция;задача_8ty;вид;статус;сумма_коп;возврат_коп;затраты_коп'
export function reconcile(csv){
 const [first,...rows]=csv.replace(/^\uFEFF/,'').trim().split(/\r?\n/)
 if(first!==header||!rows.length||rows.length>5000)throw Error('Нужны заголовок из шаблона и от 1 до 5 000 строк.')
 const ids=new Set(),dates=[]
 const r={sales:0,fees:0,saved:0,cost:0,excluded:0,count:0,returns:0}
 for(const [index,line] of rows.entries()){
   const [day,id,task,kind,status,...fields]=line.split(';')
   const fail=reason=>{throw Error('Строка '+(index+2)+' · '+reason)}
   if(!/^\d{4}-\d\d-\d\d$/.test(day)||!Number.isFinite(Date.parse(day))||new Date(day).toISOString().slice(0,10)!==day)fail('проверьте дату')
   const code=v=>/^[a-zA-Z0-9_-]{1,60}$/.test(v||'')
   if(!code(id)||ids.has(id))fail('пустой, неверный или повторный ID операции')
   ids.add(id)
   if(!['продажа','комиссия','экономия','расход'].includes(kind)||!['закрыто','ожидание','отмена'].includes(status)||fields.length!==3||fields.some(v=>!/^\d{1,11}$/.test(v)))fail('проверьте вид, статус и суммы в копейках')
   const [gross,back,cost]=fields.map(Number)
   if(back>gross||kind==='расход'&&(gross||back))fail('проверьте возврат или расход')
   if(!task){r.excluded++;continue}
   if(!code(task))fail('недопустимый ID задачи')
   dates.push(day)
   r.cost+=cost
   if(status!=='закрыто'){r.excluded++;continue}
   r.count++
   r.returns+=back
   if(kind==='продажа')r.sales+=gross-back
   if(kind==='комиссия')r.fees+=gross-back
   if(kind==='экономия')r.saved+=gross-back
 }
 if(!dates.length)throw Error('Нет операций с ID задачи 8ty.')
 dates.sort()
 return {...r,from:dates[0],to:dates.at(-1),net:r.sales+r.fees+r.saved-r.cost}
}
export function breakfast(price,n,share){
 const revenue=Math.round(price*100)*n
 const cost=Math.round(revenue*share/100)
 return {revenue,cost,margin:revenue-cost}
}
