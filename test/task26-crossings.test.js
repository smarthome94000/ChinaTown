import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetPlan,trafficPose} from '../public/traffic.js';
import {createCrossingController,carsOverlap,carHitsPerson,NPC_GAPS_FT,priorityPedestrianCrossing,crossingKey} from '../public/task26-crossings.js';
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
test('actual 48-car network and populated pedestrian routes avoid overlap for five simulated minutes',()=>{
 const cars=fleetPlan(),c=createCrossingController(cars),random=rng(),trio=trioRoster(),street=cityRoster([],random),blocks=[...makeBlueWalkers(random),...makeAdditionalWalkers(random)],newChars=newCharacterRoster([],random),long=createLongWalker(random),kings=kingRoutes().map(route=>({route}));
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
test('Bush and Grant: twelve queued Waymos alternate with two groups of waiting pedestrians, with no collisions or deadlock',()=>{
 const route={length:1000,segments:[{a:[-100,-78],dx:1000,dz:0,start:0,l:1000}]};
 const cars=Array.from({length:12},(_,i)=>({route,distance:355-i*5.5,speed:8}));
 const c=createCrossingController(cars),peds=Array.from({length:8},()=>({}));
 const order=[],passed=new Set(),finished=new Set();let elapsed=0;
 for(let i=0;i<4000;i++){
  c.begin();
  for(let k=0;k<peds.length;k++){
   if(k>=4&&i<200)continue;
   const a=peds[k],p=c.clock(a,.05,t=>({x:276,z:Math.max(-94-(k%4)*.9,-71.44+(k%4)*1.2-t*1.5)}));
   if(p.z<-88.55&&!finished.has(a)){finished.add(a);order.push('ped'+k);}
  }
  c.advance(.05);
  for(let j=0;j<cars.length;j++){
   const car=cars[j];
   if(car.pose.x>281&&!passed.has(car)){passed.add(car);order.push('car'+j);}
   for(let k=j+1;k<cars.length;k++)assert.ok(!carsOverlap(car.pose,cars[k].pose,0));
   for(const p of c.people())assert.ok(!carHitsPerson(car.pose,p));
  }
  if(passed.size===12&&finished.size===8){elapsed=(i+1)*.05;break;}
 }
 console.log('Bush/Grant crossing order',order,'seconds',elapsed);
 assert.deepEqual(order.slice(0,10),['ped0','ped1','ped2','ped3','car0','ped4','ped5','ped6','ped7','car1']);
 assert.equal(passed.size,12);
 assert.equal(finished.size,8);
});

test('Pine and Grant: twelve queued Waymos alternate with pedestrian groups, with no collisions or deadlock',()=>{
 const route={length:1000,segments:[{a:[-100,-158],dx:1000,dz:0,start:0,l:1000}]};
 const cars=Array.from({length:12},(_,i)=>({route,distance:355-i*5.5,speed:8}));
 const c=createCrossingController(cars),peds=Array.from({length:8},()=>({}));
 const order=[],passed=new Set(),finished=new Set();let elapsed=0;
 for(let i=0;i<4000;i++){
  c.begin();
  for(let k=0;k<peds.length;k++){
   if(k>=4&&i<200)continue;
   const a=peds[k],p=c.clock(a,.05,t=>({x:276,z:Math.max(-174-(k%4)*.9,-151.44+(k%4)*1.2-t*1.5)}));
   if(p.z<-168.55&&!finished.has(a)){finished.add(a);order.push('ped'+k);}
  }
  c.advance(.05);
  for(let j=0;j<cars.length;j++){
   const car=cars[j];
   if(car.pose.x>281&&!passed.has(car)){passed.add(car);order.push('car'+j);}
   for(let k=j+1;k<cars.length;k++)assert.ok(!carsOverlap(car.pose,cars[k].pose,0));
   for(const p of c.people())assert.ok(!carHitsPerson(car.pose,p));
  }
  if(passed.size===12&&finished.size===8){elapsed=(i+1)*.05;break;}
 }
 console.log('Pine/Grant crossing order',order,'seconds',elapsed);
 assert.deepEqual(order.slice(0,10),['ped0','ped1','ped2','ped3','car0','ped4','ped5','ped6','ped7','car1']);
 assert.equal(passed.size,12);
 assert.equal(finished.size,8);
});

test('Task 21 priority applies at every main junction, alley and Commercial Street mouth',()=>{
 for(let col=0;col<=6;col++)for(let row=0;row<=10;row++)assert.equal(priorityPedestrianCrossing(col+':'+row),true);
 for(const key of ['2.6:4','2.6:5','2.6:6',304/90+':5',304/90+':6',304/90+':7','3:4.5','4:4.5'])assert.equal(priorityPedestrianCrossing(key),true);
 assert.equal(crossingKey({x:229.44,z:-394},{x:229.5,z:-394}),'2.6:5');
 assert.equal(crossingKey({x:299.44,z:-474},{x:299.5,z:-474}),304/90+':6');
 assert.equal(crossingKey({x:275.6,z:-355.44},{x:275.6,z:-355.5}),'3:4.5');
 assert.equal(crossingKey({x:350.4,z:-364.56},{x:350.4,z:-364.5}),'4:4.5');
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


test('48 distributed starts avoid Bush but retain Bush on both routes',()=>{
 const cars=fleetPlan(),controller=createCrossingController(cars);
 assert.equal(cars.length,48);
 controller.begin();controller.advance(.05);
 for(const c of cars){
  assert.ok(Math.abs(c.pose.z+80)>20);
  for(const q of cars)if(c!==q)assert.ok(Math.hypot(c.pose.x-q.pose.x,c.pose.z-q.pose.z)>20);
 }
 for(const route of new Set(cars.map(c=>c.route)))
  assert.ok(route.segments.some(s=>Math.abs(s.a[1]+80)<8&&Math.abs(s.dx)>40));
});

test('all four approaches brake, stop six feet before the paint and resume',()=>{
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const route={length:100,segments:[{a:[270-35*dx,-80-35*dz],dx:100*dx,dz:100*dz,start:0,l:100}]};
  const car={route,distance:0,speed:8},controller=createCrossingController([car]);
  let braking=false,held=0;
  for(let i=0;i<250;i++){
   controller.begin();controller.advance(.05);
   const gap=35-car.distance-(dx?4:8)-3.2-2.32;
   if(!held)assert.ok(gap>=6*.3048);
   if(car.actualSpeed>0&&car.actualSpeed<7&&!held)braking=true;
   if(!car.moved){assert.ok(braking);assert.ok(gap>=6*.3048&&gap<6*.3048+.03);held++;}
   if(car.distance>35)break;
  }
  assert.ok(held>=10&&car.distance>35);
 }
});


test('stopped followers keep stable randomized 3 to 5 foot bumper gaps',()=>{
 const route={length:100,segments:[{a:[100,-78],dx:100,dz:0,start:0,l:100}]};
 const cars=[50,38,26,14].map((distance,i)=>({distance,route,speed:i?4:0}));
 const values=[.5,0,.5,.99],ctl=createCrossingController(cars,()=>values.shift());
 for(let i=0;i<300;i++){ctl.begin();ctl.advance(.05);}
 for(let i=1;i<4;i++){
  const feet=(cars[i-1].distance-cars[i].distance-4.64)/.3048;
  assert.ok(feet>=i+1.98&&feet<=i+2.3,String(feet));
  assert.equal(cars[i].moved,0);
 }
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

test('Waverly/Clay and Commercial/Grant wait for occupied crossings, then release the queued walkers as a group',()=>{
 const cases=[
  {route:{length:100,segments:[{a:[200,-398],dx:100,dz:0,start:0,l:100}]},distance:34,
   walker:(i,t)=>({x:229.44+t,z:-393.8+i*.65})},
  {route:{length:90,segments:[{a:[360,-358],dx:-90,dz:0,start:0,l:90}]},distance:82,
   walker:(i,t)=>({x:275.7+i*.8,z:-355.44-t})}
 ];
 for(const {route,distance,walker} of cases){
  const car={route,distance,speed:0},pedestrians=[{},{},{}],controller=createCrossingController([car],()=>.5);
  controller.begin();
  for(let i=0;i<3;i++)controller.clock(pedestrians[i],.05,t=>walker(i,t));
  assert.ok(pedestrians.every(p=>p.crossingState==='waiting'));
  // Move the test vehicle out of the junction to simulate the previous turn clearing.
  car.distance=0;controller.begin();
  for(let i=0;i<3;i++)controller.clock(pedestrians[i],.05,t=>walker(i,t));
  assert.ok(pedestrians.every(p=>p.crossingState==='crossing'));
 }
});
