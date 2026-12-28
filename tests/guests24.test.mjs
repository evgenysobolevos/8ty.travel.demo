import test from 'node:test'
import assert from 'node:assert/strict'
import {initial21,roster21,change21,shift24,delta24,value23,transact23,memory24} from '../src/space/guests21.mjs'
const guests=roster21({days:[[23,18,1]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
function step(s=initial21(),type='init',pol=p){
 return shift24(change21(s,guests,pol,{type,version:s.version}),guests,pol)
}
const ride=s=>s.cases23[0]
const next=s=>step(s,'next')
test('Rebooks on fresh delegated choice and settles only at airport',()=>{
 let s=step()
 assert.equal(ride(s).chosen.key,'fixed')
 assert.equal(shift24(s,guests,p),s)
 s=next(s)
 assert.equal(ride(s).chosen.key,'car')
 assert.equal(ride(s).failed.length,1)
 assert.equal(ride(s).trail.filter(e=>e.text.includes('Подтверждаю')).length,2)
 for(let tick=2;tick<=4;tick++){
  s=next(s)
  assert.equal(ride(s).status,'booked')
  assert.equal(transact23(s,guests,p,{version:s.version,id:ride(s).gid,number:1,type:'paid23'}),s)
  assert.equal(delta24(s).margin,950)
 }
 s=next(s)
 assert.deepEqual(delta24(s),{margin:2550,extra:1275,base:1275,count:2})
 assert.equal(value23(s).partner,0)
 assert.equal(value23(s).spend,12)
 assert.equal(delta24(s,100).extra,0)
 assert.equal(delta24(s,0).extra,2550)
 assert.equal(shift24(s,guests,p),s)
})
test('Adverse conditions change the schedule and comparison',()=>{
 const s=step(step(),'weather')
 assert.equal(ride(s).depart,'09:30')
 assert.equal(ride(next(s)).depart,'09:30')
 assert.equal(ride(step(s,'weather')).depart,'11:00')
})
test('Manual review for replacement over hotel limit',()=>{
 let s=step(step(),'next',{...p,limit:6300})
 assert.equal(ride(s).status,'review')
 assert.equal(ride(s).receipt,undefined)
 for(let i=0;i<4;i++)s=next(s)
 assert.equal(ride(s).late24,true)
 assert.equal(value23(s).direct,1600)
})
test('Pause, global stop, owner, off, no incoming delegation',()=>{
 for(const a of [{pause:true},{auto:false}]){const s={...initial21(),...a};assert.equal(shift24(s,guests,p),s)}
 for(const a of [{stop:true},{owner:false}]){const s=initial21();assert.equal(shift24(s,guests,{...p,...a}),s)}
 const s=initial21()
 assert.equal(shift24(s,guests.map(g=>({...g,bot:false})),p),s)
})
test('Changed menu respects breakfast mandate and budget',()=>{
 let s=step(initial21(),'init',{...p,food:{price:1500}})
 assert.equal(s.cases23[1].status,'empty')
 assert.equal(s.cases23[1].chosen,null)
})
test('History and memories scoped to current guest',()=>{
 const s=step()
 const r=ride(s)
 assert.equal(memory24(guests[r.gid],s,guests).key,'ride')
 assert.equal(memory24(guests[4],s,guests).last,undefined)
})
test('Late snow triggers human reconciliation, never silent payment',()=>{
 let s=step(next(next(next(step()))),'weather')
 assert.equal(ride(s).late24,true)
 s=next(next(s))
 assert.equal(ride(s).status,'booked')
 assert.equal(value23(s).direct,1600)
})
import {priority24} from '../src/space/guests21.mjs'
test('Guest preference is scoped and leaves the current order intact',()=>{
 const s=step(),id=ride(s).gid
 const after=transact23(s,guests,p,{version:s.version,id,type:'preference24',choice:'fast'})
 assert.equal(priority24(guests[id],after),'fast')
 assert.equal(priority24(guests[4],after),'balance')
 assert.deepEqual(after.cases23,s.cases23)
})