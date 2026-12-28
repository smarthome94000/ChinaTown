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

