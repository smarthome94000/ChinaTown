import {northSouth,eastWest} from './layout.js';
import {commercial} from './road-rules.js';
import {sidewalkRoutes,kingPose} from './king-routes.js';
export const CHARACTER_IDS=Object.freeze(['blue-athlete','jeans-girl','cat-outfit','red-floral','teal-hoodie-boy','blue-floral']);
export const STREET_NAMES=[...northSouth,...eastWest,commercial.name];
// Lightweight articulated preview outfits in CHARACTER_IDS order.
const outfits=[
 ['#2786ed','#183675','casual','#216bb4','#16336e'],
 ['#faf1dc','#406996','casual'],
 ['#282337','#241f31','hoodie'],
 ['#c62b47','#ad1836','skirt'],
 ['#169d96','#26364c','hoodie'],
 ['#2466b7','#214684','skirt']
];
export function task21Roster(sidewalks=[]){
 return sidewalkRoutes(STREET_NAMES,sidewalks,true).map((route,i)=>{
  const index=i%6,design=CHARACTER_IDS[index];
  const [top,bottom,kind,skin,hair]=outfits[index];
  const look={top,bottom,kind,gender:index===4?'man':'woman',beard:false,glasses:false,
   haircut:index===4?'short':'long',scale:index===4?.81:.93,...(skin?{skin,hair}:{})};
  return {route,design,look,role:'pedestrian',styleIndex:index,phase:0};
 });
}
export function advanceStreetWalkers(agents,time){
 for(const a of agents){
  const {x,y,z,yaw}=kingPose(a.route,time);
  Object.assign(a,{x,y,z,yaw:yaw+Math.PI});
  a.phase=(a.route.ns?-z:x)*5.4;
 }
}
