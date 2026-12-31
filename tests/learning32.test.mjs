import test from 'node:test'
import assert from 'node:assert/strict'
import {start,actions,command,learning,guestAnswer,converse,brief,advance,persona} from '../src/space/director32.mjs'
const send=(s,type,x)=>command(s,{type,v:s.v,...x})
const first=s=>actions(s).find(x=>x.type==='stay')
const defaults={like:'',avoid:'',limit:null,mute:false}
test('profile gates all offers including stale ones',()=>{
 let s=start(),x=first(s)
 const set=p=>send(s,'profile',{id:x.id,settings:{...defaults,...p}})
 const t=set({avoid:x.k})
 assert.ok(!actions(t).some(y=>y.key===x.key))
 assert.throws(()=>send(t,'serve',{key:x.key}))
 for(const z of [{limit:0},{mute:true}]){
  const u=set(z)
  assert.ok(!actions(u).some(y=>y.id===x.id))
  assert.doesNotMatch(guestAnswer(u,x.id,'напиши гостю'),/Черновик/)
 }
 assert.ok(actions(set({like:x.k})).find(y=>y.key===x.key).p>x.p)
 assert.throws(()=>set({avoid:x.k,like:x.k}))
})
test('actual feedback changes subsequent predicted acceptance with recency weighting',()=>{
 const s=start(),x=first(s),next=actions(s).find(y=>y.k===x.k&&y.id!==x.id)
 const score=t=>actions(t).find(y=>y.key===next.key).p
 const loss=send(s,'serve',{key:x.key,response:false})
 const win=send(s,'serve',{key:x.key,response:true})
 assert.ok(score(win)>score(s)&&score(s)>score(loss))
 const older=structuredClone(loss)
 older.contacts[0].d-=25
 assert.ok(score(older)>score(loss))
 assert.ok(!actions(loss).some(y=>y.id===x.id))
 assert.equal(learning(loss).find(y=>y.k===x.k).hits,0)
 assert.equal(learning(win).find(y=>y.k===x.k).hits,1)
})
test('model degradation disables automated sale of that service',()=>{
 let s=start()
 s.contacts=Array.from({length:6},(_,i)=>({id:'sim'+i,k:'dinner',d:-i,p:.9,baseline:.5,accepted:false}))
 assert.ok(learning(s).find(y=>y.k==='dinner').limited)
 s=send(s,'mandate',{filters:{}})
 assert.equal(advance(s).contacts.length,6)
})
test('no account mutation via language, draft based on validated calculation',async()=>{
 const s=start(),before=JSON.stringify(s)
 let n=0
 const r=await converse(s,'Есть идеи?',{messages:[{q:'Контекст',body:'Да'}],filters:{cap:0}},async(messages,json)=>{
  n++
  assert.equal(messages[1].content,'Контекст')
  if(json)return JSON.stringify({intent:'plan',change:{limit:3456}})
  assert.ok(messages[0].content.includes('"limit":3456'))
  return 'Описание'
 })
 assert.deepEqual(r.filters,{cap:0,limit:3456})
 assert.equal(n,2)
 assert.equal(JSON.stringify(s),before)
})
test('invalid model directives fail closed',async()=>{
 const s=start()
 for(const change of [{execute:true},{quota:0},{goal:'__proto__'},{limit:-1},{omit:['unknown']},{cap:200},{include:['spa'],omit:['spa']}]){
  await assert.rejects(converse(s,'Запускай',{messages:[],filters:{}},async()=>JSON.stringify({intent:'plan',change})))
 }
 assert.equal(s.active,null)
})
test('guest draft limited to selected stay, no internal financial terms or send',()=>{
 const s=start(),x=first(s)
 const b=brief(s,{},x.id)
 assert.equal(b.suggestions[1].length,0)
 const draft=guestAnswer(s,x.id,'Напиши сообщение гостю')
 assert.match(draft,/Черновик без отправки/)
 assert.doesNotMatch(draft,/марж|вклад|отклик/)
 assert.equal(s.contacts.length,0)
})

