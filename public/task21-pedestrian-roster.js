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
export function task21Roster(sidewalks=[]){
 return sidewalkRoutes(STREET_NAMES,sidewalks,true).map((route,i)=>{
  const index=i%6,design=CHARACTER_IDS[index];
  const [top,bottom,kind]=outfits[index];
  const look={shortSleeves:design==="Boy 2",top,bottom,kind,gender:design.startsWith('Boy')?'man':'woman',beard:false,glasses:false,
   haircut:design.startsWith('Boy')?'short':'long',scale:index===4?.81:.93};
  return {route,design,name:design,look,role:'pedestrian',styleIndex:index,phase:0};
 });
}
export function advanceStreetWalkers(agents,time){
 for(const a of agents){
  const {x,y,z,yaw}=kingPose(a.route,time);
  Object.assign(a,{x,y,z,yaw:yaw+Math.PI});
  a.phase=(a.route.ns?-z:x)*5.4;
 }
}
