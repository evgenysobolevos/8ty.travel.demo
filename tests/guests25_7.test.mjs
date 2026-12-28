import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('03 — search and priority from live state',()=>{
 const rows=people.map(g=>x.index25(g,s,ts))
 const find=q=>rows.filter(r=>x.find25(r,q,s))
 for(const [q,fn] of [['Кто завтра приезжает с детьми?',r=>r.g.family&&r.g.start===1],['Кто у нас третий раз?',r=>r.g.visits===3],['Кто уже дважды жаловался?',r=>r.tasks.some(t=>t.key==='move')],['Кому можно предложить продление?',r=>r.extend]]){
  assert.ok(find(q).length);assert.deepEqual(find(q),rows.filter(fn))
 }
 assert.equal(find('Кому мы обещали ранний заезд?').length,0)
 const booked=step(step(s,'agree',{id:2}),'approve',{id:2})
 assert.ok(x.find25(x.index25(people[0],booked,x.tasks21(booked,people,p)),'Кому мы обещали ранний заезд?',booked))
 assert.equal(find('D8105').length,1)
 assert.equal(x.index25(find('Кому можно предложить продление?')[0].g,{...s,load:94},ts).extend,false)
})