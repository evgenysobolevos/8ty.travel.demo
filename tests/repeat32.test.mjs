import test from 'node:test'
import assert from 'node:assert/strict'
import {start,advance,command,actions,report,ledger} from '../src/space/director32.mjs'
test('repeat sale is attributed to same customer only at checkout',()=>{
 let s=start()
 const x=actions(s).find(x=>x.key==='-9_0_-6_-4/return')
 s=command(s,{type:'serve',v:s.v,key:x.key})
 assert.ok(s.contacts[0].accepted)
 while(s.day<x.back.out){assert.equal(report(s).returns,0);s=advance(s)}
 assert.equal(report(s).returns,1)
 assert.equal(report(s).clients,ledger(s).done.length-1)
 assert.ok(report(s).repeatMargin>0)
})
test('only approved services can be sold automatically',()=>{
 let s=start()
 s=command(s,{type:'mandate',v:s.v,filters:{}})
 for(let i=0;i<7;i++)s=advance(s)
 assert.ok(s.contacts.some(x=>x.accepted))
 assert.ok(s.contacts.every(x=>x.by==='L3'&&x.k==='dinner'))
})


