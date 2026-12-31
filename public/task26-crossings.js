import {trafficPose,clearStart} from './traffic.js';
import {STEP_X,STEP_Z,COLS,ROWS} from './layout.js';
import {nsRules,ewRules,commercial,alleyAtPosition,northSouthAlleys} from './road-rules.js';

// Game-only collision footprint based on the existing 4.54m x 2.2m Waymo mesh.
const L=2.32,W=1.15,P=.42;
const length=p=>p.halfLength??L,width=p=>p.halfWidth??W;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const dot=(a,b)=>a.x*b.x+a.z*b.z;
function axes(p){const s=Math.sin(p.yaw),c=Math.cos(p.yaw);return [{x:s,z:c},{x:c,z:-s}];}
export function carsOverlap(a,b,margin=.12){
 if(!close(a,b,length(a)+length(b)+width(a)+width(b)+margin*2))return false;
 const aa=axes(a),bb=axes(b),d={x:b.x-a.x,z:b.z-a.z};
 return [...aa,...bb].every(v=>Math.abs(dot(d,v))< (length(a)+margin)*Math.abs(dot(aa[0],v))+(length(b)+margin)*Math.abs(dot(bb[0],v))+(width(a)+margin)*Math.abs(dot(aa[1],v))+(width(b)+margin)*Math.abs(dot(bb[1],v)));
}
export function carHitsPerson(car,p,margin=0){
 if(!close(car,p,length(car)+width(car)+P+margin))return false;
 const [a,b]=axes(car),d={x:p.x-car.x,z:p.z-car.z};
 const x=Math.max(0,Math.abs(dot(d,a))-length(car)-margin),z=Math.max(0,Math.abs(dot(d,b))-width(car)-margin);
 return x*x+z*z<P*P;
}
export function inRoad(p,pad=.55){
 const c=clamp(Math.round(p.x/STEP_X),0,COLS),r=clamp(Math.round(-p.z/STEP_Z),0,ROWS);
 return Math.abs(p.x-c*STEP_X)<=nsRules[c].half+pad||Math.abs(p.z+r*STEP_Z)<=ewRules[r].half+pad||
  (p.x>=commercial.westCol*STEP_X&&p.x<=commercial.eastCol*STEP_X&&Math.abs(p.z+commercial.row*STEP_Z)<=commercial.half+pad)||!!alleyAtPosition(p.x,p.z,pad);
}
// Painted stripes extend 3.2 m beyond the curb. Reserve the front half
// of the vehicle and six feet before the first stripe on each approach.
const STOP_OFFSET=3.2+L+6*.3048;
const stopOffset=p=>p.halfLength===undefined?STOP_OFFSET:3.2+length(p)+(p.stopGap??8*.3048);
const alleysAtRow=r=>northSouthAlleys.filter(a=>r>=a.southRow&&r<=a.northRow);
function approachDistance(p){
 const c=Math.round(p.x/STEP_X),r=Math.round(-p.z/STEP_Z);
 if(c<0||c>COLS||r<0||r>ROWS)return Infinity;
 const x=p.x-c*STEP_X,z=p.z+r*STEP_Z;
 // Turns start inside the junction. Only brake on the inbound straight.
 if(Math.abs(Math.sin(p.yaw))>.9&&Math.abs(z)<=ewRules[r].half){
  const sign=Math.sin(p.yaw),gaps=[];
  if(x*sign>0)gaps.push(Math.abs(x)-nsRules[c].half-stopOffset(p));
  for(const a of alleysAtRow(r)){const ax=p.x-a.x;if(ax*sign>0&&Math.abs(ax)<40)gaps.push(Math.abs(ax)-a.half-stopOffset(p));}
  // Do not brake for a stopped line already behind the front of this vehicle.
  if(gaps.length)return Math.min(...gaps.filter(v=>v>=0),Infinity);
 }
 if(Math.abs(Math.cos(p.yaw))>.9&&z*Math.cos(p.yaw)>0&&(Math.abs(x)<=nsRules[c].half||alleysAtRow(r).some(a=>Math.abs(p.x-a.x)<=a.half)))
  return Math.abs(z)-ewRules[r].half-stopOffset(p);
 return Infinity;
}
function junction(p){
 const c=clamp(Math.round(p.x/STEP_X),0,COLS),r=clamp(Math.round(-p.z/STEP_Z),0,ROWS);
 const cz=p.z+commercial.row*STEP_Z;
 if((c===commercial.westCol||c===commercial.eastCol)&&Math.abs(cz)<=commercial.half&&
    Math.abs(Math.sin(p.yaw))>.9&&Math.abs(p.x-c*STEP_X)<nsRules[c].half+stopOffset(p)&&
    p.x>=commercial.westCol*STEP_X&&p.x<=commercial.eastCol*STEP_X)return c+':'+commercial.row;
 if(Math.abs(p.z+r*STEP_Z)>=ewRules[r].half+stopOffset(p))return null;
 for(const a of alleysAtRow(r))if(Math.abs(p.x-a.x)<a.half+stopOffset(p))return a.x/STEP_X+':'+r;
 return Math.abs(p.x-c*STEP_X)<nsRules[c].half+stopOffset(p)?c+':'+r:null;
}
function warpRoom(c){return Math.min(Infinity,...(c.route.warpPoints??[]).map(p=>(p-c.distance+c.route.length)%c.route.length).filter(d=>d>1e-7));}
function withFootprint(c,p){return c.halfLength===undefined?p:{...p,halfLength:c.halfLength,halfWidth:c.halfWidth,stopGap:c.stopGap};}
function pose(c,d=0){
 // Transfer routes are discontinuous: never predict a phantom movement
 // across the city, or check a destination before the bus has vanished.
 if(c.route.transferWarp)d=c.warpTargetDistance!=null?0:Math.min(d,Math.max(0,warpRoom(c)-.001));
 return withFootprint(c,trafficPose(c.route,c.distance+d));
}
function warpDestination(c){return withFootprint(c,trafficPose(c.route,c.warpTargetDistance));}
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
export function crossingKey(p,next){
 const dx=next.x-p.x,dz=next.z-p.z;
 const c=clamp(Math.round(p.x/STEP_X),0,COLS),r=clamp(Math.round(-p.z/STEP_Z),0,ROWS);
 if(Math.abs(dx)>Math.abs(dz)){
  if(Math.abs(p.z+r*STEP_Z)>ewRules[r].half+6)return null;
  // Marked crossings at alley mouths use the same fractional-column key as traffic.
  const alley=alleysAtRow(r).find(a=>Math.abs(next.x-a.x)<=a.half+.55);
  if(alley)return alley.x/STEP_X+':'+r;
  if(Math.abs(next.x-c*STEP_X)>nsRules[c].half+.55)return null;
 }else{
  // Commercial Street has marked crossings at its two mouths, midway between rows.
  if((c===commercial.westCol||c===commercial.eastCol)&&
     next.x>=commercial.westCol*STEP_X&&next.x<=commercial.eastCol*STEP_X&&
     Math.abs(p.x-c*STEP_X)<=nsRules[c].half+6&&
     Math.abs(next.z+commercial.row*STEP_Z)<=commercial.half+.55)return c+':'+commercial.row;
  if(Math.abs(p.x-c*STEP_X)>nsRules[c].half+6)return null;
  if(Math.abs(next.z+r*STEP_Z)>ewRules[r].half+.55)return null;
 }
 return c+':'+r;
}
// Task 21: every managed crossing uses the same pedestrian group turn.
export function priorityPedestrianCrossing(key){
 return key!==null&&key!==undefined;
}
// The opening admits the waiting queue and its trailing walkers; later arrivals
// wait for the next group so a continuous pedestrian stream cannot starve cars.
const GROUP_JOIN_SECONDS=5;
export const NPC_GAPS_FT=Object.freeze([2,2.1,2.2,2.4,2.5,2.6,2.8,3]);
export function createCrossingController(cars,random=Math.random){
 let people=[],first=true,prior=new Map(),seen=new Map(),pedestriansEnabled=true,suspendedPeople=[];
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
 // Stable per-car queue clearance. The overlap test expands both cars.
 const queueGap=new WeakMap(cars.map(car=>[car,(3+2*random())*.3048]));
 for(const c of cars)if(c.kind==='bus')c.stopGap=(8+2*random())*.3048;
 function tooClose(car,p,other){
  if(!close(p,other.pose,Math.max(9,length(p)+length(other.pose)+width(p)+width(other.pose)+2)))return false;
  const dx=other.pose.x-p.x,dz=other.pose.z-p.z;
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw);
  const following=Math.cos(p.yaw-other.pose.yaw)>.85&&dx*s+dz*c<0&&Math.abs(dx*c-dz*s)<width(p)+width(other.pose);
  return carsOverlap(p,other.pose,following?queueGap.get(car)/2:.12);
 }
 // Task 49: a bus may borrow an adjacent lane only after its turn sweep
 // is clear. Other cars cannot enter a reserved sweep until the tail clears.
 const busTurns=new Map(cars.filter(c=>c.kind==='bus').map(c=>[c,(c.route.turnZones??[]).map(zone=>{
  const samples=[];for(let d=zone.start;d<zone.end;d+=.75)samples.push({...trafficPose(c.route,d),halfLength:c.halfLength,halfWidth:c.halfWidth});
  samples.push({...trafficPose(c.route,zone.end),halfLength:c.halfLength,halfWidth:c.halfWidth});
  return {...zone,samples};
 })]));
 const reservations=new Map();
 const sweepHits=(zone,p)=>zone.samples.some(sample=>carsOverlap(sample,p,.18));
 const stopped=new WeakMap(),passengerDwell=new WeakMap();
 let waiting=new WeakMap(),active=new WeakMap();const crossings=new Map();
 const vehicleWait=new WeakMap();
 let frame=0,elapsed=0;
 function gate(key){
  if(!crossings.has(key))crossings.set(key,{queue:new Map(),ped:null,car:null,preferCar:false,priority:priorityPedestrianCrossing(key),batch:false,peds:new Map(),admitUntil:0});
  return crossings.get(key);
 }
 function approaching(key){
  let best=null,dist=Infinity,oldest=Infinity;
  for(const c of cars){
   if(c.warpTargetDistance!=null&&junction(warpDestination(c))===key){
    const since=c.warpWaitSince??elapsed;if(since<oldest||(since===oldest&&dist>0)){best=c;dist=0;oldest=since;}continue;
   }
   if(!close(c.pose,{x:Number(key.split(':')[0])*STEP_X,z:-Number(key.split(':')[1])*STEP_Z},48))continue;
   for(let d=0;d<=30;d+=1){
    if(junction(pose(c,d))!==key)continue;
    const wait=vehicleWait.get(c),since=wait?.key===key?wait.since:Infinity;
    if(since<oldest||(since===oldest&&d<dist)){best=c;dist=d;oldest=since;}
    break;
   }
  }
  return best;
 }
 function occupied(key){return cars.some(c=>junction(c.pose)===key);}
 function schedule(key,g){
  if(g.ped||g.car)return;
  if(g.batch){
   if(elapsed<=g.admitUntil){
    for(const a of g.queue.keys()){g.peds.set(a,frame);active.set(a,key);g.queue.delete(a);}
   }
   if(g.peds.size||elapsed<=g.admitUntil)return;
   g.batch=false;g.preferCar=true;
  }
  if(g.preferCar){
   g.car=approaching(key);g.preferCar=false;
   if(g.car){g.carEntered=junction(g.car.pose)===key;return;}
  }
  if(g.queue.size&&!occupied(key)){
   if(g.priority){
    g.batch=true;g.admitUntil=elapsed+GROUP_JOIN_SECONDS;
    for(const a of g.queue.keys()){g.peds.set(a,frame);active.set(a,key);g.queue.delete(a);}
   }else{
    g.ped=g.queue.keys().next().value;g.queue.delete(g.ped);active.set(g.ped,key);g.lastPedFrame=frame;
   }
  }
 }

 function setPedestriansEnabled(on){
  if(!on&&pedestriansEnabled){suspendedPeople=people.map(p=>({x:p.x,z:p.z}));pedestriansEnabled=false;people=[];prior=new Map();seen=new Map();waiting=new WeakMap();active=new WeakMap();crossings.clear();}
  if(on&&!pedestriansEnabled){
   // Do not respawn a frozen walker inside a passing vehicle. Retry each frame.
   if(suspendedPeople.some(p=>cars.some(c=>carHitsPerson(c.pose??pose(c),p,.45))))return false;
   pedestriansEnabled=true;suspendedPeople=[];
  }
  return pedestriansEnabled;
 }
 function begin(){
  people=[];prior=seen;seen=new Map();frame++;
  for(const c of cars)c.pose=pose(c);
  for(const [key,g] of crossings){
   for(const [a,last] of g.queue)if(last<frame-2)g.queue.delete(a);
   for(const [a,last] of g.peds)if(last<frame-2){g.peds.delete(a);active.delete(a);}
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
  if(!pedestriansEnabled)return false;
  const dx=next.x-current.x,dz=next.z-current.z,dist=Math.hypot(dx,dz);
  const moving=dist>1e-6,ux=moving?dx/dist:0,uz=moving?dz/dist:0;
  let stop=false;
  if(moving){
   const onRoad=inRoad(current),enter=!onRoad&&inRoad(next);
   const key=active.get(agent)??(enter?crossingKey(current,next):null);
   if((!onRoad&&!active.has(agent)||active.has(agent)&&gate(active.get(agent)).priority)&&follows(agent,current,next,ux,uz))stop=true;
   let managed=false;
   if(!stop&&key!==null&&key!==undefined){
    const g=gate(key);managed=true;
    if(g.ped===agent){g.lastPedFrame=frame;}
    else if(g.peds.has(agent)){g.peds.set(agent,frame);}
    else{
     g.queue.set(agent,frame);
     // Let cars already on the crosswalk clear, then grant the waiting group.
     schedule(key,g);
     if(g.ped===agent)g.lastPedFrame=frame;
     else if(g.peds.has(agent))g.peds.set(agent,frame);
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
   const g=gate(held);
   if(g.peds.has(agent)){
    g.peds.set(agent,frame);
    if(!stop&&!inRoad(next)){active.delete(agent);g.peds.delete(agent);schedule(held,g);}
   }else{
    g.lastPedFrame=frame;
    if(!stop&&!inRoad(next)){active.delete(agent);g.ped=null;g.preferCar=true;schedule(held,g);}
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
  dt=clamp(Number.isFinite(dt)?dt:0,0,.05);elapsed+=dt;
  if(first){
   // The two routes share road segments; adjust only conflicting initial spawn offsets.
   const placed=[];
   for(const c of cars){
    let count=0;
    while((c.name?.startsWith("Waymo ")&&!clearStart(c.pose))||placed.some(q=>carsOverlap(c.pose,q.pose,.35)||(junction(c.pose)!==null&&junction(c.pose)===junction(q.pose)))||people.some(p=>carHitsPerson(c.pose,p,.2))){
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
   // A shuttle keeps its safety footprint reserved during the brief
   // invisible reset, so pedestrians and cars cannot occupy its re-entry.
   if(c.warpTargetDistance!=null){
    c.warpRemaining=Math.max(0,c.warpRemaining-dt);c.atPassengerStop=false;c.actualSpeed=0;c.moved=0;
    if(c.warpRemaining===0){
     const target=warpDestination(c),key=junction(target),g=key===null?null:crossings.get(key);
     const held=g&&(g.ped||g.batch||(g.car&&g.car!==c)||(!g.car&&g.queue.size));
     const occupied=key!==null&&locks.has(key)&&locks.get(key)!==c;
     if(!held&&!occupied&&!cars.some(o=>o!==c&&tooClose(c,target,o))&&!people.some(p=>carHitsPerson(target,p,.35))){
      const oldKey=junction(c.pose);if(oldKey!==null&&locks.get(oldKey)===c)locks.delete(oldKey);
      c.distance=c.warpTargetDistance;c.warpTargetDistance=null;c.pose=pose(c);c.resampleStopGap=true;
      if(key!==null)locks.set(key,c);
     }
    }
    continue;
   }
   if(c.warpRemaining>0){
    c.warpRemaining=Math.max(0,c.warpRemaining-dt);c.atPassengerStop=false;c.actualSpeed=0;c.moved=0;continue;
   }
   const remaining=approachDistance(c.pose);
   // Once a vehicle reaches its legal stop line, retain its place across
   // pedestrian batches. Otherwise continuously arriving shorter Waymos
   // can repeatedly win the integer-distance tie ahead of a longer bus.
   if(remaining>=0&&remaining<.15&&junction(c.pose)===null){
    let key=null;
    for(let d=0;d<=3&&key===null;d+=.5)key=junction(pose(c,d));
    if(key!==null&&vehicleWait.get(c)?.key!==key)vehicleWait.set(c,{key,since:elapsed});
   }else if(remaining>1||remaining<0||junction(c.pose)!==null)vehicleWait.delete(c);
   let speed=Math.min(c.speed,(c.actualSpeed??c.speed)+2.4*dt);
   if(remaining>16||remaining<0)stopped.delete(c);
   else if((stopped.get(c)??0)<.5){
    // Brake at about 3 m/s², then dwell just outside the intersection lock.
    const room=Math.max(0,remaining-.02);
    if(room<1e-6){
     speed=0;
     stopped.set(c,(stopped.get(c)??0)+dt);
    }else if(dt>0)speed=Math.min(speed,Math.sqrt((c.kind==='bus'?5.6:6)*room),room/dt);
   }
   // Reserve before the lane change, not after the bus begins to swing out.
   if(busTurns.has(c)){
    const zones=busTurns.get(c),active=reservations.get(c);
    if(active&&c.distance>active.end&&c.distance<active.end+8)reservations.delete(c);
    if(active&&active.start>c.distance&&active.end===c.route.length)reservations.delete(c);
    if(!reservations.has(c)){
     const next=zones.map(z=>({z,d:(z.start-c.distance+c.route.length)%c.route.length})).sort((a,b)=>a.d-b.d)[0];
     if(next&&next.d<Math.max(5,speed*speed/6+1)){
      const clear=cars.every(o=>o===c||!sweepHits(next.z,o.pose));
      if(clear)reservations.set(c,next.z);
      else if(dt>0){const room=Math.max(0,next.d-.15);speed=Math.min(speed,Math.sqrt(6*room),room/dt);}
     }
    }
   }
   // Preserve regular dwell stops and add the designated final passenger corners.
   const rideStops=[...(c.passengerStops??[]),...(c.terminalStops??[])];
   if(rideStops.length){
    const state=passengerDwell.get(c);
    if(state&&state.remaining>0){
     state.remaining=Math.max(0,state.remaining-dt);speed=0;c.atPassengerStop=true;
    }else{
     c.atPassengerStop=false;
     const next=rideStops.map(stop=>({stop,room:(stop-c.distance+c.route.length)%c.route.length})).filter(q=>q.stop!==state?.stop||q.room>20).sort((a,b)=>a.room-b.room)[0];
     if(next&&next.room<=Math.max(5,speed*speed/6+1)&&dt>0){
      if(next.room<.015){passengerDwell.set(c,{stop:next.stop,remaining:6});c.atPassengerStop=true;speed=0;}
      else speed=Math.min(speed,Math.sqrt(6*next.room),next.room/dt);
     }
    }
   }
   const roomToWarp=warpRoom(c);
   const step=Math.min(speed*dt,roomToWarp);
   const old=c.pose;
   if(c.kind==='bus'&&c.resampleStopGap&&junction({...old,stopGap:10*.3048})===null){c.stopGap=(8+2*random())*.3048;c.resampleStopGap=false;}
   let moved=step;
   // Check both the next pose and short lead distance for following clearance.
   const blocked=d=>{
    const p=pose(c,d),j=junction(p);
    const g=j===null?null:crossings.get(j);
    const entering=j!==null&&junction(c.pose)!==j;
    const hold=entering&&g&&(g.ped||g.batch||(g.car&&g.car!==c)||(!g.car&&g.queue.size));
    return hold||[...reservations].some(([bus,zone])=>bus!==c&&sweepHits(zone,p))||(j!==null&&locks.has(j)&&locks.get(j)!==c)||
     cars.some(o=>o!==c&&tooClose(c,p,o))||
     people.some(person=>carHitsPerson(p,person,.26));
   };
   if(blocked(step))moved=0;
   else if(blocked(step+Math.max(.1,speed*.3)))moved=Math.min(step,dt*1.6);
   c.distance=(c.distance+moved)%c.route.length;
   if(Number.isFinite(roomToWarp)&&moved>0&&Math.abs(moved-roomToWarp)<1e-7){
    const endpoint=(oldDistance=> (c.route.warpPoints??[]).map(p=>p%c.route.length).find(p=>Math.abs(p-oldDistance)<1e-6||Math.abs(p-oldDistance-c.route.length)<1e-6))(c.distance);
    if(endpoint!==undefined)c.distance=endpoint;
    if(c.route.transferWarp){c.warpTargetDistance=c.distance;c.warpWaitSince=elapsed;c.distance=(c.distance+c.route.length-.001)%c.route.length;}
    c.warpRemaining=c.route.warpPause??.8;c.atPassengerStop=false;c.actualSpeed=0;
   }else c.actualSpeed=dt?moved/dt:0;
   c.pose=pose(c);c.moved=moved;
   const oldJ=junction(old),newJ=junction(c.pose);
   if(oldJ!==null&&oldJ!==newJ&&locks.get(oldJ)===c){locks.delete(oldJ);if(c.kind==='bus')c.resampleStopGap=true;}
   if(newJ!==null)locks.set(newJ,c);
  }
  return cars.map(c=>({...c.pose,moved:c.moved}));
 }
 return {begin,allow,clock,mutable,advance,setPedestriansEnabled,people:()=>people};
}
