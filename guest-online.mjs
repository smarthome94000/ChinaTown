import {randomBytes} from 'node:crypto';
import {validAvatar} from './public/task21-player-avatars.js';
import {bounds} from './public/layout.js';
const TTL=15000, MAX=32;
const token=()=>randomBytes(24).toString('hex');
export function createGuestRelay({now=Date.now}={}){
 const sessions=new Map();
 const prune=()=>{for(const [key,p] of sessions)if(now()-p.last>TTL)sessions.delete(key);};
 const publicState=p=>({id:p.id,name:p.name,...p.state});
 function snapshot(p){return {self:p.id,name:p.name,players:[...sessions.values()].filter(q=>q!==p&&q.state&&q.room===p.room).map(publicState)};}
 function update(p,s){
  if(!s||!validAvatar(s.avatar)||![s.x,s.y,s.z,s.yaw].every(Number.isFinite)||s.x<bounds.minX||s.x>bounds.maxX||s.z<bounds.minZ||s.z>bounds.maxZ||s.y<-.5||s.y>20||Math.abs(s.yaw)>Math.PI+0.01)return false;
  p.state={x:s.x,y:s.y,z:s.z,yaw:s.yaw,avatar:s.avatar,stance:['stand','sit','prone'].includes(s.stance)?s.stance:'stand',visible:s.visible===true};p.last=now();return true;
 }
 return async function relay(req,res){
  const path=new URL(req.url,'http://localhost').pathname;
  if(!path.startsWith('/api/guest/'))return false;
  res.setHeader('Cache-Control','no-store');res.setHeader('Content-Type','application/json');
  const origin=req.headers.origin;
  if(origin&&origin==='https://chinatown-c01.onrender.com'){res.setHeader('Access-Control-Allow-Origin',origin);res.setHeader('Vary','Origin');res.setHeader('Access-Control-Allow-Headers','content-type, authorization');res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');}
  const send=(status,data)=>{res.writeHead(status);res.end(JSON.stringify(data));return true;};
  if(req.method==='OPTIONS'){res.writeHead(204);res.end();return true;}
  if(req.method!=='POST')return send(405,{error:'POST required'});
  try{
   let raw='';for await(const chunk of req){raw+=chunk;if(raw.length>4096)return send(413,{error:'Request too large'});}
   const body=raw?JSON.parse(raw):{};prune();
   if(path==='/api/guest/join'){
    if(sessions.size>=MAX)return send(503,{error:'Guest world is full'});
    const key=token(),id=token().slice(0,12),room=String(body.room??'public').trim().toLowerCase();
    if(!/^[a-z0-9-]{1,24}$/.test(room))return send(400,{error:'Invalid room'});
    const p={id,name:'Guest '+id.slice(0,5).toUpperCase(),room,last:now()};
    if(!update(p,body.state))return send(400,{error:'Invalid avatar or position'});
    sessions.set(key,p);return send(200,{token:key,...snapshot(p)});
   }
   const key=req.headers.authorization?.replace(/^Bearer /,'');const p=sessions.get(key);
   if(!p)return send(401,{error:'Guest session expired'});
   if(path==='/api/guest/leave'){sessions.delete(key);return send(200,{ok:true});}
   if(path!=='/api/guest/sync')return send(404,{error:'Unknown endpoint'});
   if(!update(p,body.state))return send(400,{error:'Invalid avatar or position'});
   return send(200,snapshot(p));
  }catch{return send(400,{error:'Invalid request'});}
 };
}
