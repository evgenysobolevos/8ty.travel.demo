import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStore,answer} from '../src/domain.mjs';
import {transition} from '../src/engine.mjs';
import {saveAccount,loadAccount,mergeCrawl,hotelKey} from '../src/hotels.mjs';
import {extractCheposh} from '../api/cheposh.mjs';
const hotel=(id,name,room)=>({id,url:'https://'+id+'/',name,sources:[],facts:[{id:'room_family',key:'room_family',category:'Rooms',label:room,value:'Размещение для семьи',status:'observed',confidence:.95}],images:{}});
function booking(h){let s=transition(initialStore(),'hotel',{hotel:h});s=transition(s,'claim');s=transition(s,'connect',{provider:'TravelLine'});for(const id of ['early','discount'])s=transition(s,'policy',{policy:{...s.policies.find(p=>p.id===id),mode:'auto',value:id==='early'?3000:5}});s=transition(s,'request');const id=s.requests[0].id;s=transition(s,'quote',{id});s=transition(s,'negotiate',{id});return transition(s,'accept',{id})}
test('both hotels complete the same flow with their own room, reservation and revenue',()=>{
  for(const h of [hotel('luchresort.ru','Лучезарный','Дуплекс семейный'),hotel('cheposhpark.ru','Чепош Парк','Барнхаус с террасой и купелью')]){
    const s=booking(h);assert.equal(s.requests[0].quote.room,h.facts[0].label);assert.equal(s.requests[0].quote.hotelId,h.id);assert.equal(s.requests[0].reservation.hotelId,h.id);assert.equal(s.requests[0].reservation.verified,true);assert.equal(s.outcomes[0].value,80000);
  }
});
test('separate accounts keep policies, bookings and agent knowledge isolated after reload',()=>{
  const map=new Map(),storage={getItem:k=>map.get(k)||null,setItem:(k,v)=>map.set(k,v)};
  const luch=booking(hotel('luchresort.ru','Лучезарный','Дуплекс семейный'));
  const cheposh=transition(initialStore(),'hotel',{hotel:hotel('cheposhpark.ru','Чепош Парк','Барнхаус')});
  saveAccount(storage,luch);saveAccount(storage,cheposh);
  assert.equal(loadAccount(storage,'luchresort.ru').requests.length,1);
  assert.equal(loadAccount(storage,'cheposhpark.ru').requests.length,0);
  assert.equal(loadAccount(storage,'cheposhpark.ru').policies[0].confirmed,false);
  assert.match(answer(cheposh.hotel,'С ребёнком',null,[]).text,/Барнхаус/);
  assert.doesNotMatch(answer(cheposh.hotel,'С ребёнком',null,[]).text,/Дуплекс/);
  assert.equal(hotelKey('https://www.cheposhpark.ru/'),'cheposhpark.ru');
});
test('rescanning preserves owner decisions only for the same hotel',()=>{
  const original=booking(hotel('cheposhpark.ru','Чепош Парк','Барнхаус'));
  const edited=transition(original,'fact',{factId:'room_family',value:'Подтверждено владельцем'});
  const fresh=hotel('cheposhpark.ru','Чепош Парк','Барнхаус');
  const merged=mergeCrawl(edited,fresh);assert.equal(merged.hotel.facts[0].value,'Подтверждено владельцем');assert.equal(merged.requests.length,1);assert.equal(merged.integration.provider,'TravelLine');
  assert.equal(mergeCrawl(edited,hotel('luchresort.ru','Лучезарный','Дуплекс')),null);
});
test('Cheposh extractor leaves facts missing when their source page was not read',()=>{
  const values=[];extractCheposh([],(_key,_label,_category,value)=>values.push(value));assert.ok(values.length>15);assert.ok(values.every(v=>v===null));
});
