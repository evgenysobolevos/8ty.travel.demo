import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('09 cohort integrity',()=>{
 for(const [q,fn] of [['Кто приедет завтра?',g=>g.start===1],['Кто уезжает завтра?',g=>g.kind==='in'&&g.end===1],['Кто приедет сегодня?',g=>g.kind==='arrival'],['Повторные жалобы',g=>ts.some(t=>t.g.id===g.id&&t.key==='move')]]){
 assert.equal(x.plan25(q).repeat,false)
 assert.deepEqual(x.execute25(x.plan25(q),s,people,p).ids.sort(),people.filter(fn).map(g=>g.id).sort(),q)
 }
})