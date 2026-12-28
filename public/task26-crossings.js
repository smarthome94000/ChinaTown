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
 return Math.abs(p.x-c*STEP_X)<nsRules[c].half+4&&Math.abs(p.z+r*STEP_Z)<ewRules[r].half+4?c+':'+r:null;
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
export function createCrossingController(cars){
 let people=[],first=true;
 const waiting=new WeakMap();
 function begin(){
  people=[];
  for(const c of cars)c.pose=pose(c);
 }
 function allow(agent,current,next){
  const moving=Math.hypot(current.x-next.x,current.z-next.z)>1e-6;
  let stop=false;
  if(moving){
   const onRoad=inRoad(current),enter=!onRoad&&inRoad(next);
   // When already crossing, yield only to actual occupied space; cars yield to the walker.
   stop=cars.some(c=>carHitsPerson(c.pose,next,0));
   if(enter){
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
   else if(enter&&t>0){waiting.set(agent,Math.max(0,t-.05));stop=true;}
   else waiting.delete(agent);
  }
  agent.crossingState=stop?'waiting':inRoad(next)?'crossing':'walking';
  people.push(stop?current:next);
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
    return (j!==null&&locks.has(j)&&locks.get(j)!==c)||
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
