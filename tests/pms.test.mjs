import test from 'node:test';
import assert from 'node:assert/strict';
import {initialStore} from '../src/domain.mjs';
import {transition} from '../src/engine.mjs';
import {pmsBookings,freeRooms,pmsMetrics,pmsRooms} from '../src/pms.mjs';
function setup(id='cheposhpark.ru'){let s=transition(initialStore(),'hotel',{hotel:{id,name:id,url:'https://'+id,sources:[],facts:[{key:'room_family',label:'Барнхаус',value:'Семейный дом'}]}});s=transition(s,'claim');s=transition(s,'connect',{provider:'TravelLine'});return transition(s,'policy',{policy:{...s.policies[0],mode:'auto',value:3000}})}
function quote(s){s=transition(s,'request');return transition(s,'quote',{id:s.requests[0].id})}
function book(s){s=quote(s);return transition(s,'accept',{id:s.requests[0].id})}
test('AI reservation occupies same inventory shown in grid and metrics; last room cannot sell twice',()=>{
 let s=setup();assert.equal(freeRooms(s).length,2);const before=pmsMetrics(s,'2026-10-12');
 s=book(s);assert.equal(freeRooms(s).length,1);const b=pmsBookings(s).find(b=>b.channel==='8ty AI Agent');assert.equal(b.id,s.requests[0].reservation.id);assert.ok(b.roomId);assert.equal(pmsMetrics(s,'2026-10-12').sold,before.sold+1);
 s=quote(s);const staleId=s.requests[0].id;s=book(s);assert.equal(freeRooms(s).length,0);assert.throws(()=>transition(s,'accept',{id:staleId}),/больше нет/);assert.throws(()=>quote(s),/нет свободных/);
});
test('cancellation releases stock, adjusts agent sales once and cannot replay',()=>{
 let s=book(setup());const id=s.requests[0].reservation.id;s=transition(s,'pms_booking',{bookingId:id,operation:'cancel'});
 assert.equal(freeRooms(s).length,2);assert.equal(s.requests[0].status,'cancelled');assert.equal(s.outcomes.filter(o=>o.type==='revenue').reduce((sum,o)=>sum+o.value,0),0);assert.throws(()=>transition(s,'pms_booking',{bookingId:id,operation:'cancel'}),/недоступна/);
});
test('payment and check-in/out stay coherent, audit and housekeeping follow checkout',()=>{
 let s=book(setup());const id=s.requests[0].reservation.id;s=transition(s,'pms_booking',{bookingId:id,operation:'checkin'});
 assert.throws(()=>transition(s,'pms_booking',{bookingId:id,operation:'checkout'}),/оплаты/);s=transition(s,'pms_booking',{bookingId:id,operation:'payment'});assert.throws(()=>transition(s,'pms_booking',{bookingId:id,operation:'payment'}),/закрыта/);
 s=transition(s,'pms_booking',{bookingId:id,operation:'checkout'});const b=pmsBookings(s).find(b=>b.id===id);assert.equal(b.status,'checked_out');assert.equal(b.paid,b.total);assert.equal(pmsRooms(s).find(r=>r.id===b.roomId).housekeeping,'dirty');assert.equal(s.actions[0].actionType,'PMS_CHECKOUT');
});
test('maintenance closes sales and account mutations are hotel-local',()=>{
 let a=setup(),b=setup('luchresort.ru');const room=freeRooms(a)[0];a=transition(a,'pms_room',{roomId:room.id,housekeeping:'maintenance'});assert.equal(freeRooms(a).length,1);assert.equal(freeRooms(b).length,2);assert.throws(()=>transition(a,'pms_room',{roomId:pmsRooms(a)[0].id,housekeeping:'maintenance'}),/активных/);a=transition(a,'disconnect');assert.throws(()=>transition(a,'pms_room',{roomId:room.id,housekeeping:'clean'}),/доступ/);
});
test('saved reservations from the previous version receive consistent room allocation',()=>{const s=book(setup());delete s.requests[0].reservation.roomId;const b=pmsBookings(s).find(b=>b.channel==='8ty AI Agent');assert.ok(b.roomId);assert.equal(freeRooms(s).length,1);assert.equal(pmsMetrics(s,'2026-10-12').sold+freeRooms(s,'2026-10-12','2026-10-13','').length,pmsRooms(s).length)});
