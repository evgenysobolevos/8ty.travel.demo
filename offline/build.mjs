import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {build} from 'esbuild-wasm';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const mime={'.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const assets={};
for(const name of fs.readdirSync(path.join(root,'public/assets'))){if(!mime[path.extname(name)])continue;assets['/assets/'+name]='data:'+mime[path.extname(name)]+';base64,'+fs.readFileSync(path.join(root,'public/assets',name)).toString('base64')}
const hotels={};
for(const name of ['cheposhpark','luchresort']){const h=JSON.parse(fs.readFileSync(path.join(root,'offline/data',name+'.json'),'utf8'));hotels[h.id]=h}
const runtime=path.join(root,'offline/runtime.mjs').replaceAll('\\','/');
const plugin={name:'portable-html',setup(b){
 b.onLoad({filter:/\.(tsx|mjs)$/},args=>{
  if(args.path.includes('node_modules'))return;
  if(args.path.endsWith('TeamHub.tsx'))return {contents:'export function Advisor(){return null} export function TeamHub(){return <div className="bsBox">Локальная смена · для совместной работы нужен сервер команды.</div>}',loader:'tsx'};
  let contents=fs.readFileSync(args.path,'utf8');
  if(args.path.endsWith('Space.tsx'))contents="import {offlineStorage} from '"+runtime+"';\n"+contents.replaceAll('localStorage','offlineStorage');
  if(args.path.endsWith('App.tsx')){
   const call="await fetch('/api/crawl',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url})})";
   if(!contents.includes(call))throw Error('The crawl boundary changed; review the offline adapter.');
   contents="import {offlineCrawl,offlineStorage,resetDemo} from '"+runtime+"';\n"+contents.replace(call,'await offlineCrawl(url)').replaceAll('localStorage','offlineStorage');
   contents=contents.replace("history.replaceState(null,'',v==='start'?location.pathname:'#'+encodeURIComponent(v));","try{history.replaceState(null,'',v==='start'?'#':'#'+encodeURIComponent(v))}catch{};");
   contents=contents.replace("const steps=['Изучаю сайт','Нахожу номера','Собираю услуги','Проверяю рестораны','Изучаю правила','Собираю возможности для гостей','Создаю цифровой двойник','Создаю Hotel Agent'];","const steps=['Открываю сохранённый профиль','Загружаю номера','Загружаю услуги','Загружаю рестораны','Восстанавливаю правила','Загружаю возможности для гостей','Подготавливаю цифровой двойник','Подготавливаю Hotel Agent'];");
   contents=contents.replace('return <>{view===',`return <><div className="offline-banner"><span><b>8ty · Офлайн-демо</b> · Снимки сайтов от 21.09.2026 · Интернет не требуется</span><button onClick={resetDemo}>Начать показ заново</button></div>{view===`);
   contents=contents.replace('Вставьте сайт отеля. 8ty сам соберёт ваш отель','Введите адрес одного из двух отелей. 8ty откроет сохранённый профиль').replace('Создать мой отель','Открыть мой отель').replace('Прочитано страниц:','Страниц в сохранённом профиле:').replace('Сайт изучен','Профиль сохранён').replace('с вашего сайта.','из сохранённого сайта.').replace('Локальный прототип','Офлайн-прототип');
  }
  if(contents.includes('crypto.randomUUID()')&&!args.path.endsWith('runtime.mjs'))contents="import {offlineId} from '"+runtime+"';\n"+contents.replaceAll('crypto.randomUUID()','offlineId()');
  // Deduplicate large images: every URL resolves to an embedded constant in the artifact.
  contents=contents.replace(/(['"])(\/assets\/[^'"\s]+)\1/g,(match,_quote,url,offset)=>{if(!assets[url])throw Error('Missing portable asset '+url);const expression='__OFFLINE_ASSETS__['+JSON.stringify(url)+']';return contents[offset-1]==='='?'{'+expression+'}':expression});
  if(args.path.endsWith('runtime.mjs'))contents=contents.replace('__OFFLINE_HOTELS__',JSON.stringify(hotels));
  return {contents,loader:args.path.endsWith('.tsx')?'tsx':'js'};
 });
 b.onLoad({filter:/\.css$/},args=>{let contents=fs.readFileSync(args.path,'utf8');contents=contents.replace(/url\(['"]?([^)'"\s]+)['"]?\)/g,(_match,url)=>{if(url.includes('onest.woff2'))url='/assets/onest.woff2';if(url.includes('nunito-sans-light-wide'))url='/assets/wide.woff2';if(!assets[url])throw Error('External or missing CSS asset '+url);return 'url("'+assets[url]+'")'});return {contents,loader:'css'}});
}};
const result=await build({absWorkingDir:root,entryPoints:['src/main.tsx'],bundle:true,write:false,outfile:'offline.js',format:'iife',minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},plugins:[plugin],logLevel:'error'});
let js=result.outputFiles.find(f=>f.path.endsWith('.js')).text;
let css=result.outputFiles.find(f=>f.path.endsWith('.css')).text;
const assetScript='const __OFFLINE_ASSETS__='+JSON.stringify(assets)+';';
css+='\n.offline-banner{position:relative;z-index:20;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 24px;background:#e9e8ff;color:#595590;font:12px Onest,Arial,sans-serif}.offline-banner button{background:#fff;color:#514abe;border:0;border-radius:20px;padding:7px 12px;font:inherit;white-space:nowrap}.sidebar{top:49px;height:calc(100vh - 49px)}@media(max-width:700px){.offline-banner{padding:9px 14px;align-items:flex-start;font-size:10px}.offline-banner span{max-width:65%}.offline-banner button{white-space:normal;max-width:110px}.sidebar{top:0;height:100vh}}';
const script=(assetScript+js).replace(/<\/script/gi,'<\\/script');
const html='<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><title>8ty — офлайн-демо двух отелей</title><link rel="icon" href="'+assets['/assets/logo.svg']+'"><style>'+css+'</style></head><body><div id="root"></div><noscript>Для интерактивной демонстрации включите JavaScript в браузере. Интернет не нужен.</noscript><script>'+script+'</script></body></html>';
if(/(?:src|href)=["']\/(?:assets|app)/.test(html)||/@import\b/.test(css)||/await fetch\(/.test(js))throw Error('Offline artifact contains an external runtime dependency');
fs.mkdirSync(path.join(root,'outputs'),{recursive:true});
const target=path.join(root,'outputs/8ty-hotel-account-offline.html');fs.writeFileSync(target,html);
console.log(JSON.stringify({file:target,bytes:fs.statSync(target).size,hotels:Object.keys(hotels),assets:Object.keys(assets).length,network:'blocked by CSP'}));
