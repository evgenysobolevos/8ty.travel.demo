import {totals,split} from './state.mjs'

const approved=['SIM-0','SIM-1','SIM-2','SIM-3','05.01.02','07.05.02','07.06.03','10.02.04','10.02.05','09.02.08','10.01.03','07.06.05']
export const verified=x=>approved.includes(x.id)
export const matches=(a,q)=>[a.id,a.goal,a.solution,a.stage,...a.candidates].join(' ').toLowerCase().includes(q.trim().toLowerCase())
const valid=n=>Number.isSafeInteger(n)&&n>=0
export function execute(s,action,a,ref,now=new Date().toISOString()){
 const next=structuredClone(s)
 const access=next.access??={},runs=next.calls??=[],journal=next.entries??=[]
 function log(text){next.log.unshift({ref:ref||a.id,text,time:now})}
 const check=(ok,msg)=>{if(!ok)throw Error(msg)}
 if(action==='need'){
    next.unmet??={}
    const k=a.id
    next.unmet[k]=(next.unmet[k]||0)+1
    log('Не закрыт спрос · '+a.solution)
    return next
 }
 const running=runs.find(r=>r.id===ref)
 if(action==='release'||action==='settle'){
   check(running&&running.tool===a.id,'Запуск не найден')
   if(running.state!=='held')return s
   running.state=action==='release'?'released':'done'
   running.cost=running.state==='done'?running.quote:0
   journal.unshift({time:now,id:ref,code:'release',delta:running.reserve})
   if(running.cost)journal.unshift({time:now,id:ref,code:running.ledger,delta:-running.cost})
   log((running.cost?'Результат получен · ':'Резерв снят · ')+a.solution)
   return next
 }
 if(action==='off'){
   delete access[a.id]
   log('Отключено для новых задач · '+a.solution)
   return next
 }
 check(verified(a),'Нужны проверка исполнителя и условия договора')
 check(valid(a.estimatedKop)&&valid(a.reserveKop)&&a.reserveKop>=a.estimatedKop,'Нет согласованной стоимости')
 if(action==='on'){
   if(access[a.id])return s
   access[a.id]={limit:a.reserveKop,candidate:a.candidates[0],quote:a.estimatedKop}
   log('Разрешено в демо · '+a.solution)
   return next
 }
 check(action==='run'&&ref,'Неизвестное действие')
 if(running)return s
 const rule=access[a.id]
 check(rule&&rule.candidate===a.candidates[0]&&rule.limit>=a.reserveKop&&rule.quote>=a.estimatedKop,'Проверьте нового поставщика или обновлённый тариф')
 check(!runs.some(r=>r.tool===a.id&&r.state==='held'),'Есть незавершённый запрос')
 check(totals(next).available>=a.reserveKop,'Недостаточно бюджета агента')
 runs.unshift({id:ref,tool:a.id,name:a.solution,provider:rule.candidate,state:'held',reserve:a.reserveKop,quote:a.estimatedKop,cost:0,ledger:a.ledger,proof:a.proof,wallet:a.wallet})
 journal.unshift({time:now,id:ref,code:'reserve',delta:-a.reserveKop})
 log('Зарезервировано · '+a.solution)
 return next
}
export function net(s){
 const t=totals(s)
 const direct=s.jobs.filter(j=>j.paid&&!j.partner&&j.status==='done')
 const expense=direct.reduce((n,j)=>n+(j.directCost??Math.round(.55*j.price)),0)
 const platform=s.jobs.reduce((n,j)=>n+split(j).platform,0)
 return {expense,hotel:(t.direct+t.hotel-expense)*100-t.spent,platform:platform*100}
}
