import test from 'node:test';
import assert from 'node:assert/strict';
import {cityBusPlan,fleetPlan,trafficPose} from '../public/traffic.js';
import {createCrossingController,carsOverlap} from '../public/task26-crossings.js';
function seeded(){let seed=1;return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);}
test('bus waits before borrowing a lane occupied by another vehicle',()=>{
 const bus=cityBusPlan(),zone=bus.route.turnZones[1];
 bus.distance=zone.start-1;
 const p=trafficPose(bus.route,zone.start+15);
 const parked={name:'Parked test vehicle',speed:0,distance:0,route:{length:1,segments:[{a:[p.x,p.z],dx:-Math.sin(p.yaw),dz:-Math.cos(p.yaw),l:1,start:0}]}};
 const controller=createCrossingController([bus,parked],seeded());
 for(let i=0;i<100;i++){controller.begin();controller.advance(.05);}
 assert.ok(bus.distance<zone.start);
 assert.equal(bus.actualSpeed,0);
 assert.ok(!carsOverlap(bus.pose,parked.pose,0));
});
test('bus plus 48 Waymos complete a five-minute no-pedestrian simulation',()=>{
 const bus=cityBusPlan(),cars=[...fleetPlan(),bus],controller=createCrossingController(cars,seeded());
 let moved=0;const gaps=new Set();
 for(let i=0;i<6000;i++){
  controller.begin();controller.advance(.05);moved+=bus.moved;gaps.add(bus.stopGap);
  assert.ok(cars.every(c=>c===bus||!carsOverlap(c.pose,bus.pose,0)));
 }
 assert.ok(moved>bus.route.length);
 assert.ok(gaps.size>1);
 assert.ok([...gaps].every(x=>x>=8*.3048&&x<=10*.3048));
});
