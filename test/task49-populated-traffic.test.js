import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetPlan,cityBusFleetPlan,articulatedBusFleetPlan,trafficPose} from '../public/traffic.js';
import {createCrossingController,carsOverlap,carHitsPerson,NPC_GAPS_FT,priorityPedestrianCrossing} from '../public/task26-crossings.js';
import {trioRoster,trioPose} from '../public/task21-cyber-trio.js';
import {cityRoster,advanceStreetWalkers} from '../public/task21-pedestrian-roster.js';
import {makeBlueWalkers,makeAdditionalWalkers,advanceBlockWalker} from '../public/block-walker-routes.js';
import {newCharacterRoster,advanceNewCharacter} from '../public/task21-new-characters.js';
import {createLongWalker,advanceProtectedLongWalker} from '../public/long-walker.js';
import {kingRoutes,kingPose} from '../public/king-routes.js';
const rng=()=>{let x=42;return ()=>((x=Math.imul(x,1664525)+1013904223|0)>>>0)/4294967296;};
test('Task 49 eight buses plus 48-car network and populated pedestrian routes avoid overlap for five simulated minutes',()=>{
 const cars=[...fleetPlan(),...cityBusFleetPlan(),...articulatedBusFleetPlan()],c=createCrossingController(cars,rng()),random=rng(),trio=trioRoster(),street=cityRoster([],random),blocks=[...makeBlueWalkers(random),...makeAdditionalWalkers(random)],newChars=newCharacterRoster([],random),long=createLongWalker(random),kings=kingRoutes().map(route=>({route}));
 let waits=0,total=0,lowest=Infinity;const moved=cars.map(()=>0);
 for(let i=0;i<6000;i++){
  c.begin();
  advanceStreetWalkers(street,i*.05,c,.05);
  for(const a of trio)c.clock(a,.05,t=>trioPose(a,t));
  for(const a of blocks)c.mutable(a,.05,advanceBlockWalker);
  for(const a of newChars)if(a.long)advanceProtectedLongWalker(a.walker,.05,c);else c.clock(a,.05,t=>advanceNewCharacter(a,t,0));
  for(const a of kings)c.clock(a,.05,t=>kingPose(a.route,t));
  advanceProtectedLongWalker(long,.05,c);
  c.advance(.05);
  for(let j=0;j<cars.length;j++){
   moved[j]+=cars[j].moved;total+=cars[j].moved;
   for(let k=j+1;k<cars.length;k++){if(carsOverlap(cars[j].pose,cars[k].pose,0))assert.fail('car collision '+i+' '+j+' '+k);};
   for(const p of c.people()){if(carHitsPerson(cars[j].pose,p))assert.fail('pedestrian collision '+i+' '+j+' '+JSON.stringify(p));};
  }
  waits+=street.filter(a=>a.crossingState==='waiting').length+trio.filter(a=>a.crossingState==='waiting').length;
 }
 lowest=Math.min(...moved);console.log({waits,total,lowest});
 assert.ok(waits>0);assert.ok(lowest>100,'car stalled indefinitely');for(const d of moved.slice(-8))assert.ok(d>350,'bus stalled indefinitely');
});
