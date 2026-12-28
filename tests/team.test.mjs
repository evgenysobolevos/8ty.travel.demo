import test from 'node:test'
import assert from 'node:assert/strict'
import {DatabaseSync} from 'node:sqlite'
import {teamStore} from '../api/team.mjs'
const owner='a'.repeat(28),staff='b'.repeat(28),other='c'.repeat(28)
const roles={[owner]:'Управляющий',[staff]:'Ресторан',[other]:'Ресепшен'}
const job={id:'synthetic-01',title:'Сверить цены',owner:'Ресторан',minutes:1,action:'create'}
test('Permissions isolate staff and reserve acceptance for managers',()=>{
 const {process:run}=teamStore(new DatabaseSync(':memory:'),roles)
 assert.throws(()=>run('bad',job),/401/)
 assert.throws(()=>run(staff,job),/403/)
 run(owner,job)
 assert.equal(run(other,{action:'list'}).jobs.length,0)
 const change=(token,action,rev)=>run(token,{id:job.id,action,rev,note:'ok'})
 change(staff,'start',1)
 assert.throws(()=>change(staff,'submit',1),/409/)
 change(staff,'submit',2)
 assert.throws(()=>change(staff,'accept',3),/403/)
 assert.ok(change(owner,'accept',3).jobs[0].closed)
})
test('Worker restarts preserve alarms and duplicate commands are blocked',()=>{
 const db=new DatabaseSync(':memory:')
 const a=teamStore(db,roles)
 a.process(owner,job,0)
 assert.throws(()=>a.process(owner,job,0),/409/)
 assert.equal(a.check(59999),0)
 assert.equal(a.check(60000),1)
 const b=teamStore(db,roles)
 assert.equal(b.check(61000),0)
 assert.equal(b.process(staff,{action:'list'}).jobs[0].alarm,60000)
})
test('Monday 08:00 Moscow report survives downtime, pause and role changes',()=>{
 const db=new DatabaseSync(':memory:')
 const a=teamStore(db,roles)
 const now=Date.parse('2026-12-27T23:00:00Z')
 a.process(owner,job,now)
 const config={action:'schedule',minutes:10080}
 assert.throws(()=>a.process(staff,config,now),/403/)
 const next=a.process(owner,config,now).rule.due
 assert.equal(next,Date.parse('2026-12-28T05:00:00Z'))
 const b=teamStore(db,roles)
 b.check(next+60000);b.check(next+120000)
 const data=b.process(owner,{action:'list'})
 assert.equal(data.reports.length,1)
 assert.equal(data.reports[0].late,1)
 assert.equal(data.reports[0].time,next+60000)
 assert.equal(b.process(staff,{action:'list'}).reports,undefined)
 b.process(owner,{action:'schedule',minutes:0})
 b.check(data.rule.due)
 assert.equal(b.process(owner,{action:'list'}).reports.length,1)
})
test('Optional adviser is read only and sends no tool definitions',async()=>{
 const {advise}=await import('../api/team.mjs')
 const text=await advise({question:'Test',context:{}},'local',async(url,params)=>{
  assert.ok(url.startsWith('http://127.0.0.1:11434/'))
  assert.equal(JSON.parse(params.body).tools,undefined)
  return Response.json({choices:[{message:{content:'ok'}}]})
 })
 assert.equal(text,'ok')
})
