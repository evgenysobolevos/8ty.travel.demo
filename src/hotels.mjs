export const hotelExamples = [
  {id:'luchresort.ru',name:'Лучезарный Резорт',url:'https://luchresort.ru/',place:'ЛОО · ЧЁРНОЕ МОРЕ',tagline:'Море ближе, чем кажется.',requestTitle:'Три дня у моря.',images:{hero:'/assets/hero.jpg',overview:'/assets/exterior.jpg',room:'/assets/room.jpg',restaurant:'/assets/restaurant.jpg'}},
  {id:'cheposhpark.ru',name:'Чепош Парк',url:'https://cheposhpark.ru/',place:'АЛТАЙ · БЕРЕГ КАТУНИ',tagline:'Ближе к природе. Ближе друг к другу.',requestTitle:'Три дня на Алтае.',images:{hero:'/assets/cheposh-hero.jpg',overview:'/assets/cheposh-hero.jpg',room:'/assets/cheposh-room.jpg',restaurant:'/assets/cheposh-restaurant.jpg'}}
];
export function hotelKey(url){return new URL(url).hostname.toLowerCase().replace(/^www\./,'')}
export function presentation(hotel){return hotelExamples.find(x=>x.id===hotel?.id)||{name:hotel?.name,place:'ВАШ ОТЕЛЬ',tagline:'Ваш отель под рукой.',requestTitle:'Три дня отдыха.',images:hotel?.images||{}}}

// Each account is stored independently. A new crawl refreshes public facts, not owner decisions.
export function mergeCrawl(account,hotel){
  if(!account?.hotel||account.hotel.id!==hotel.id)return null;
  const verified=new Map(account.hotel.facts.filter(f=>f.status==='verified').map(f=>[f.id,f]));
  return {...account,hotel:{...hotel,facts:hotel.facts.map(f=>verified.get(f.id)||f)}};
}
export function readAccounts(storage){
  try { const all=JSON.parse(storage.getItem('8ty-accounts-v2')||'{}'); return all&&typeof all==='object'&&!Array.isArray(all)?all:{}; } catch {return {}};
}
export function loadAccount(storage,id){const accounts=readAccounts(storage);return accounts[id]||null}
export function saveAccount(storage,account){if(!account?.hotel)return;const accounts=readAccounts(storage);accounts[account.hotel.id]=account;storage.setItem('8ty-accounts-v2',JSON.stringify(accounts));storage.setItem('8ty-hotel-v1',JSON.stringify(account))}
