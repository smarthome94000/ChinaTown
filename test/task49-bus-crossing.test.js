import test from 'node:test';
import assert from 'node:assert/strict';
import {cityBusPlan,cityBusFleetPlan,fleetPlan,trafficPose} from '../public/traffic.js';
import {createCrossingController,carsOverlap} from '../public/task26-crossings.js';
function seeded(){let seed=1;return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);}
test('bus disappears at the terminal, holds its safety footprint, then transfers to the other street in its legal direction',()=>{
 const bus=cityBusPlan();bus.distance=bus.route.warpPoints[0]-.5;bus.passengerStops=[];
 const controller=createCrossingController([bus],seeded());let hidden=0,seen=false;
 for(let i=0;i<80;i++){
  controller.begin();controller.advance(.05);
  if(bus.warpTargetDistance!=null){seen=true;hidden++;assert.ok(bus.pose.x<.002);assert.ok(Math.abs(bus.pose.z+322)<.01);assert.equal(bus.actualSpeed,0);assert.ok(Math.sin(bus.pose.yaw)>.99);}
 }
 assert.ok(seen&&hidden>=15);assert.ok(bus.pose.x>0&&bus.actualSpeed>0);assert.ok(Math.abs(bus.pose.z+398)<.01);assert.ok(Math.sin(bus.pose.yaw)<-.99);
});
test('two buses plus 48 Waymos complete a five-minute no-pedestrian simulation',()=>{
 const buses=cityBusFleetPlan(),bus=buses[0],cars=[...fleetPlan(),...buses],controller=createCrossingController(cars,seeded());
 let moved=0,secondMoved=0;const gaps=new Set();
 for(let i=0;i<6000;i++){
  controller.begin();controller.advance(.05);moved+=bus.moved;secondMoved+=buses[1].moved;gaps.add(bus.stopGap);
  for(const b of buses)assert.ok(cars.every(c=>c===b||!carsOverlap(c.pose,b.pose,0)));
 }
 assert.ok(moved>bus.route.length/2);assert.ok(secondMoved>bus.route.length/2);
 assert.ok(gaps.size>1);
 assert.ok([...gaps].every(x=>x>=8*.3048&&x<=10*.3048));
});
test('bus brakes and holds its stable 8–10 foot bumper gap on a straight crossing',()=>{
 for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const route={length:100,segments:[{a:[270-35*dx,-80-35*dz],dx:100*dx,dz:100*dz,start:0,l:100}]};
  const bus={kind:'bus',route,distance:0,speed:5.2,halfLength:6.1,halfWidth:1.275};
  const controller=createCrossingController([bus],()=>.5);
  let held=0,braking=false;
  for(let i=0;i<500;i++){
   controller.begin();controller.advance(.05);
   const clearance=35-bus.distance-(dx?4:8)-3.2-bus.halfLength;
   if(!held&&bus.actualSpeed<5.1&&bus.actualSpeed>0&&clearance>bus.stopGap+3)braking=true;
   if(!bus.moved){assert.ok(braking);assert.ok(clearance>=8*.3048&&clearance<=10*.3048);assert.equal(bus.stopGap,9*.3048);held++;}
   if(bus.distance>35)break;
  }
  assert.ok(held>=10&&bus.distance>35);
 }
});
