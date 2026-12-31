import {createAvatarView} from './task21-player-avatars.js';
export function createGuestOnline(T,scene,sourceGroup,blockFactory,getState,onStatus){
 let key=null,run=0,interval=null,busy=false,peers=new Map(),label='Offline';
 const configured=document.querySelector('meta[name="guest-relay"]')?.content;
 const base=configured||location.origin;
 async function call(path,body,auth=key){
  const r=await fetch(base+'/api/guest/'+path,{method:'POST',headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+auth}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(8000)});
  if(!r.ok)throw Error('Guest server unavailable ('+r.status+')');
  return r.json();
 }
 function status(value){label=value;onStatus(value);}
 function clear(){for(const p of peers.values())p.view.remove();peers.clear();}
 function receive(data){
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
 async function join(room='public'){
  if(key||busy)return;
  const generation=++run;busy=true;status('Connecting as guest…');
  try{const data=await call('join',{room,state:getState()},null);if(generation!==run)return;key=data.token;receive(data);interval=setInterval(sync,250);}
  catch{if(generation===run)status('Online server unavailable · Offline play still works');}
  finally{busy=false;}
 }
 function leave(){++run;clearInterval(interval);interval=null;const old=key;key=null;clear();status('Offline');if(old)call('leave',{},old).catch(()=>{});}
 function tick(camera,dt){
  const t=1-Math.exp(-12*dt);
  for(const p of peers.values()){
   const s=p.target;p.x+=(s.x-p.x)*t;p.y+=(s.y-p.y)*t;p.z+=(s.z-p.z)*t;p.yaw+=Math.atan2(Math.sin(s.yaw-p.yaw),Math.cos(s.yaw-p.yaw))*t;
   p.view.tick({x:p.x,y:p.y,z:p.z,yaw:p.yaw,stance:s.stance,visible:s.visible,camera,dt});
  }
 }
 return {join,leave,tick,get active(){return !!key;},get status(){return label;}};
}
