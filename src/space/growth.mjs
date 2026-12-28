// Isolated January simulator. Monetary calculations in integer roubles.
export const rooms = {101:'BBBBFFF',102:'FFFBBBB',103:'BBFFBBF',104:'FFBBBHF',105:'XXFFBBB',106:'HBBFFFF'}
export const rack={101:12000,102:13000,103:16000,104:17000,105:14000,106:17000}
const weeks=[rooms,{101:'BFFBBBF',102:'BBFFFBB',103:'FFBBHBB',104:'BFFFBBF',105:'FFFFBBB',106:'XBBFFBB'},{101:'FFFBBFF',102:'FFFFHBB',103:'BBFFFBF',104:'BFFFFFB',105:'FFBBFFB',106:'XFFFFFB'}]
export const lines=Object.fromEntries(Object.keys(rooms).map(id=>[id,weeks.map(w=>w[id]).join('')]))
export const weekDays=day=>Array.from({length:7},(_,i)=>11+7*Math.floor((day-11)/7)+i)
export const dates=[11,12,13,14,15,16,17]
export const initialGrowth=()=>({
  days:dates,rate:15,demand:12,robot:true,staff:180,extra:0,
  selected:null,status:'draft',cap:15,limit:20000,connected:true,
  version:1,events:[],number:1,history:[],role:'owner'
})
export function stock(days,units=Object.keys(rooms)){
  const cells=Object.entries(lines).filter(([id])=>units.includes(id)).map(([,row])=>row).flatMap(row=>days.map(day=>row[day-11]))
  const count=code=>cells.filter(x=>x===code).length
  const fund=cells.length-count('X')
  return {fund,sold:count('B'),free:count('F'),held:count('H'),repair:count('X')}
}
export function estimate(g,rate=g.rate){
  const inventory=stock(g.days,g.units)
  let nominal=0,soldValue=0
  for(const id of g.units||Object.keys(lines))for(const day of g.days){
    const type=lines[id][day-11]
    if(type==='F')nominal+=rack[id]
    if(type==='B')soldValue+=rack[id]
  }
  const rackRate=inventory.free?Math.round(nominal/inventory.free):0
  const base=g.organicPct??(g.days[0]<18?33:g.days[0]<25?28:20)
  const organic=Math.round(inventory.free*base/100)
  const capacity=inventory.free-organic
  const response=rate?Math.pow(rate/15,(g.elasticity??130)/100):0
  const nights=Math.max(0,Math.min(capacity,g.quota??Infinity,Math.round(g.demand*response*(1-(g.cancellations??0)/100))))
  const price=Math.round(rackRate*(100-rate)/100)
  const spend=rate?20000:0
  const resources=rate?Math.round(g.extra*(g.labour||0)/60)+(g.robot?g.lease||0:0):0
  const loss=organic*(rackRate-price)
  const net=nights*(price-4500)-loss-spend-resources
  const visits=Math.ceil(nights/2)
  const work=visits*40-(g.robot?Math.floor(visits/6)*45:0)
  const portions=nights*2
  return {...inventory,nominal,soldValue,rackRate,loss,base,resources,organic,capacity,nights,price,spend,net,work,portions,visits,
    packs:Math.ceil(Math.max(0,portions+4-9-3)/6),gap:Math.max(0,work-g.staff-g.extra),
    forecast:inventory.sold+organic+nights,
    threshold:rate&&price>4500?Math.floor((spend+resources+loss)/(price-4500))+1:0}
}
export const phases={draft:'Расчёт',review:'На согласовании',approved:'Согласовано',unknown:'Проверяем канал',live:'Идёт показ',closed:'Остановлено'}
export function blocks(g){
  const p=estimate(g)
  return [!g.connected&&'Сверьте остатки',!g.rate&&'Базовый тариф без кампании',
    g.rate&&p.net<=0&&'Нет положительного эффекта',g.rate>g.cap&&'Скидка выше лимита',
    p.spend>g.limit&&'Недостаточно бюджета',p.gap>0&&'Не хватает времени на уборку'].filter(Boolean)
}
export function transitionGrowth(g,action,version=g.version){
  if(g.version!==version)return g
  let next={...g,version:g.version+1}
  const p=estimate(g)
  const record=(status,text)=>{
    next.status=status
    next.events=[{text,status,time:Date.now(),id:g.number,net:p.net,rate:g.rate,days:g.days.join(', '),version:g.version},...g.events]
    return next
  }
  if(action==='reset'&&g.status==='closed')return {...initialGrowth(),version:next.version,events:g.events,number:g.number+1,cap:g.cap,limit:g.limit,connected:g.connected}
  if(action==='edit'&&['review','approved'].includes(g.status))return record('draft','Согласование снято. Резерв освобождён')
  if(action==='review'&&g.status==='draft'&&!blocks(g).length)return record('review','Подготовлен расчёт для владельца')
  if(action==='approve'&&g.status==='review'&&g.role==='owner'&&!blocks(g).length)return record('approved','Владелец согласовал условия. Резерв 20 000 ₽')
  if(g.status==='approved'&&g.role==='owner'&&!blocks(g).length){
    if(action==='launch')return record('live','Канал подтвердил показ в симуляторе')
    if(action==='timeout')return record('unknown','Нет ответа. Повторный запуск заблокирован')
  }
  if(g.status==='unknown'&&action==='check')return record('live','Симулятор подтвердил исходную операцию')
  if(g.status==='live'&&action==='stop')return record('closed','Показ остановлен. Тестовый канал подтвердил расход 20 000 ₽. Эффект не измерен')
  return g
}
