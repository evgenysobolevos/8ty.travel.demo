import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
// Cross-feature regression matrix, independent of production systems.
function group(label,count,fn){
 for(let i=0;i<count;i++)test(label+' '+(i+1),()=>fn(i))
}
group('register',15,i=>{
 const g=people[i]
 assert.deepEqual(people.filter(r=>x.find25(x.index25(r,s,ts),g.code,s)).map(r=>r.id),[i])
})
group('desk without consent',10,i=>{
 const g=people.filter(r=>x.invitation22(r,s,ts)==='ready')[i]
 const a={...s,off:{[g.id]:true}}
 assert.equal(x.invitation22(g,a,ts),'skip')
 assert.ok(!step(a,'showPlan',{id:g.id}).invited?.[g.id])
})
group('Connect supplier failover',20,i=>{
 const kind=x.extensions25[i][0],id=7
 const a=x.transact23(s,people,p,{id,type:'start23',kind,priority:'fast',version:s.version,max:9999})
 const r=a.cases23.at(-1),number=r.number,key=r.chosen.key
 const b=x.transact23(a,people,p,{id,number,key,type:'choose23',version:a.version})
 const c=x.transact23(b,people,p,{id,number,type:'failed23',version:b.version})
 const view=x.shared25(c,people,p,id).at(-1)
 assert.equal(view.choices.length,1);assert.notEqual(view.choices[0].key,key);assert.ok(view.waiting)
})
group('Cowork filters',15,i=>{
 const day=['today','tomorrow','depart','inhouse','all'][i%5],family=i>=5&&i<10,repeat=i>=10
 const a=x.execute25({kind:'prepare',day,family,repeat},s,people,p)
 const expected=people.filter(g=>(!family||g.family)&&(!repeat||g.visits>1)&&[g.kind==='arrival',g.start===1,g.kind==='in'&&!g.end,g.kind==='in',g.kind!=='past'][i%5])
 assert.deepEqual(a.ids.sort(),expected.map(g=>g.id).sort())
})
group('autonomy boundaries',15,i=>{
 const a={...s,ceiling:i*500}
 const r={kind:'ride',chosen:{price:i*500+1,auto:true}}
 assert.equal(x.can23(r,a,p),false)
 assert.equal(x.can23({...r,chosen:{price:i*500,auto:true}},a,p),true)
 assert.equal(x.can23({...r,chosen:{price:0,auto:true}},a,{...p,stop:true}),false)
})
group('economics',10,i=>{
 const a={cases23:[{gid:1,kind:'meal',number:i,chosen:{price:1234+i*11,hotel:false},status:'paid',trail:Array(i).fill({actor:'Connect'})}]}
 const l=x.ledger25(a,[],p)
 assert.equal(l.net,Math.round((1234+i*11)*.08)-4*i);assert.equal(l.margin,0)
})
group('private views',10,i=>{
 const id=i+3
 const a=x.transact23(s,people,p,{id,type:'start23',kind:'bags',priority:'budget',max:0,version:s.version})
 assert.equal(x.shared25(a,people,p,id).at(-1).choices[0].price,0)
 assert.deepEqual(x.shared25(a,people,p,id+1),x.shared25(s,people,p,id+1))
})
group('shift transitions',5,i=>{
 let a=s
 for(let j=0;j<=i;j++)a=step(a,'next')
 assert.equal(a.tick,i+1)
 assert.equal(x.operations25(a,people,p).priority,null)
})