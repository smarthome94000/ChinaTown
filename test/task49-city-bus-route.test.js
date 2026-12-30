import test from 'node:test';
import assert from 'node:assert/strict';
import {cityBusPlan,cityBusFleetPlan,cityBusRoute,cityBusLoopRoute,fleetPlan,trafficPose} from '../public/traffic.js';
import {inRoad} from '../public/task26-crossings.js';
test('four standard buses evenly spaced on Sacramento west and Clay east',()=>{
 const buses=cityBusFleetPlan();assert.equal(buses.length,4);assert.equal(fleetPlan().length,48);
 const route=cityBusLoopRoute();assert.deepEqual(route.legs.map(x=>[x.name,x.direction,x.laneOffset]),[['Sacramento St','west',2],['Clay St','east',2]]);
 assert.deepEqual(buses.map(b=>b.distance),[115,385,655,925]);
 assert.deepEqual(buses.map(b=>trafficPose(b.route,b.distance).z),[-322,-322,-398,-398]);
 for(const b of buses){assert.deepEqual(b.route.turnZones,[]);assert.equal(b.passengerStops.length,2);}
 for(const end of route.warpPoints){const a=trafficPose(route,end-.001),b=trafficPose(route,end);assert.ok(Math.abs(a.x-b.x)<.002);assert.equal(Math.abs(a.z-b.z),76);}
});
test('full bus footprint remains within roads on both straight legs',()=>{
 for(const bus of cityBusFleetPlan())for(let d=0;d<bus.route.length;d+=.25){
  const p=trafficPose(bus.route,d),s=Math.sin(p.yaw),c=Math.cos(p.yaw);
  for(let l=-bus.halfLength;l<=bus.halfLength+.0001;l+=bus.halfLength/5)
   for(const w of [-bus.halfWidth,0,bus.halfWidth])
    assert.ok(inRoad({x:p.x+l*s+w*c,z:p.z+l*c-w*s},0),'footprint outside road at '+d);
 }
});
test('terminal reversal keeps the same lane and location, changing heading by 180 degrees',()=>{
 for(const i of [0,1]){
  const route=cityBusRoute(i);assert.deepEqual(route.warpPoints,[540,1080]);assert.equal(route.warpPause,.8);
  for(const end of route.warpPoints){
   const before=trafficPose(route,end-.001),after=trafficPose(route,end);
   assert.ok(Math.abs(before.x-after.x)<.002);assert.equal(before.z,after.z);
   assert.ok(Math.cos(before.yaw-after.yaw)<-.99);
   assert.ok(after.x===0||after.x===540);
  }
 }
});
