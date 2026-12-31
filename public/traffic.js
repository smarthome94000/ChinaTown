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


// Task 49: both standard buses alternate legal one-way streets, with hidden terminal transfers.
export const CITY_BUS_WAYPOINTS=Object.freeze([[6,4],[0,4],[0,5],[6,5]].map(Object.freeze));
export function busLaneOffset(road){return road.half-road.half/road.lanes;}
export function cityBusRoute(index=0){
 const span=6*STEP_X,rows=index===1?[5,4]:[4,5];
 const legs=rows.map(row=>({axis:'ew',index:row,direction:row===5?'east':'west',name:eastWest[row],laneOffset:busLaneOffset(roadAtRow(row))}));
 const segments=legs.map((leg,i)=>{
  const east=leg.direction==='east',z=-leg.index*STEP_Z+(east?leg.laneOffset:-leg.laneOffset);
  return {a:[east?0:span,z],dx:east?span:-span,dz:0,start:i*span,l:span};
 });
 return {points:segments.flatMap(seg=>[seg.a,[seg.a[0]+seg.dx,seg.a[1]]]),segments,length:span*2,legs,
  turnZones:[],warpPoints:[span,2*span],warpPause:.8,transferWarp:true};
}
// Final passenger corners are approached from the safe mid-block side; the
// existing vehicle-only route and hidden transfers continue unchanged.
export function busTerminalStops(route,halfLength){
 const stops=[];
 for(const [i,leg] of route.legs.entries()){
  const seg=route.segments[i];if(!seg)continue;
  let corner;
  if(leg.name==='Kearny St'&&leg.direction==='north')corner=eastWest.indexOf('Broadway')*STEP_Z;
  else if(leg.name==='Stockton St')corner=eastWest.indexOf(leg.direction==='north'?'Broadway':'Bush St')*STEP_Z;
  else if(leg.name==='Clay St'&&leg.direction==='east')corner=northSouth.indexOf('Sansome St')*STEP_X;
  else if(leg.name==='Sacramento St'&&leg.direction==='west')corner=northSouth.indexOf('Mason St')*STEP_X;
  else continue;
  const coordinate=leg.axis==='ns'?-seg.a[1]:seg.a[0],sign=leg.direction==='north'||leg.direction==='east'?1:-1;
  const distance=(corner-coordinate)*sign-(halfLength+10);
  if(distance>=0&&distance<seg.l)stops.push(seg.start+distance);
 }
 return stops;
}
export function cityBusPlan(index=0){
 const route=cityBusRoute(index),stop=3*STEP_X-30,span=route.length/2;
 return {name:'City Bus '+(index+1),kind:'bus',route,distance:stop-10,speed:5.2,halfLength:6.25,halfWidth:1.6,passengerStops:[stop,span+stop],terminalStops:busTerminalStops(route,6.25)};
}
export function cityBusFleetPlan(){return [cityBusPlan(0),cityBusPlan(1)];}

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
  distance:(i+.5)*spacing,speed:5.2,halfLength:9.45,halfWidth:1.6,passengerStops:[360,span+360],terminalStops:busTerminalStops(route,9.45)}));
}
