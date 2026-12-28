import {trafficPose} from './traffic.js';
import {STEP_X,STEP_Z,COLS,ROWS} from './layout.js';
import {nsRules,ewRules,commercial,alleyAtPosition} from './road-rules.js';

// Game-only collision footprint based on the existing 4.54m x 2.2m Waymo mesh.
const L=2.32,W=1.15,P=.42;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dot=(a,b)=>a.x*b.x+a.z*b.z;
function axes(p){const s=Math.sin(p.yaw),c=Math.cos(p.yaw);return [{x:s,z:c},{x:c,z:-s}];}
export function carsOverlap(a,b,margin=.12){
 if(!close(a,b,2*(L+W)+margin*2))return false;
 const aa=axes(a),bb=axes(b),d={x:b.x-a.x,z:b.z-a.z};
 return [...aa,...bb].every(v=>Math.abs(dot(d,v))< (L+margin)*(Math.abs(dot(aa[0],v))+Math.abs(dot(bb[0],v)))+(W+margin)*(Math.abs(dot(aa[1],v))+Math.abs(dot(bb[1],v))));
}
export function carHitsPerson(car,p,margin=0){
 if(!close(car,p,L+W+P+margin))return false;
 const [a,b]=axes(car),d={x:p.x-car.x,z:p.z-car.z};
 const x=Math.max(0,Math.abs(dot(d,a))-L-margin),z=Math.max(0,Math.abs(dot(d,b))-W-margin);
 return x*x+z*z<P*P;
}
export function inRoad(p,pad=.55){
 const c=clamp(Math.round(p.x/STEP_X),0,COLS),r=clamp(Math.round(-p.z/STEP_Z),0,ROWS);
 return Math.abs(p.x-c*STEP_X)<=nsRules[c].half+pad||Math.abs(p.z+r*STEP_Z)<=ewRules[r].half+pad||
  (p.x>=commercial.westCol*STEP_X&&p.x<=commercial.eastCol*STEP_X&&Math.abs(p.z+commercial.row*STEP_Z)<=commercial.half+pad)||!!alleyAtPosition(p.x,p.z,pad);
}
function junction(p){
 const c=clamp(Math.round(p.x/STEP_X),0,COLS),r=clamp(Math.round(-p.z/STEP_Z),0,ROWS);
 return Math.abs(p.x-c*STEP_X)<nsRules[c].half+7&&Math.abs(p.z+r*STEP_Z)<ewRules[r].half+7?c+':'+r:null;
}
function pose(c,d=0){return trafficPose(c.route,c.distance+d);}
const close=(a,b,r)=>Math.abs(a.x-b.x)<r&&Math.abs(a.z-b.z)<r;
function crossingThreat(cars,p){
 return cars.some(c=>{
  if(!close(c.pose,p,32))return false;
  // Predict the approaching car along its actual curved route, not a straight extrapolation.
  for(let d=0;d<=c.speed*3+3;d+=1.25)if(carHitsPerson(pose(c,d),p,1.35))return true;
  return false;
 });
}
// The road being crossed is selected from the travel axis, not the curb height.
function crossingKey(p,next){
 const dx=next.x-p.x,dz=next.z-p.z;
 const c=clamp(Math.round(p.x/STEP_X),0,COLS),r=clamp(Math.round(-p.z/STEP_Z),0,ROWS);
 if(Math.abs(dx)>Math.abs(dz)){
  if(Math.abs(p.z+r*STEP_Z)>ewRules[r].half+6)return null;
  if(Math.abs(next.x-c*STEP_X)>nsRules[c].half+.55)return null;
 }else{
  if(Math.abs(p.x-c*STEP_X)>nsRules[c].half+6)return null;
  if(Math.abs(next.z+r*STEP_Z)>ewRules[r].half+.55)return null;
 }
 return c+':'+r;
}
export const NPC_GAPS_FT=Object.freeze([2,2.1,2.2,2.4,2.5,2.6,2.8,3]);
export function createCrossingController(cars,random=Math.random){
 let people=[],first=true,prior=new Map(),seen=new Map();
 const gaps=new WeakMap();
 function gap(agent){
  if(!gaps.has(agent))gaps.set(agent,NPC_GAPS_FT[Math.min(7,Math.floor(random()*8))]*.3048);
  return gaps.get(agent);
 }
 // Soft same-direction following: do not gridlock opposing walkers or hold someone in a road.
 function follows(agent,current,next,ux,uz){
  const space=gap(agent);
  const blocks=(other,p)=>{
   if(other===agent||p.ux*ux+p.uz*uz<.8||!close(current,p,space+1))return false;
   const dx=p.x-current.x,dz=p.z-current.z,ahead=dx*ux+dz*uz;
   return ahead>.001&&Math.abs(dx*uz-dz*ux)<.5&&ahead-Math.hypot(next.x-current.x,next.z-current.z)<space;
  };
  for(const [other,p] of seen)if(blocks(other,p))return true;
  for(const [other,p] of prior)if(!seen.has(other)&&blocks(other,p))return true;
  return false;
 }
 // Cache swept vehicle bounds for each straight segment and each turn facet.
 // Include the pedestrian radius and the same clearance used by advance().
 const corridors=[...new Set(cars.map(c=>c.route))].flatMap(route=>route.segments.map(({a,dx,dz,l})=>{
  const x=Math.abs(dx)/l,z=Math.abs(dz)/l;
  const padX=L*x+W*z+P+.26*(x+z),padZ=L*z+W*x+P+.26*(x+z);
  return [a[0]+Math.min(0,dx)-padX,a[0]+Math.max(0,dx)+padX,
          a[1]+Math.min(0,dz)-padZ,a[1]+Math.max(0,dz)+padZ];
 }));
 function independent(key,p,acrossX){
  const [col,row]=key.split(':').map(Number);
  const x=acrossX?col*STEP_X:p.x,z=acrossX?p.z:-row*STEP_Z;
  const w=acrossX?nsRules[col].half+.55:0,h=acrossX?0:ewRules[row].half+.55;
  return !corridors.some(([left,right,top,bottom])=>left<=x+w&&right>=x-w&&top<=z+h&&bottom>=z-h);
 }
 const waiting=new WeakMap(),crossings=new Map(),active=new WeakMap();
 let frame=0;
 function gate(key){
  if(!crossings.has(key))crossings.set(key,{queue:new Map(),ped:null,car:null,preferCar:false});
  return crossings.get(key);
 }
 function approaching(key){
  let best=null,dist=Infinity;
  for(const c of cars){
   if(!close(c.pose,{x:Number(key.split(':')[0])*STEP_X,z:-Number(key.split(':')[1])*STEP_Z},48))continue;
   for(let d=0;d<=30&&d<dist;d+=1){
    if(junction(pose(c,d))===key){best=c;dist=d;break;}
   }
  }
  return best;
 }
 function occupied(key){return cars.some(c=>junction(c.pose)===key);}
 function schedule(key,g){
  if(g.ped||g.car)return;
  if(g.preferCar){
   g.car=approaching(key);g.preferCar=false;
   if(g.car){g.carEntered=junction(g.car.pose)===key;return;}
  }
  if(g.queue.size&&!occupied(key)){
   g.ped=g.queue.keys().next().value;g.queue.delete(g.ped);active.set(g.ped,key);g.lastPedFrame=frame;
  }
 }

 function begin(){
  people=[];prior=seen;seen=new Map();frame++;
  for(const c of cars)c.pose=pose(c);
  for(const [key,g] of crossings){
   for(const [a,last] of g.queue)if(last<frame-2)g.queue.delete(a);
   if(g.ped){
    if(g.lastPedFrame<frame-2){active.delete(g.ped);g.ped=null;g.preferCar=true;}
   }
   if(g.car){
    const inside=junction(g.car.pose)===key;
    if(inside)g.carEntered=true;
    if(g.carEntered&&!inside){g.car=null;g.carEntered=false;}
   }
   schedule(key,g);
  }
 }
 function allow(agent,current,next){
  const dx=next.x-current.x,dz=next.z-current.z,dist=Math.hypot(dx,dz);
  const moving=dist>1e-6,ux=moving?dx/dist:0,uz=moving?dz/dist:0;
  let stop=false;
  if(moving){
   const onRoad=inRoad(current),enter=!onRoad&&inRoad(next);
   const key=active.get(agent)??(enter?crossingKey(current,next):null);
   if(!onRoad&&!active.has(agent)&&follows(agent,current,next,ux,uz))stop=true;
   // A clear sidewalk crossing never requests or holds the intersection.
   const free=enter&&key!=null&&!active.has(agent)&&independent(key,next,Math.abs(dx)>Math.abs(dz));
   let managed=free;
   if(!free&&!stop&&key!==null&&key!==undefined){
    const g=gate(key);managed=true;
    if(g.ped===agent){g.lastPedFrame=frame;}
    else{
     g.queue.set(agent,frame);
     // Let cars already on the crosswalk clear, then grant the oldest pedestrian.
     schedule(key,g);
     if(g.ped===agent)g.lastPedFrame=frame;
     else stop=true;
    }
   }
   // When already crossing, yield only to actual occupied space; cars yield to the walker.
   stop=stop||cars.some(c=>carHitsPerson(c.pose,next,0));
   if(enter&&!managed){
    const dx=next.x-current.x,dz=next.z-current.z,mag=Math.hypot(dx,dz);
    // Check the crosswalk ahead, including both travel lanes.
    for(let d=0;!stop&&d<=20;d+=2){
     const ahead={x:next.x+dx/mag*d,z:next.z+dz/mag*d};
     if(!inRoad(ahead))break;
     stop=crossingThreat(cars,ahead);
    }
   }
   // Brief clear interval prevents start/stop flicker near a curb.
   const t=waiting.get(agent)||0;
   if(stop)waiting.set(agent,.35);
   else if(enter&&!managed&&t>0){waiting.set(agent,Math.max(0,t-.05));stop=true;}
   else waiting.delete(agent);
  }
  const held=active.get(agent);
  if(held!==undefined){
   const g=gate(held);g.lastPedFrame=frame;
   if(!stop&&!inRoad(next)){
    active.delete(agent);g.ped=null;g.preferCar=true;schedule(held,g);
   }
  }
  agent.crossingState=stop?'waiting':inRoad(next)?'crossing':'walking';
  const actual=stop?current:next;
  people.push(actual);seen.set(agent,{x:actual.x,z:actual.z,ux,uz});
  return !stop;
 }
 function clock(agent,dt,sample){
  const t=agent.motionTime??0,now=sample(t),next=sample(t+dt);
  if(allow(agent,now,next))agent.motionTime=t+dt;
  return sample(agent.motionTime??0);
 }
 function mutable(agent,dt,advance){
  const next={...agent};advance(next,dt);
  if(allow(agent,agent,next)){const state=agent.crossingState;Object.assign(agent,next);agent.crossingState=state;}
  return agent;
 }
 function advance(dt){
  dt=clamp(Number.isFinite(dt)?dt:0,0,.05);
  if(first){
   // The two routes share road segments; adjust only conflicting initial spawn offsets.
   const placed=[];
   for(const c of cars){
    let count=0;
    while(placed.some(q=>carsOverlap(c.pose,q.pose,.35)||(junction(c.pose)!==null&&junction(c.pose)===junction(q.pose)))||people.some(p=>carHitsPerson(c.pose,p,.2))){
     if(++count>Math.ceil(c.route.length))throw Error('No clear Waymo spawn');
     c.distance=(c.distance+1)%c.route.length;c.pose=pose(c);
    }
    placed.push(c);c.actualSpeed=c.speed;
   }
   first=false;
  }
  const locks=new Map();
  for(const c of cars){const j=junction(c.pose);if(j!==null)locks.set(j,c);}
  const ordered=[...cars].sort((a,b)=>Number(junction(b.pose)!==null)-Number(junction(a.pose)!==null));
  for(const c of ordered){
   const speed=Math.min(c.speed,(c.actualSpeed??c.speed)+2.4*dt),step=speed*dt;
   const old=c.pose;
   let moved=step;
   // Check both the next pose and short lead distance for following clearance.
   const blocked=d=>{
    const p=pose(c,d),j=junction(p);
    const g=j===null?null:crossings.get(j);
    const entering=j!==null&&junction(c.pose)!==j;
    const hold=entering&&g&&(g.ped||(g.car&&g.car!==c)||(!g.car&&g.queue.size));
    return hold||(j!==null&&locks.has(j)&&locks.get(j)!==c)||
     cars.some(o=>o!==c&&carsOverlap(p,o.pose,.12))||
     people.some(person=>carHitsPerson(p,person,.26));
   };
   if(blocked(step))moved=0;
   else if(blocked(step+Math.max(.1,speed*.3)))moved=Math.min(step,dt*1.6);
   c.distance=(c.distance+moved)%c.route.length;c.pose=pose(c);c.actualSpeed=dt?moved/dt:0;c.moved=moved;
   const oldJ=junction(old),newJ=junction(c.pose);
   if(oldJ!==null&&oldJ!==newJ&&locks.get(oldJ)===c)locks.delete(oldJ);
   if(newJ!==null)locks.set(newJ,c);
  }
  return cars.map(c=>({...c.pose,moved:c.moved}));
 }
 return {begin,allow,clock,mutable,advance,people:()=>people};
}
