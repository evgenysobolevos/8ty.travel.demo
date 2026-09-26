import fs from 'node:fs';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {load} from 'cheerio';
import {initialStore} from '../src/domain.mjs';
import {transition} from '../src/engine.mjs';
import {pmsBookings,freeRooms} from '../src/pms.mjs';
const html=fs.readFileSync('outputs/8ty-hotel-account-offline.html','utf8');
const $=load(html),code=$('script').text();
assert.equal($('script').length,1);assert.equal($('script[src]').length,0);assert.equal($('link[rel=stylesheet]').length,0);
assert.ok($('meta[http-equiv="Content-Security-Policy"]').attr('content').includes("connect-src 'none'"));
new vm.Script(code); // Check the exact final embedded JavaScript, including HTML escaping.
const css=$('style').text();for(const match of css.matchAll(/url\(["']?([^)'"\s]+)/g))assert.ok(match[1].startsWith('data:'),'External CSS dependency');
const hotels=Object.fromEntries(['cheposhpark','luchresort'].map(n=>{const h=JSON.parse(fs.readFileSync('offline/data/'+n+'.json','utf8'));return [h.id,h]}));
const assets=Object.fromEntries(Object.values(hotels).flatMap(h=>Object.values(h.images)).map(url=>[url,'data:image/jpeg;base64,offline-test']));
const context={__OFFLINE_HOTELS__:structuredClone(hotels),__OFFLINE_ASSETS__:assets,window:{get localStorage(){throw Error('Storage blocked')}},URL,TextEncoder,ReadableStream,structuredClone,crypto:globalThis.crypto,setTimeout:fn=>setTimeout(fn,0)};
vm.createContext(context);vm.runInContext(fs.readFileSync('offline/runtime.mjs','utf8').replaceAll('export ','')+'\nglobalThis.api={offlineCrawl,offlineStorage,offlineId};',context);
context.api.offlineStorage.setItem('test','saved');assert.equal(context.api.offlineStorage.getItem('test'),'saved');assert.ok(context.api.offlineId());
for(const url of ['https://cheposhpark.ru/','https://www.luchresort.ru/']){
 const response=await context.api.offlineCrawl(url);const reader=response.body.getReader();let content='';for(;;){const item=await reader.read();if(item.done)break;content+=new TextDecoder().decode(item.value)}
 const events=content.trim().split('\n').map(line=>JSON.parse(line));assert.equal(events.length,9);const h=events[8].hotel;assert.ok(h.images.hero.startsWith('data:'));assert.ok(h.facts.length>20);
 let s=transition(initialStore(),'hotel',{hotel:h});s=transition(s,'claim');s=transition(s,'connect',{provider:'TravelLine'});for(const id of ['early','discount'])s=transition(s,'policy',{policy:{...s.policies.find(p=>p.id===id),mode:'auto',value:id==='early'?3000:5}});
 const free=freeRooms(s).length;s=transition(s,'request');const id=s.requests[0].id;for(const event of ['quote','negotiate','accept'])s=transition(s,event,{id});
 assert.equal(s.requests[0].quote.total,80000);assert.equal(freeRooms(s).length,free-1);assert.ok(pmsBookings(s).some(b=>b.id===s.requests[0].reservation.id));console.log(h.name+': offline snapshot → quote → 80,000 RUB reservation → PMS OK');
}
await assert.rejects(context.api.offlineCrawl('https://unknown-hotel.example/'),/офлайн-файл/);
console.log('Standalone HTML parsed; all fonts/images embedded; outbound connections blocked; storage fallback and both hotel flows passed.');
