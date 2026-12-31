import {createGuestRelay} from './guest-online.mjs';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {resolve,extname,sep} from 'node:path';
const root=resolve('dist'), mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
const guestRelay=createGuestRelay();
createServer(async(req,res)=>{try{if(await guestRelay(req,res))return;const url=new URL(req.url,'http://localhost');const path=resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!path.startsWith(root+sep))throw Error();res.setHeader('Content-Type',mime[extname(path)]||'application/octet-stream');res.end(await readFile(path));}catch{res.writeHead(404);res.end('Not found');}}).listen(process.env.PORT||4173,()=>console.log('Chinatown: http://localhost:'+ (process.env.PORT||4173)));
