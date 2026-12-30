import {BUSH_Z,STEP_X,STEP_Z,northSouth,eastWest} from './layout.js';
import {nsRules,roadAtRow,allows,northSouthAlleys} from './road-rules.js';

// Task 13: Waymo Long Route 2 (Kearny detour); world units are metres for route spacing.
// Broadway and Jackson are joined by the legal southbound Stockton Street connector.
export const WAYMO_WAYPOINTS=Object.freeze([
 [1,1],[4,1],[4,9],[2,9],[2,7],[4,7],[4,8],[1,8],
 [1,5],[3,5],[3,6],[1,6],[1,3],[4,3],[4,4],[1,4],
 [1,1],[4,1],[4,2],[1,2],[1,1],[3,1],[3,9],[1,9]
].map(p=>Object.freeze(p)));
// Task 20: light-blue Waymos only; start and end at Stockton & Broadway.
export const BLUE_WAYMO_WAYPOINTS=Object.freeze([
 [2,9],[2,4],[1,4],[1,1],[3,1],[3,9],
 [2,9],[2,4],[1,4],[1,1],[4,1],[4,9]
].map(p=>Object.freeze(p)));
export const BLUE_WAYMO_COLOR='#a7cde2';
export const PINK_WAYMO_COLOR='#ff4fa3';
const walter=northSouthAlleys.find(a=>a.name==='Walter U Lum Place');
const WALTER_COL=walter.x/STEP_X;
// Route 1: three inner circuits. Route 2: four, reserved for future assignments.
function pinkNodes(circuits){
 const inner=[[4,6],[WALTER_COL,6],[WALTER_COL,5],[4,5],[4,6],[3,6],[3,7],[5,7],[5,4],[4,4]];
 return Object.freeze([[1,1],[4,1],...Array.from({length:circuits},()=>inner).flat(),[4,6],[2,6],[2,4],[1,4]].map(p=>Object.freeze([...p])));
}
export const PINK_WAYMO_ROUTE_1=pinkNodes(3);
export const PINK_WAYMO_ROUTE_2=pinkNodes(4);
export function waymoRoad(axis,index){return axis==='ns'?(nsRules[index]??northSouthAlleys.find(a=>Math.abs(a.x-index*STEP_X)<1e-7)):roadAtRow(index);}
export const METRES_PER_MILE=1609.344;
const RADIUS=4,SPEED=8;
// Alternate white with turquoise and blue, repeating the requested 20/10/10 mix.
const paint=['#f4f4f1','#a7e4cf','#f4f4f1','#a7cde2'];
const vectors={north:[0,-1],east:[1,0],south:[0,1],west:[-1,0]};

// Signed offset from the road center, positive toward the driver's right.
export function waymoLaneOffset(road){
 const laneWidth=2*road.half/road.lanes;
 if(road.directions.length===1){
  // Four-lane one-way: second from the left; two-lane one-way: leftmost.
  const fromLeft=road.lanes===4?1:0;
  return -road.half+(fromLeft+.5)*laneWidth;
 }
 // Two-way: inner lane in the legal half, immediately beside the divider.
 return laneWidth/2;
}
export function waymoRoute(nodes=WAYMO_WAYPOINTS,{laneOffset=waymoLaneOffset,radius=RADIUS}={}){
 const legs=nodes.map(([c,r],i)=>{
  const [nc,nr]=nodes[(i+1)%nodes.length];
  if((c===nc)===(r===nr))throw Error('Disconnected Waymo route');
  const axis=c===nc?'ns':'ew',index=axis==='ns'?c:r;
  const direction=axis==='ns'?(nr>r?'north':'south'):(nc>c?'east':'west');
  const road=waymoRoad(axis,index);
  const name=road?.name??(axis==='ns'?northSouth[index]:eastWest[index]);
  if(!road||!allows(road,direction)||(axis==='ns'&&road.name&&(Math.min(r,nr)<road.southRow||Math.max(r,nr)>road.northRow)))throw Error('Illegal Waymo route: '+name+' '+direction);
  return {axis,index,direction,name,laneOffset:laneOffset(road)};
 });
 const points=[];
 nodes.forEach(([c,r],i)=>{
  const incoming=legs[(i+nodes.length-1)%nodes.length],outgoing=legs[i];
  const a=vectors[incoming.direction],b=vectors[outgoing.direction];
  if(a[0]*b[0]+a[1]*b[1]!==0)throw Error('Expected a turn at every waypoint');
  // Intersect the independently selected incoming and outgoing lane centerlines.
  const x=c*STEP_X-incoming.laneOffset*a[1]-outgoing.laneOffset*b[1],z=-r*STEP_Z+incoming.laneOffset*a[0]+outgoing.laneOffset*b[0];
  const A=[x-radius*a[0],z-radius*a[1]],B=[x+radius*b[0],z+radius*b[1]];
  for(let j=0;j<=16;j++){const t=j/16,h=1-t;points.push([h*h*A[0]+2*h*t*x+t*t*B[0],h*h*A[1]+2*h*t*z+t*t*B[1]]);}
 });
 const segments=[];let length=0;
 for(let i=0;i<points.length;i++){
  const a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
  segments.push({a,dx,dz,start:length,l});length+=l;
 }
 return {points,segments,length,legs};
}

export function fleetPlan(){
 const route=waymoRoute(),blueRoute=waymoRoute(BLUE_WAYMO_WAYPOINTS),pinkRoute=waymoRoute(PINK_WAYMO_ROUTE_1);
 // Pick physically separated mid-block starts even where routes share lanes.
 const placed=[],candidates=new Map();
 for(const path of [route,blueRoute,pinkRoute]){
  const slots=[];
  for(let distance=0;distance<path.length;distance+=4){
   const p=trafficPose(path,distance);
   if(clearStart(p))slots.push({...p,distance});
  }
  candidates.set(path,slots);
 }
 return Array.from({length:48},(_,n)=>{
  const color=n<40?paint[n%paint.length]:n<44||n>=46?PINK_WAYMO_COLOR:'#f4f4f1',path=n>=40?pinkRoute:color===BLUE_WAYMO_COLOR?blueRoute:route;
  let best=null,score=-1;
  for(const p of candidates.get(path)){
   let nearest=Infinity;
   for(const q of placed)nearest=Math.min(nearest,(p.x-q.x)**2+(p.z-q.z)**2);
   if(nearest>score){score=nearest;best=p;}
  }
  placed.push(best);
  return {name:'Waymo '+(n+1),color,route:path,region:0,distance:best.distance,speed:SPEED,...(n>=46?{wrap:'candy-festival'}:{})};
 });
}
export function clearStart(p){
 const x=Math.abs(p.x-Math.round(p.x/STEP_X)*STEP_X);
 const z=Math.abs(p.z-Math.round(p.z/STEP_Z)*STEP_Z);
 return Math.abs(p.z-BUSH_Z)>20&&Math.max(x,z)>28&&!northSouthAlleys.some(a=>[a.southRow,a.northRow].some(r=>Math.abs(p.x-a.x)<16&&Math.abs(p.z+r*STEP_Z)<16));
}
export function trafficPose(route,distance){
 const s=((distance%route.length)+route.length)%route.length;
 const p=route.segments.find(q=>s<q.start+q.l)||route.segments.at(-1);
 const t=(s-p.start)/p.l;
 return {x:p.a[0]+p.dx*t,z:p.a[1]+p.dz*t,yaw:Math.atan2(-p.dx,-p.dz)};
}
export function advanceTraffic(vehicle,dt){
 const moved=vehicle.speed*Math.max(0,Math.min(.05,dt));
 vehicle.distance=(vehicle.distance+moved)%vehicle.route.length;
 return {...trafficPose(vehicle.route,vehicle.distance),moved};
}


// Task 49 / straight shuttle update: one bus on each street. At the
// Mason/Sansome junction centers it disappears briefly, reverses heading,
// and reappears in the same dedicated outside lane. Waymos retain their
// existing legal one-way lane and routes; the bus is a game-only exception.
export const CITY_BUS_WAYPOINTS=Object.freeze([[6,4],[0,4],[0,5],[6,5]].map(Object.freeze));
export function busLaneOffset(road){return road.half-road.half/road.lanes;}
export function cityBusRoute(index=0){
 const row=index===1?5:4,legal=index===1?'east':'west',offset=busLaneOffset(roadAtRow(row));
 const z=-row*STEP_Z+(legal==='east'?offset:-offset),span=6*STEP_X;
 const a=[legal==='east'?0:span,z],b=[legal==='east'?span:0,z],dx=b[0]-a[0];
 const name=eastWest[row],reverse=legal==='east'?'west':'east';
 return {points:[a,b],segments:[{a,dx,dz:0,start:0,l:span},{a:b,dx:-dx,dz:0,start:span,l:span}],
  length:span*2,legs:[{axis:'ew',index:row,direction:legal,name,laneOffset:offset},{axis:'ew',index:row,direction:reverse,name,laneOffset:-offset}],
  turnZones:[],warpPoints:[span,2*span],warpPause:.8};
}
export function cityBusPlan(index=0){
 const route=cityBusRoute(index),span=route.length/2;
 // Keep one boarding stop on the curb-facing (ordinary one-way) leg.
 // On the return leg the doors face the adjacent traffic lane, so boarding
 // is disabled there rather than placing riders in live traffic.
 const stopX=index===1?3*STEP_X-30:3*STEP_X+30;
 const stop=index===1?stopX:span-stopX;
 return {name:'City Bus '+(index+1),kind:'bus',route,distance:stop-10,speed:5.2,halfLength:6.25,halfWidth:1.6,passengerStops:[stop]};
}
// Four standard buses share a one-way loop with invisible cross-street transfers.
export function cityBusLoopRoute(){
 const west=cityBusRoute(0),east=cityBusRoute(1),span=west.length/2;
 return {points:[...west.points,...east.points],segments:[west.segments[0],{...east.segments[0],start:span}],length:span*2,
  legs:[west.legs[0],east.legs[0]],turnZones:[],warpPoints:[span,span*2],warpPause:.8,transferWarp:true};
}
export function cityBusFleetPlan(){
 const route=cityBusLoopRoute(),span=route.length/2,count=4,spacing=route.length/count;
 const passengerStops=[cityBusPlan(0).passengerStops[0],span+cityBusPlan(1).passengerStops[0]];
 return Array.from({length:count},(_,i)=>({name:'City Bus '+(i+1),kind:'bus',route,
  distance:spacing/2-20+i*spacing,speed:5.2,halfLength:6.25,halfWidth:1.6,passengerStops}));
}

// Task 49 articulated fleet: six evenly spaced vehicles on one 1.6 km loop.
// The long legs are separate physical roads, connected only by a hidden warp.
export function articulatedBusRoute(){
 const span=(eastWest.length-1)*STEP_Z;
 const xN=4*STEP_X+busLaneOffset(nsRules[4]),xS=2*STEP_X-busLaneOffset(nsRules[2]);
 const north=[xN,0],south=[xS,-span];
 return {points:[north,[xN,-span],south,[xS,0]],segments:[
  {a:north,dx:0,dz:-span,start:0,l:span},
  {a:south,dx:0,dz:span,start:span,l:span}],
  length:span*2,legs:[{axis:'ns',index:4,direction:'north',name:northSouth[4],laneOffset:6},
   {axis:'ns',index:2,direction:'south',name:northSouth[2],laneOffset:6}],
  turnZones:[],warpPoints:[span,2*span],warpPause:.8,transferWarp:true};
}
export function articulatedBusFleetPlan(){
 const route=articulatedBusRoute(),span=route.length/2,count=6,spacing=route.length/count;
 return Array.from({length:count},(_,i)=>({name:'Articulated Bus '+(i+1),kind:'bus',variant:'articulated',route,
  distance:(i+.5)*spacing,speed:5.2,halfLength:9.45,halfWidth:1.6,passengerStops:[360,span+360]}));
}
