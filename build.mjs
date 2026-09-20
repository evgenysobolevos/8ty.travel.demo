import {build} from 'esbuild-wasm';
import fs from 'node:fs';
export async function buildClient(){await build({entryPoints:['src/main.tsx'],bundle:true,outfile:'dist/client/app.js',format:'esm',external:['/assets/*'],minify:true,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'},logLevel:'error'});fs.cpSync('public','dist/client',{recursive:true});fs.writeFileSync('dist/client/index.html',fs.readFileSync('index.html','utf8').replace('<script type="module" src="/src/main.tsx"></script>','<link rel="stylesheet" href="/app.css"><script type="module" src="/app.js"></script>'));}
if(process.argv[1]?.endsWith('build.mjs')){await buildClient();await build({entryPoints:['worker.mjs'],bundle:true,outfile:'dist/server/index.js',format:'esm',platform:'browser',minify:true,logLevel:'error'});console.log('Client and Worker built');}

