import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetPlan,trafficPose} from '../public/traffic.js';
import {createCrossingController,carsOverlap,carHitsPerson,NPC_GAPS_FT} from '../public/task26-crossings.js';
import {trioRoster,trioPose} from '../public/task21-cyber-trio.js';
import {cityRoster,advanceStreetWalkers} from '../public/task21-pedestrian-roster.js';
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
 const cars=fleetPlan(),c=createCrossingController(cars),random=rng(),trio=trioRoster([],true),street=cityRoster([],random),blocks=[...makeBlueWalkers(random),...makeAdditionalWalkers(random)],newChars=newCharacterRoster([],random,true),long=createLongWalker(random,shift(false)),kings=kingRoutes().map(route=>({route:lane(route)}));
 for(const a of blocks){a.fixed=laneCoordinate(a.fixed,a.axis==='z');advanceBlockWalker(a,0);}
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
test('Bush and Grant: twelve queued Waymos alternate with waiting pedestrians, with no collisions or deadlock',()=>{
 const route={length:1000,segments:[{a:[-100,-78],dx:1000,dz:0,start:0,l:1000}]};
 const cars=Array.from({length:12},(_,i)=>({route,distance:355-i*5.5,speed:8}));
 const c=createCrossingController(cars),peds=Array.from({length:4},()=>({}));
 const order=[],passed=new Set(),finished=new Set();let elapsed=0;
 for(let i=0;i<4000;i++){
  c.begin();
  for(let k=0;k<peds.length;k++){
   const a=peds[k],p=c.clock(a,.05,t=>({x:276,z:Math.max(-94-k*.9,-71.44+k*1.2-t*1.5)}));
   if(p.z<-88.55&&!finished.has(a)){finished.add(a);order.push('ped'+k);}
  }
  c.advance(.05);
  for(let j=0;j<cars.length;j++){
   const car=cars[j];
   if(car.pose.x>281&&!passed.has(car)){passed.add(car);order.push('car'+j);}
   for(let k=j+1;k<cars.length;k++)assert.ok(!carsOverlap(car.pose,cars[k].pose,0));
   for(const p of c.people())assert.ok(!carHitsPerson(car.pose,p));
  }
  if(passed.size===12&&finished.size===4){elapsed=(i+1)*.05;break;}
 }
 console.log('Bush/Grant crossing order',order,'seconds',elapsed);
 assert.deepEqual(order.slice(0,8),['ped0','car0','ped1','car1','ped2','car2','ped3','car3']);
 assert.equal(passed.size,12);
 assert.equal(finished.size,4);
});

test('NPC queue uses eight stable randomized 2–3 ft spacing variants along the approach',()=>{
 assert.equal(NPC_GAPS_FT.length,8);
 const rnd=()=>.55; // 2.5 feet
 const route={length:1000,segments:[{a:[-100,-78],dx:1000,dz:0,start:0,l:1000}]};
 const car={route,distance:370,speed:0}; // occupied crosswalk
 const c=createCrossingController([car],rnd),peds=Array.from({length:5},()=>({}));
 let positions;
 for(let i=0;i<200;i++){
  c.begin();
  positions=peds.map((a,k)=>c.clock(a,.05,t=>({x:276,z:-71.44+k*1.3-t*1.1})));
  c.advance(.05);
 }
 for(let i=1;i<positions.length;i++){
  const gap=positions[i].z-positions[i-1].z;
  assert.ok(gap>=2.5*.3048-1e-6&&gap<=2.5*.3048+.056,'queue gap '+gap);
 }
 assert.ok(peds.every(a=>a.crossingState==='waiting'));
});

import {inRoad} from '../public/task26-crossings.js';
test('Year One Pedestrians has 366 walkers and fresh regular sidewalk starts',()=>{
 const random=rng();
 const count=makeBlueWalkers().length+makeAdditionalWalkers().length+kingRoutes().length+
  trioRoster().filter(a=>a.spec.walk).length+newCharacterRoster().filter(a=>a.kind==='Baby Number Three').length+2; // Jedi and cobalt
 const starts=new Set();
 for(let run=0;run<20;run++){
  const crowd=cityRoster([],random);
  assert.equal(crowd.length+count,366);
  advanceStreetWalkers(crowd,0);
  assert.equal(crowd.filter(a=>inRoad(a)).length,0);
  const positions=crowd.map(a=>[a.x,a.z].join(','));
  assert.equal(new Set(positions).size,crowd.length);
  starts.add(positions.join('|'));
 }
 assert.equal(starts.size,20);
});


import {lane,laneCoordinate,shift} from '../public/walking-lanes.js';
test('wallward pairs on narrow, wide and Commercial sidewalks leave a foot between estimated shoulders',()=>{
 for(const [center,ns,half] of [[270,true,4],[180,true,8],[-80,false,8],[-360,false,4]]){
  for(const side of [-1,1]){
   const mid=half+(half===4?2:3.5),fixed=center+side*mid;
   const [adult,kid]=[false,true].map(child=>side*(laneCoordinate(fixed,ns,child)-center));
   assert.ok(adult>half+.55&&kid<2*mid-half-.55);
   assert.ok(Math.abs((adult+kid)/2-mid-.3048)<1e-8);
   assert.ok(Math.abs(kid-adult-.4-.3048)<1e-8);
  }
 }
});

test('Grant crossings allow opposing walkers together on the clear sides of Bush and Broadway',()=>{
 for(const [z,free] of [[-68.5,true],[-91.5,false],[-731.5,true],[-708.5,false]]){
  const cars=fleetPlan(),ctl=createCrossingController(cars);
  ctl.begin();
  const cross=side=>ctl.allow({},{x:270+side*4.56,z},{x:270+side*4.51,z});
  const a=cross(-1),b=cross(1);
  assert.equal(a&&b,free,'z='+z);
 }
});
test('parallel car inside junction does not block either direction or acquire a pedestrian hold',()=>{
 const route={length:500,segments:[{a:[0,-78],dx:500,dz:0,start:0,l:500}]};
 const car={route,distance:270,speed:8},ctl=createCrossingController([car]);
 const walkers=[{},{}];
 for(let i=0;i<160;i++){
  ctl.begin();
  walkers.forEach((a,k)=>ctl.clock(a,.05,t=>({x:270+(k?1:-1)*(4.56-t*1.5),z:-68.5})));
  ctl.advance(.05);
  assert.ok(car.moved>0);
 }
 for(const a of walkers)assert.ok(a.motionTime>7.99);
});
