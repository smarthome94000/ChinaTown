import {northSouth,eastWest,STEP_X,STEP_Z,CITY_WIDTH,CITY_DEPTH} from './layout.js';
import {nsRules,ewRules,commercial} from './road-rules.js';

export const KING_HEIGHT=69*.0254;
const streets=['Grant Ave','Washington St','Clay St','Jackson St','Stockton St',
 'California St',commercial.name,'Kearny St','Pacific Ave','Broadway'];

export function kingRoutes(sidewalks=[]){
 return sidewalkRoutes(streets,sidewalks);
}

export function sidewalkRoutes(names,sidewalks=[],preview=false){
 return names.map((name,i)=>{
  const col=northSouth.indexOf(name),ns=col>=0,short=name===commercial.name;
  const row=short?commercial.row:eastWest.indexOf(name);
  const road=ns?nsRules[col]:short?commercial:ewRules[row];
  const offset=road.half+(road.half===4?2:3.5);
  let side=i%2?-1:1;
  if(preview){
   // Face inward at the map boundary. Else prefer the sidewalk opposite King.
   const k=streets.indexOf(name);
   if(k>=0)side=k%2?1:-1;
   if(ns&&col===0||!ns&&row===eastWest.length-1)side=1;
   if(ns&&col===northSouth.length-1||!ns&&row===0)side=-1;
  }
  const fixed=(ns?col*STEP_X:-row*STEP_Z)+side*offset;
  const lo=ns?12:short?commercial.westCol*STEP_X+10:12;
  const hi=ns?CITY_DEPTH-12:short?commercial.eastCol*STEP_X-14:CITY_WIDTH-12;
  // Distance increases north or east. Cache raised pavement, including alley breaks.
  const slabs=[];
  for(const [x,y,z,w,h,d] of sidewalks){
   if(Math.abs(y+h/2-.17)>.001||Math.abs(fixed-(ns?x:z))>=(ns?w:d)/2)continue;
   const center=ns?-z:x,radius=(ns?d:w)/2;
   slabs.push([center-radius,center+radius]);
  }
  const start=name==="Grant Ave"?90:lo+(hi-lo)*(.08+.84*((.62*i+.32)%1));
  return {name,ns,fixed,lo,hi,slabs,start,speed:1.18+.04*(i%5),reverse:i%2===1};
 });
}

// Select a valid side while preserving the route name, endpoints and direction.
export function availableSidewalkSides(route){
 const col=northSouth.indexOf(route.name),row=eastWest.indexOf(route.name);
 if(route.ns&&col===0||!route.ns&&row===eastWest.length-1)return [1];
 if(route.ns&&col===northSouth.length-1||!route.ns&&row===0)return [-1];
 return [-1,1];
}
export function routeOnSide(route,side,sidewalks=[]){
 const col=northSouth.indexOf(route.name),row=eastWest.indexOf(route.name),short=route.name===commercial.name;
 const road=route.ns?nsRules[col]:short?commercial:ewRules[row];
 const center=route.ns?col*STEP_X:-(short?commercial.row:row)*STEP_Z;
 const fixed=center+side*(road.half+(road.half===4?2:3.5));
 const slabs=[];
 for(const [x,y,z,w,h,d] of sidewalks){
  if(Math.abs(y+h/2-.17)>.001||Math.abs(fixed-(route.ns?x:z))>=(route.ns?w:d)/2)continue;
  const c=route.ns?-z:x,r=(route.ns?d:w)/2;slabs.push([c-r,c+r]);
 }
 return {...route,fixed,slabs};
}
export function randomSidewalkRoute(route,sidewalks=[],random=Math.random){
 const sides=availableSidewalkSides(route);return routeOnSide(route,sides[Math.min(sides.length-1,Math.floor(random()*sides.length))],sidewalks);
}
export function kingPose(route,time){
 const {lo,hi,speed,start,reverse,ns,fixed,slabs}=route;
 const duration=(hi-lo)/speed,turn=.65,leg=duration+turn;
 const phase=(time+(reverse?leg+(hi-start)/speed:(start-lo)/speed))%(2*leg);
 const back=phase>=leg,t=phase%leg;
 const travel=Math.min(t,duration)*speed;
 const s=back?hi-travel:lo+travel;
 const pivot=Math.max(0,(t-duration)/turn);
 const yaw=(ns?Math.PI:Math.PI/2)+(back?Math.PI:0)+Math.PI*pivot*pivot*(3-2*pivot);
 let curb=0;
 for(const [a,b] of slabs)curb=Math.max(curb,Math.min(1,.5+Math.min(s-a,b-s)/.84));
 return {x:ns?fixed:s,z:ns?-s:fixed,y:.05+.12*curb,yaw};
}

export function kingView(yaw,dx,dy,dz){
 if(Math.abs(dy)>Math.hypot(dx,dz)*1.73)return dy>0?8:9;
 return Math.round((yaw-Math.atan2(dx,dz))*4/Math.PI)&7;
}

