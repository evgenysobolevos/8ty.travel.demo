// Usage: node offline/preview-private.mjs /path/to/DevKit /private/out.html [image-directory]
// Images are optional local PNGs: keenon.png, pudu.png, sber.png. Never bundle guest-level exports.
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
import {execFileSync} from 'node:child_process'
const root=fileURLToPath(new URL('../',import.meta.url))
const [input,target,media]=process.argv.slice(2)
if(!input||!target)throw Error('Provide a private DevKit folder and new external HTML filename')
const outside=f=>{
 const abs=path.resolve(f)
 const dest=fs.realpathSync(fs.existsSync(abs)?abs:path.dirname(abs))
 const rel=path.relative(root,dest)
 if(rel!=='..'&&!rel.startsWith('..'+path.sep))throw Error('Choose a path outside the repository')
}
outside(input);outside(target);if(media)outside(media)
if(fs.existsSync(target)||!target.endsWith('.html'))throw Error('Choose a new .html file')
const read=name=>JSON.parse(fs.readFileSync(path.join(input,'data',name+'.json'),'utf8'))
const shift=read('shift')
const snapshot={privateData:true,items:read('cms-ui'),shift,stats:{...read('cheposh'),today:{
 inhouse:shift.inhouse,arriving:shift.arrivals,leaving:shift.departures
}},reports:read('reports-ui'),catalog:read('catalog')}
const image=(f,type)=>'data:image/'+type+';base64,'+fs.readFileSync(f).toString('base64')
snapshot.spa=image(path.join(input,'photos/spa.jpg'),'jpeg')
if(process.argv.includes('--operations'))snapshot.dayPhotos=Object.fromEntries(['barnhouse','breakfast'].map(k=>[k,fs.existsSync(path.join(input,'photos',k+'.jpg'))?image(path.join(input,'photos',k+'.jpg'),'jpeg'):snapshot.spa]))
if(media)snapshot.devices=['keenon','pudu','sber'].map(f=>image(path.join(media,f+'.png'),'png'))
// Keep private assets out of the web client source and build output, even during concurrent builds.
const dir=fs.mkdtempSync(path.join(fs.realpathSync(path.dirname(path.resolve(target))),'.8ty-preview-'))
try{
 for(const folder of ['src','public','offline','integrations/demo'])fs.cpSync(path.join(root,folder),path.join(dir,folder),{recursive:true})
 fs.symlinkSync(path.join(root,'node_modules'),path.join(dir,'node_modules'),'junction')
 fs.writeFileSync(path.join(dir,'src/space/data.json'),JSON.stringify(snapshot))
 execFileSync(process.execPath,['offline/build.mjs'],{cwd:dir,stdio:'pipe'})
 const html=fs.readFileSync(path.join(dir,'outputs/8ty-hotel-account-offline.html'),'utf8')
  .replace('<head>','<head><meta name="8ty-private-preview" content="today">')
  .replace('</head>',process.argv.includes('--operations')?'<meta name="8ty-operations" content="1"></head>':process.argv.includes('--cowork')?'<meta name="8ty-cowork" content="1"></head>':'</head>')
  .replace('<title>8ty — офлайн-демо двух отелей</title>','<title>8ty Business Space · Чепош Парк</title>')
 fs.writeFileSync(target,html,{mode:0o600,flag:'wx'})
}finally{fs.rmSync(dir,{recursive:true,force:true})}
