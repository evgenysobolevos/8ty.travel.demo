import {rub} from './control.mjs'
export const standard19={organic:7,ready:166,local:110,eta:45,deadline:90,delivery:100,express:185}
export const signals19=z=>({...standard19,...z.signals})
export const sum19=(rows,f)=>rows.reduce((s,r)=>s+f(r),0)
export function linen19(z,v){
 const sig=signals19(z)
 const orders=z.orders19||[]
 const need=sum19(v.rows,r=>r.turns),obtained=sum19(orders,b=>b.units)
 const missing=Math.max(0,need-sig.ready-obtained)
 const choices=[
  {id:'partner',title:'Прачечная рядом',eta:sig.eta,cost:missing*sig.local+250},
  {id:'reserve',title:'Резерв отеля',eta:15,cost:missing*95,capacity:6},
  {id:'urgent',title:'Срочная доставка',eta:25,cost:missing*sig.express}
 ].map(c=>({...c,why:c.capacity&&missing>c.capacity?'Максимум 6 комплектов':c.eta>sig.deadline?'Не успевает к уборке':''}))
 const ranked=choices.filter(c=>!c.why).sort((a,b)=>a.cost-b.cost||a.eta-b.eta)
 const best=ranked[0],urgent=choices[2]
 const saved=sum19(orders,r=>r.gain),spent=sum19(orders,r=>r.cost)
 const cost=missing?best.cost:0,gain=missing?urgent.cost-cost:0
 const key=missing?[missing,best.id,cost,best.eta,sig.deadline].join('/'):null
 return {sig,need,obtained,missing,choices,best,ranked,cost,gain,saved,spent,key,orders}
}
export function risk19(q,z){
 if(q.status!=='new')return 0
 if(q.id==='support')return 1000002
 if(q.id==='linen')return 1000001
 if(q.stop)return -1
 return q.id==='catalog'?1:Math.max(0,q.value)
}
export function why19(m,z,id){
 const {linen:l,a,v,options}=m
 const q=m.tasks.find(t=>t.id===id)
 if(!q)return 'Сейчас действие не требуется.'
 const block=q.status==='reserved'?'Резерв сохранён до проверки исполнения.':q.status==='new'?(q.stop|| (q.level===1?'Нужна проверка сотрудника':q.level===2?'Запрошу ваше согласование':q.cost>z.limit?'Сумма превышает лимит L3 '+rub(z.limit):'Могу выполнить по правилу L3')):''
 let reason=''
 if(id==='linen')reason=l.missing?'Нужно '+l.need+', готовы '+(l.sig.ready+l.obtained)+'. '+l.best.title+' за '+rub(l.cost)+' успевает за '+l.best.eta+' мин. '+(l.ranked[1]?'Следующий вариант дороже на '+rub(l.ranked[1].cost-l.cost)+'.':'Другие варианты не проходят по сроку или объёму.'):'Потребность закрыта. Дополнительный заказ не требуется.'
 if(id==='offer'){
  const best=a.rates.best
  reason=q.status==='done'?'Прогноз '+rub(a.offer.net)+', результат '+rub(v.lift)+'. Продления сверены по номерам.':best.net<=0?'Скидка не даёт дополнительной маржи. Сохраняю прямой тариф.':'При скидке '+best.rate+'% прогноз '+rub(best.net)+'. '+(best.net>a.offer.net?'Текущий выбор уступает на '+rub(best.net-a.offer.net)+'.':'Это максимум среди разрешённых тарифов.')+' Учитываю затраты и обычный спрос.'
 }
 if(id==='reach'){
  const best=[...options].sort((a,b)=>b.net-a.net)[0]
  reason=q.status==='done'?'Получено '+v.active.length+' активаций. Канал зафиксирован, повторно не отправляю.':'Лидер по вкладу — '+best.name+' · '+rub(best.net)+'. Ожидаю '+best.expected+' активаций при затратах '+rub(best.cost)+'. Оценка доставки Telegram — '+signals19(z).delivery+'%.'
 }
 if(id==='desk')reason='Стоимость смены '+rub(q.cost)+' против '+rub(a.extra*15)+' за сверхурочную работу.'
 if(id==='stock')reason='Выбрал минимальную цену с доставкой к открытию кухни. Экономия против экспресс-поставки '+rub(m.stockSave)+'.'
 if(id==='clean')reason='Робот с бригадой стоит '+rub(a.cleaning)+', подрядчик — '+rub(m.baseClean)+'.'
 if(id==='support')reason='Риск срыва уборки важнее дополнительных продаж. Учту доплату после подтверждения замены.'
 return [reason||q.text,block].filter(Boolean).join(' ')
}
// Generate observations only. Decisions are recomputed by the same rules as manual readings.
export function observe19(z,v,random=Math.random){
 const pick=arr=>arr[Math.floor(random()*arr.length)]
 const l=linen19(z,v)
 const phase=(z.reads||0)%3
 if(phase===1&&z.records.reach?.status!=='done')return {...l.sig,delivery:pick([25,45,75,100].filter(r=>r!==l.sig.delivery))}
 if(phase===2&&z.records.offer?.status!=='done')return {...l.sig,organic:pick([7,22,26,28,32,36].filter(r=>r!==l.sig.organic))}
 return {...l.sig,ready:Math.max(0,l.need-pick([4,9,13,22,32,0])),local:pick([95,115,130,165]),eta:pick([35,55,80,110])}
}
export function valid19(s){
 return Object.entries({organic:[1,38],ready:[0,400],eta:[5,240],local:[50,400],delivery:[0,100],deadline:[25,180],express:[100,400]}).every(([k,[lo,hi]])=>Number.isInteger(s[k])&&s[k]>=lo&&s[k]<=hi)
}
export function timeline19(z){
 let hotel=0,platform=0
 return (z.ledger19||[]).map(r=>({...r,hotel:hotel+=r.delta,platform:platform+=r.share}))
}
