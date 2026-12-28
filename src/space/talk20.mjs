import {rub,short} from './control.mjs'
import {plan20,channels20,validate20,stages20} from './director20.mjs'
export function summary20(s,p){
 const {row,base,current:t}=p
 return row.label+' · в PMS '+row.pms+' броней. В модели загрузка '+Math.round(base.nights/5.04)+'% → '+t.ops.occ+'%. '+channels20[t.channel]+(t.discount?' −'+t.discount+'%':'')+'. '+(s.responses==null?'Прогноз':'По откликам')+' · '+t.extra+' новых броней, '+rub(t.net)+' дополнительной маржи. Кухне нужно '+t.ops.packs+' уп. '+(t.ops.robot?'ТО — '+short(row.days[t.ops.day])+'.':'Робот недоступен, уборка вручную.')
}
export function local20(raw,s,periods,context){
 const t=raw.toLowerCase().replace(/ё/g,'е').replace(/(\d)[\u00a0 ](?=\d{3}\b)/g,'$1')
 const p=plan20(s,periods),{chosen,current,base,row,c}=p
 const prev=s.chat?.at(-1)
 const draft=prev?.seq===s.seq&&prev?.proposal?prev.proposal:c
 const delta={}
 const answer=(text,extra={})=>({q:raw,text,seq:s.seq,...extra})
 if(/отмени.*(вариант|изменени)|верни.*исходн/.test(t))return answer('Черновик снят. '+summary20(s,p))
 if(/без (?:акци|кампан|привлеч)|не запуск/.test(t))delta.channel='none'
 else if(/без сбер|только напряму|только прям|прямой канал|напрямую/.test(t))delta.channel='direct'
 else if(/сбер/.test(t)&&!/(почему|зачем|сравни)/.test(t))delta.channel='premium'
 else if(/выбери сам|любой канал/.test(t))delta.channel='auto'
 if(/без робот|робот.*(слом|недоступ|не работа)|отключи робот/.test(t))delta.robot=false
 if(/верни робот|с роботом|робот.*(в строю|\sдоступен|почин)/.test(t))delta.robot=true
 if(/без скид|никак.*скид/.test(t)){delta.discount=0;delta.channel='auto'}
 const discount=t.match(/скид[а-я]*[^\d%]{0,20}(\d+)\s*%?/)||(!/загруз|цель|спрос/.test(t)&&t.match(/(\d+)\s*%/))
 const target=t.match(/(?:загруз[а-я]*|цель|занятост[а-я]*)[^\d%]{0,15}(\d+)\s*%?/)
 const budget=t.match(/(?:бюджет[а-я]*|лимит|потрат[а-я]*|уложи[а-я]*)[^\d]{0,18}(\d+)\s*(тыс|к\b|k\b)?/)
 const boost=t.match(/(?:еще|плюс|добав[а-я]*|\+)\s*(\d+)\s*брон/)
 const stock=t.match(/(\d+)\s*порци/)
 if(discount){delta.discount=+discount[1];if(!delta.discount)delta.channel='auto'}
 if(target)delta.target=+target[1]
 if(budget)delta.limit=+budget[1]*(budget[2]?1000:1)
 if(boost)delta.boost=+boost[1]
 if(stock)delta.stock=+stock[1]
 if(/закуп.*(спроси|согласован|вручную)/.test(t))delta.buyAuto=false
 if(/закуп.*авто/.test(t))delta.buyAuto=true
 if(/(что измен|сравни|почему|поясни|подробнее|покажи расчет)/.test(t)&&prev?.proposal&&prev.seq===s.seq&&!Object.keys(delta).length){
  const next=plan20({...s,config:draft},periods)
  return answer('Сравниваю с действующим планом. Закупка '+current.ops.packs+' → '+next.current.ops.packs+' уп. Маржа '+rub(current.net)+' → '+rub(next.current.net)+'. '+next.why,{proposal:draft})
 }
 if(Object.keys(delta).length){
  if(s.stage)return answer('Условия уже согласованы. '+(s.stage===1?'До отправки можно снять резерв.':'Исполненные действия сохраню. Новые условия можно задать на следующую неделю.'))
  const next={...draft,...delta}
  if(!validate20(next))return answer('Проверьте границы модели. Скидка 0–20% с шагом 5, загрузка 20–90%, бюджет до 300 000 ₽, до 150 дополнительных броней и 600 порций.')
  const test=plan20({...s,config:next},periods)
  return answer(summary20(s,test)+' Разница с планом '+rub(test.current.net-current.net)+'. '+(test.blocked?test.why+' Стоимость с резервом '+rub(test.current.risk)+'.':'Лимит расходов '+rub(next.limit)+'. До согласования ничего не запускаю.'),{proposal:next})
 }
 if(/запусти|согласу|подтверждаю|выполни|давай|сделай|оплати/.test(t))return answer('Для исполнения используйте кнопку в плане. Сначала проверьте охват, условия и предел расходов '+rub(current.risk)+'.')
 if(/почему|альтернатив|сравни|лучше|вместо|выгод/.test(t)){
  const alt=p.ranked.find(o=>o.channel!==current.channel)||p.ranked[1]
  return answer(p.why+' '+channels20[current.channel]+' даёт '+rub(chosen.net)+'. '+(alt?'Альтернатива «'+channels20[alt.channel]+'» даёт '+rub(alt.net)+'. ':'')+'Из оплат вычтены обслуживание, привлечение, потеря маржи из-за скидки, изменение закупок и нагрузки смены.')
 }
 if(/обуч|науч|ошиб|прошл|усво|опыт|точност|промах/.test(t)){
  const h=s.history.at(-1)
  return answer(h?h.label+' · ожидал '+h.expected+' броней, получено '+h.extra+'. Учитываю '+h.responses+' откликов на '+h.impressions+' контактов в новой оценке этого канала. Полномочия остались прежними.':'Завершённых недель пока нет. Для первого прогноза использую гипотезы о конверсии, затем обновлю их по откликам.')
 }
 if(/робот|уборк|график|техобслуж/.test(t))return answer(current.ops.robot?'ТО '+short(row.days[current.ops.day])+'. Нагрузка '+current.ops.cleaning[current.ops.day]+' минут. Экономия относительно среды '+rub(current.ops.serviceSaving)+'. Даты без данных исключены.':'Робот отключён. В модели на уборку остаётся 540 минут команды в день. Усиление стоит '+rub(current.ops.after)+'.')
 if(/закуп|кухн|завтрак|порци/.test(t))return answer('Нужно '+current.ops.portions+' порций с запасом 8%. На складе '+c.stock+'. По 10 порций в упаковке требуется '+current.ops.packs+' уп. за '+rub(current.ops.goods)+'. Без кампании — '+current.without.packs+' уп.')
 if(/марж|доход|денег|прибыл|лимит|бюджет|выруч|затрат/.test(t))return answer('Оплаты '+rub(current.sales)+', переменные затраты '+rub(current.variable)+', реклама '+rub(current.ads)+', скидки органическим гостям '+rub(current.displacement)+', изменение затрат кухни и смены '+rub(current.stockDelta+current.labor)+'. Вклад '+rub(current.net)+'. Осталось '+rub(c.limit-p.spent-p.reserve)+' вне резерва.')
 if(/брон|недел|загруз|план|ситуац|рекоменду|предлож|отел|сделат/.test(t))return answer(summary20(s,p)+' '+p.why)
 return answer('Уточните, что изменить в плане. Например, «без робота, скидка до 10%, бюджет 35 тысяч». Для открытого обсуждения можно подключить локальную модель.',{unmatched:true})
}
export function prompt20(s,p,question,context){
 const brief={week:p.row.label,pmsBookings:p.row.pms,phase:stages20[s.stage],model:summary20(s,p),settings:p.c,remaining:p.c.limit-p.spent-p.reserve,
 options:p.options.map(t=>[channels20[t.channel],t.discount,t.extra,t.net,t.reason]),past:s.history.map(h=>[h.label,h.expected,h.extra,h.net]),
 recent:s.chat.slice(-5).map(r=>[r.q.slice(0,350),r.text.slice(0,500)]),currentShift:context}
 return {question,context:brief}
}
