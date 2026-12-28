import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('15 ten negotiations, privacy, replacement, consent, stale events',()=>{
 for(const kind of ['ride','meal','rest','bags','cot','yoga','photo','print','tour','ski']){
 let a=s
 const id=7,view=()=>x.shared25(a,people,p,id).at(-1)
 function send(type,extra={}){
 let next=x.transact23(a,people,p,{id,type,version:a.version,number:view()?.number,...extra})
 assert.notEqual(next,a,kind+' '+type);a=next
 }
 send('start23',{kind,priority:'budget',max:7000})
 assert.ok(!/cost|margin|trail|family|marketing|auto|commission/.test(JSON.stringify(view())))
 assert.ok(!x.shared25(a,people,p,8).some(j=>j.number===view().number))
 const key=view().choices[0].key
 send('choose23',{key})
 send('failed23')
 assert.ok(view().waiting);assert.equal(view().selected,null);assert.equal(view().receipt,null)
 assert.ok(!view().choices.some(o=>o.key===key))
 send('choose23',{key:view().choices[0].key})
 if(view().status==='review')send('manual23')
 const receipt=view().receipt
 assert.ok(receipt);send('paid23')
 assert.equal(view().receipt,receipt);assert.equal(view().status,'paid')
 assert.equal(x.transact23(a,people,p,{id,type:'paid23',version:a.version-1,number:view().number}),a)
 }
})