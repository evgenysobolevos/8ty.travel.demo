// Portable-only adapter. No requests to either hotel or the hosted application.
const hotels=__OFFLINE_HOTELS__;
for(const hotel of Object.values(hotels))for(const key of Object.keys(hotel.images))hotel.images[key]=__OFFLINE_ASSETS__[hotel.images[key]]||'';
const prefix='8ty-offline-v1:';
const memory=new Map();
export const offlineStorage={
 getItem(key){if(memory.has(key))return memory.get(key);try{return window.localStorage.getItem(prefix+key)}catch{return null}},
 setItem(key,value){memory.set(key,value);try{window.localStorage.setItem(prefix+key,value)}catch{}},
};
export function offlineId(){if(globalThis.crypto?.randomUUID)return crypto.randomUUID();const bytes=new Uint8Array(16);if(globalThis.crypto?.getRandomValues)crypto.getRandomValues(bytes);else for(let i=0;i<16;i++)bytes[i]=Math.floor(Math.random()*256);return [...bytes].map(n=>n.toString(16).padStart(2,'0')).join('')}
export async function offlineCrawl(url){
 let parsed;try{parsed=new URL(url)}catch{throw Error('Введите полный адрес сайта, например https://cheposhpark.ru/')}
 const key=parsed.hostname.toLowerCase().replace(/^www\./,'');
 if(!['https:','http:'].includes(parsed.protocol)||parsed.username||parsed.password||!hotels[key])throw Error('В офлайн-файл включены только cheposhpark.ru и luchresort.ru. Для нового сайта нужен интернет и онлайн-версия.');
 const hotel=structuredClone(hotels[key]),encoder=new TextEncoder();
 const body=new ReadableStream({async start(controller){
  for(let stage=0;stage<8;stage++){
   controller.enqueue(encoder.encode(JSON.stringify({stage,count:Math.round(hotel.sources.filter(s=>s.status==='read').length*(stage+1)/8),url:hotel.url,done:true})+'\n'));
   await new Promise(resolve=>setTimeout(resolve,150));
  }
  controller.enqueue(encoder.encode(JSON.stringify({hotel})+'\n'));controller.close();
 }});
 return {ok:true,body};
}
export function resetDemo(){if(!confirm('Начать показ заново? Демо-брони и настройки обоих отелей в этом офлайн-файле будут сброшены.'))return;memory.clear();try{for(let i=localStorage.length-1;i>=0;i--){const key=localStorage.key(i);if(key?.startsWith(prefix))localStorage.removeItem(key)}}catch{}location.hash='';location.reload()}
