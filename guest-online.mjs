import {randomBytes} from 'node:crypto';
import {validAvatar} from './public/task21-player-avatars.js';
import {bounds} from './public/layout.js';
const TTL=15000, MAX=32;
const PUBLIC_WORLD='public', SEATS=4;
const validVehicle=name=>typeof name==='string'&&/^(?:Waymo (?:[1-9]|[1-3][0-9]|4[0-8])|City Bus [12]|Articulated Bus [1-6])$/.test(name);
const token=()=>randomBytes(24).toString('hex');
export function createGuestRelay({now=Date.now}={}){
 const sessions=new Map();
 const prune=()=>{for(const [key,p] of sessions)if(now()-p.last>TTL)sessions.delete(key);};
 const publicState=p=>({id:p.id,name:p.name,...p.state,ride:p.ride??null});
 function snapshot(p){return {self:p.id,name:p.name,room:PUBLIC_WORLD,capacity:MAX,ride:p.ride??null,players:[...sessions.values()].filter(q=>q!==p&&q.state).map(publicState)};}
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
   if(path==='/api/guest/join'||path==='/api/guest/create'){
    if(sessions.size>=MAX)return send(503,{error:'Guest world is full'});
    // Legacy create/invite paths join the same world instead of splitting the roster.
    const key=token(),id=token().slice(0,12),room=PUBLIC_WORLD;
    const members=Array.from(sessions.values());
    let number=1;while(members.some(q=>q.name==='Guest '+number))number++;
    const p={id,name:'Guest '+number,room,last:now()};
    if(!update(p,body.state))return send(400,{error:'Invalid avatar or position'});
    sessions.set(key,p);return send(200,{token:key,...snapshot(p)});
   }
   const key=req.headers.authorization?.replace(/^Bearer /,'');const p=sessions.get(key);
   if(!p)return send(401,{error:'Guest session expired'});
   if(path==='/api/guest/leave'){sessions.delete(key);return send(200,{ok:true});}
   if(path==='/api/guest/seat'){
    const vehicle=body.vehicle,requested=body.seat;
    if(!validVehicle(vehicle)||requested!==undefined&&(!Number.isInteger(requested)||requested<1||requested>SEATS))return send(400,{error:'Invalid vehicle or seat'});
    const occupied=new Set([...sessions.values()].filter(q=>q!==p&&q.ride?.vehicle===vehicle).map(q=>q.ride.seat));
    const seat=requested??(p.ride?.vehicle===vehicle?p.ride.seat:[1,2,3,4].find(n=>!occupied.has(n)));
    if(seat===undefined||occupied.has(seat))return send(409,{error:'Seat occupied or vehicle full',...snapshot(p)});
    // No awaits between checking and committing the reservation.
    p.ride={vehicle,seat};p.last=now();return send(200,snapshot(p));
   }
   if(path==='/api/guest/unseat'){p.ride=null;p.last=now();return send(200,snapshot(p));}
   if(path==='/api/guest/name'){const name=String(body.name??'').trim();if(!name||name.length>32||/[\p{Cc}\p{Cf}]/u.test(name))return send(400,{error:'Enter a name of 1–32 characters'});p.name=name;p.last=now();return send(200,snapshot(p));}
   if(path!=='/api/guest/sync')return send(404,{error:'Unknown endpoint'});
   if(!update(p,body.state))return send(400,{error:'Invalid avatar or position'});
   return send(200,snapshot(p));
  }catch{return send(400,{error:'Invalid request'});}
 };
}
