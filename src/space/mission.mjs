import {estimate,blocks} from './growth.mjs'
import {append,activeCase,updateCase} from './cowork.mjs'
import {rub} from './shift.mjs'

export function seedPlan(g){
 return {goal:1000000,rate:g.rate,demand:g.demand,robot:g.robot,extra:g.extra,lease:g.lease||0,labour:g.labour||0,baseVersion:g.version,number:g.number}
}
export function calculate(g,p){
 const selected=g.days.filter(d=>p.days?.includes(d))
 const model={...g,days:selected.length?selected:g.days,rate:p.rate,demand:p.demand,robot:p.robot,extra:p.extra,labour:p.labour,lease:p.lease}
 const a=estimate(model)
 const labour=Math.round(p.extra*p.labour/60)
 const lease=p.robot?p.lease:0
 const net=a.net
 const issues=blocks(model)
 if(p.days&&selected.length!==p.days.length)issues.push('Верните актуальные даты кампании')
 if(g.version!==p.baseVersion||p.number!==g.number)issues.push('Изменились условия кампании')
 if(g.status!=='draft')issues.push('Черновик закрыт для изменений')
 if(p.extra&&!p.labour)issues.push('Укажите стоимость дополнительного часа')
 if(net<=0&&a.net>0)issues.push('Расходы превышают эффект')
 return {...a,net,labour,lease,issues,model,remaining:Math.max(p.goal-net,0),share:Math.max(0,Math.min(100,net/p.goal*100))}
}
export function briefPlan(g,p){
 const a=calculate(g,p)
 const alternative=calculate(g,{...p,rate:10})
 const hint=p.rate>10&&g.cap>=10&&alternative.net>a.net?'При том же спросе скидка 10% даст на '+rub(alternative.net-a.net)+' больше маржи. Сначала проверьте спрос на меньшую скидку. ':''
 return 'Январь · модель на '+a.model.days.length+' дн. из учебной шахматки. При скидке '+p.rate+'% и '+a.nights+' дополнительных ночах прогноз маржи '+rub(a.net)+'. '+(a.remaining?'До цели '+rub(p.goal)+' не хватает '+rub(a.remaining)+'.':'Цель достижима по заданным допущениям.')+'\n\n'+
 hint+'На уборку нужно '+a.work+' мин, доступно '+(g.staff+p.extra)+' мин. '+(a.gap?'Добавьте '+a.gap+' мин или сократите нагрузку. ':'Времени достаточно. ')+(p.robot&&!p.lease?'Робот считается уже доступным. Для лизинга укажите платёж за период. ':'')+
 (p.rate>g.cap?'Скидка выше лимита '+g.cap+'%. ':'')+'Для прогноза на месяц нужны остатки и тарифы PMS на весь январь.'
}
export function respond(s,g,q,id,now){
 const c=activeCase(s)
 const contextual=c?.kind==='plan'
 if(/спиши|заплати|верни деньги|разошли|опубликуй/i.test(q))return null
 if(!/прибыл|марж|миллион|цель на|план роста|робот.*лизинг/i.test(q)&&!(contextual&&/кампан|робот|ресурс|скид|уборк|привлеч|сбер|ноч|лизинг|смен|%|запуск|запус|сравн|дальше|почему|сценар|сэконом|понедельник|спрос|продолж|план|час|лимит/i.test(q)))return null
 const p={...(c?.plan||seedPlan(g))}
 if(/миллион/i.test(q)&&!/[0-9]/.test(q))p.goal=1000000
 const goal=q.replace(/(\d)\s+(?=\d)/g,'$1').match(/(\d+(?:[.,]\d+)?)\s*(млн|миллион|тыс|₽|руб)/i)
 if(goal&&!/лизинг|час|аренд/i.test(q))p.goal=Math.round(parseFloat(goal[1].replace(',','.'))*(/м/i.test(goal[2][0])?1e6:/тыс/i.test(goal[2])?1e3:1))
 const pct=q.match(/(-?\d+(?:[.,]\d+)?)\s*%/)
 if(pct)p.rate=Number(pct[1])
 if(/без скид|без акци/i.test(q))p.rate=0
 if(/робот/i.test(q))p.robot=!/(без|кроме|исключи|убери|отключи)\s+робот/i.test(q)
 const demand=q.match(/(\d+)\s*(?:дополнительных\s+)?ноч/i)
 if(demand)p.demand=Number(demand[1])
 if(/усиль смену|закрой дефицит/i.test(q))p.extra+=calculate(g,p).gap
 const invalid=!Number.isInteger(p.rate)||p.goal<1||p.goal>1e9||p.rate<0||p.rate>100||p.demand>100
 const plan=invalid?c?.plan||seedPlan(g):p
 const msg=invalid?'Проверьте цель от 1 до 1 млрд ₽, скидку 0–100% и спрос до 100 ночей. Сохранил прошлые условия.':
 (/запус|понедельник|активируй/i.test(q)?'Внешние действия не выполнены. Подготовил вариант для согласования. ':'')+briefPlan(g,p)
 const next=append(s,[q,msg,12,'Открыть план'],'plan',id,now)
 return updateCase(next,{...activeCase(next),plan,versions:[{plan,time:now},...(c?.versions||[])].slice(0,20)})
}
export function alerts({queue,s,g,shift,reports},d){
 const rows=[
 ['Оплаты',d.r?.gap>0&&s.review?.key!==d.r.key?rub(d.r.gap)+' к сверке':d.r?'Нет открытой разницы':'Нужен срез PMS','Сверь оплаты по заездам',!!d.r],
 ['Продажи',reports?.quotes?.length?d.p.open+' цен к сверке':'Нужны данные о продажах','Проверь продажи из диалогов',!!reports?.quotes?.length],
 ['Гости',shift?shift.arrivalsInBot+' из '+shift.arrivals+' заездов в 8ty':'Нет отчёта','Подготовь приветствие для стойки',!!shift],
 ['Заявки',queue.length+' в очереди · демо','Кто ждёт ответа?',true],
 ['Загрузка',estimate(g).free+' свободных ночей · модель','Как увеличить прибыль в январе?',true],
 ['Ресурсы',estimate(g).gap+' мин дефицита · модель','Хватит ли смены?',true],
 ['Каталог',s.menuDraft?.length?s.menuDraft.length+' изменений':'Нет нового прайса','Сверить меню',true]
 ]
 return rows
}
export function impact(m,inputs){
 if(!m)return null
 const {base,cost}=inputs
 if(![base,cost].every(v=>/^\d{1,10}([.,]\d{1,2})?$/.test(v||'')))return null
 const minor=v=>Math.round(Number(v.replace(',','.'))*100)
 return m.net-minor(base)-minor(cost)
}
