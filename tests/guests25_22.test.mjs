import test from 'node:test'
import assert from 'node:assert/strict'
import * as x from '../src/space/guests21.mjs'
const people=x.roster21({days:[[23,18,1],[9,4,0],[20,5,0]],inhouse:64,leaving:18})
const p={owner:true,mode:3,limit:7000,rights:{}}
const step=(s=x.initial21(),type='init',a={})=>x.shift24(x.change21(s,people,p,{type,version:s.version,...a}),people,p)
const s=step(),ts=x.tasks21(s,people,p)
test('10 resource projection',()=>{
 const o=a=>x.operations25({...s,...a},people,p)
 assert.equal(o().turns,18);assert.equal(o().clean,630);assert.equal(o().manual,570)
 assert.equal(o({load:94}).priority,null);assert.ok(o().priority)
 assert.ok(o({snow:true}).minutes>o().minutes)
 const meal={kind:'meal',chosen:{hotel:true},status:'booked'}
 assert.equal(o().portions,4);assert.equal(o().extra,2)
 assert.equal(o({cases23:[meal]}).portions,4)
 assert.equal(o({cases23:[meal,meal]}).extra,4)
 assert.equal(o({cases23:[{...meal,status:'closed'}]}).portions,2)
 assert.equal(o({cases23:[{...meal,chosen:{hotel:false}}]}).portions,2)
 assert.equal(o({cases23:[{...meal,kind:'rest'}]}).spa,1)
})