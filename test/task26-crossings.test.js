import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetPlan,trafficPose} from '../public/traffic.js';
import {createCrossingController,carsOverlap,carHitsPerson} from '../public/task26-crossings.js';
import {trioRoster,trioPose} from '../public/task21-cyber-trio.js';
import {task21Roster,advanceStreetWalkers} from '../public/task21-pedestrian-roster.js';
import {makeBlueWalkers,makeAdditionalWalkers,advanceBlockWalker} from '../public/block-walker-routes.js';
import {newCharacterRoster,advanceNewCharacter} from '../public/task21-new-characters.js';
import {createLongWalker,advanceProtectedLongWalker} from '../public/long-walker.js';
import {kingRoutes,kingPose} from '../public/king-routes.js';
const rng=()=>{let x=42;return ()=>((x=Math.imul(x,1664525)+1013904223|0)>>>0)/4294967296;};
test('vehicle footprint keeps opposing lanes separate and detects crossing collision',()=>{
 const a={x:0,z:0,yaw:0};
 assert.equal(carsOverlap(a,{x:4,z:0,yaw:Math.PI}),false);
 assert.equal(carsOverlap(a,{x:1,z:1,yaw:Math.PI/2}),true);
 assert.equal(carHitsPerson(a,{x:0,z:2}),true);
 assert.equal(carHitsPerson(a,{x:3,z:2}),false);
});
test('pedestrian stops at curb for approaching car and resumes when clear',()=>{
 const route={length:200,segments:[{a:[-100,0],dx:200,dz:0,start:0,l:200}]};
 const car={route,distance:80,speed:8};
 const c=createCrossingController([car]),a={};
 c.begin();
 const sample=t=>({x:22,z:8.56-t});
 // Put car close enough to the crossing on a valid east-west street.
 car.distance=112;c.begin();
 c.clock(a,.05,sample);
 assert.equal(a.crossingState,'waiting');assert.equal(a.motionTime??0,0);
 car.distance=170;
 for(let i=0;i<10;i++){c.begin();c.clock(a,.05,sample);}
 assert.ok(a.motionTime>0);assert.equal(a.crossingState,'crossing');
});
test('actual forty-car network and populated pedestrian routes avoid overlap for five simulated minutes',()=>{
 const cars=fleetPlan(),c=createCrossingController(cars),random=rng(),trio=trioRoster(),street=task21Roster([],random),blocks=[...makeBlueWalkers(random),...makeAdditionalWalkers(random)],newChars=newCharacterRoster([],random),long=createLongWalker(random),kings=kingRoutes().map(route=>({route}));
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
 assert.ok(waits>0);assert.ok(lowest>100,'car stalled indefinitely');
});
