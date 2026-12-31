import {onlineRelay} from './online-relay.js';
import {createAvatarView} from './task21-player-avatars.js';
export function createGuestOnline(T,scene,sourceGroup,blockFactory,getState,onStatus){
 let key=null,run=0,interval=null,busy=false,peers=new Map(),label='Offline',self=null,roomId='',capacity=0;
 const configured=document.querySelector('meta[name="guest-relay"]')?.content;
 const base=onlineRelay(location.origin,configured);
 async function call(path,body,auth=key){
  const r=await fetch(base+'/api/guest/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(['join','create'].includes(path)?90000:8000)});
  if(!r.ok){const data=await r.json().catch(()=>({}));throw Error(data.error||'Guest server unavailable ('+r.status+')');}
  return r.json();
 }
 function status(value){label=value;onStatus(value);}
 function clear(){for(const p of peers.values())p.view.remove();peers.clear();self=null;roomId='';capacity=0;}
 function receive(data){
  roomId=data.room||roomId;capacity=data.capacity||capacity;
  self={id:data.self,name:data.name,avatar:getState().avatar};
  const seen=new Set();
  for(const state of data.players||[]){
   seen.add(state.id);let peer=peers.get(state.id);
   if(!peer){peer={view:createAvatarView(T,scene,sourceGroup,blockFactory),target:state,x:state.x,y:state.y,z:state.z,yaw:state.yaw};peers.set(state.id,peer);}
   peer.target=state;peer.view.select(state.avatar);
  }
  for(const [id,p] of peers)if(!seen.has(id)){p.view.remove();peers.delete(id);}
  status(data.name+' · '+(peers.size+1)+' online');
 }
 async function sync(){
  if(!key||busy)return;
  const generation=run;busy=true;
  try{const data=await call('sync',{state:getState()});if(generation===run)receive(data);}
  catch{if(generation===run){clearInterval(interval);interval=null;key=null;clear();status('Connection lost · Join again');}}
  finally{busy=false;}
 }
 async function join(room='public',limit=null){
  if(key||busy)return;
  const generation=++run;busy=true;status('Connecting as guest… The server may take a minute to wake up.');
  try{const data=await call(limit===null?'join':'create',{room,capacity:limit,state:getState()},null);if(generation!==run){if(data.token)call('leave',{},data.token).catch(()=>{});return;}key=data.token;roomId=data.room||room;capacity=data.capacity||32;receive(data);interval=setInterval(sync,250);}
  catch(e){if(generation===run)status((e.message||'Online server unavailable')+' · Offline play still works');}
  finally{busy=false;}
 }
 async function rename(name){if(!key)return false;const generation=run;try{const data=await call('name',{name});if(generation!==run)return false;receive(data);return true;}catch(e){if(generation===run)status(e.message);return false;}}
 function leave(){++run;clearInterval(interval);interval=null;const old=key;key=null;clear();status('Offline');if(old)call('leave',{},old).catch(()=>{});}
 function tick(camera,dt){
  const t=1-Math.exp(-12*dt);
  for(const p of peers.values()){
   const s=p.target;p.x+=(s.x-p.x)*t;p.y+=(s.y-p.y)*t;p.z+=(s.z-p.z)*t;p.yaw+=Math.atan2(Math.sin(s.yaw-p.yaw),Math.cos(s.yaw-p.yaw))*t;
   p.view.tick({x:p.x,y:p.y,z:p.z,yaw:p.yaw,stance:s.stance,visible:s.visible,camera,dt});
  }
 }
 return {join,leave,rename,tick,get name(){return self?.name||''},get room(){return roomId},get capacity(){return capacity},get players(){return [...(self?[{...self,you:true}]:[]),...Array.from(peers.values(),p=>({...p.target,you:false}))]},get active(){return !!key;},get status(){return label;}};
}
