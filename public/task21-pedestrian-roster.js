import {lane} from './walking-lanes.js';
import {northSouth,eastWest} from './layout.js';
import {commercial} from './road-rules.js';
import {sidewalkRoutes,kingPose} from './king-routes.js';
// Preview slots only. Source asset IDs remain independent of these names.
export const CHARACTER_IDS=['Boy 1','Girl 3','Girl 4','Girl 1','Boy 2','Girl 2'];
export const STREET_NAMES=[...northSouth,...eastWest,commercial.name];
// Lightweight articulated preview outfits in CHARACTER_IDS order.
const outfits=[
 ['#2786ed','#183675','casual'],
 ['#faf1dc','#14141b','shorts'],
 ['#282337','#241f31','hoodie'],
 ['#ff84bd','#fa70a8','skirt'],
 ['#e32028','#26364c','casual'],
 ['#2466b7','#214684','skirt']
];
export function task21Roster(sidewalks=[],random=Math.random){
 return sidewalkRoutes(STREET_NAMES,sidewalks,true).flatMap(base=>{
  // Shuffle identities across six separate start intervals per sidewalk.
  const slots=CHARACTER_IDS.map((_,i)=>i);
  for(let i=slots.length-1;i>0;i--){
   const j=Math.floor(random()*(i+1));
   [slots[i],slots[j]]=[slots[j],slots[i]];
  }
  return CHARACTER_IDS.map((design,index)=>{
   const fraction=(slots[index]+.2+.6*random())/slots.length;
   const route={...base,start:base.lo+(base.hi-base.lo)*fraction,reverse:random()<.5};
   const [top,bottom,kind]=outfits[index];
   const look={shortSleeves:design==="Boy 2",top,bottom,kind,gender:design.startsWith('Boy')?'man':'woman',beard:false,glasses:false,
    haircut:design.startsWith('Boy')?'short':'long',scale:index===4?.81:.93};
   return {route,design,name:design,look,role:'pedestrian',styleIndex:index,phase:0};
  });
 });
}
export function advanceStreetWalkers(agents,time,controller,dt=0){
 for(const a of agents){
  const {x,y,z,yaw}=controller?controller.clock(a,dt,t=>kingPose(a.route,t)):kingPose(a.route,time);
  Object.assign(a,{x,y,z,yaw:yaw+Math.PI});
  a.phase=(a.route.ns?-z:x)*5.4;
 }
}


// Add ordinary walkers without duplicating the separately managed characters.
import {inRoad} from './task26-crossings.js';
export function cityRoster(sidewalks=[],random=Math.random){
 const agents=task21Roster(sidewalks,random);
 const groups=new Map();
 for(const a of agents){
  if(!groups.has(a.route.name))groups.set(a.route.name,[]);
  groups.get(a.route.name).push(a);
 }
 // Use long streets for extra walkers. Commercial has only a short sidewalk.
 const streets=[...groups.values()].filter(group=>group[0].route.name!==commercial.name);
 const offset=Math.floor(random()*streets.length);
 for(let i=0;i<183;i++){
  const group=streets[(offset+i)%streets.length];
  const base=group[Math.floor(random()*CHARACTER_IDS.length)];
  const a={...base,look:{...base.look},route:{...base.route,reverse:random()<.5}};
  group.push(a);agents.push(a);
 }
 // Spread each street across walkable positions, skipping crossings and alleys.
 for(const group of groups.values()){
  for(const a of group)a.route=lane(a.route,true);
  const route=group[0].route,slots=[];
  for(let p=route.lo+1;p<route.hi-1;p+=.5){
   const point=route.ns?{x:route.fixed,z:-p}:{x:p,z:route.fixed};
   if(!inRoad(point,.85))slots.push(p);
  }
  if(slots.length<group.length)throw Error('Insufficient sidewalk on '+route.name);
  group.forEach((a,i)=>{
   a.route.start=slots[Math.floor((i+.15+.7*random())*slots.length/group.length)];
  });
 }
 return agents;
}
