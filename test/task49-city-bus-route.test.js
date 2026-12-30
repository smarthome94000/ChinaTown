import test from 'node:test';
import assert from 'node:assert/strict';
import {cityBusPlan,cityBusFleetPlan,cityBusRoute,fleetPlan,trafficPose} from '../public/traffic.js';
import {inRoad} from '../public/task26-crossings.js';
test('both buses alternate legal Sacramento westbound and Clay eastbound legs',()=>{
 const buses=cityBusFleetPlan();assert.equal(buses.length,2);assert.equal(fleetPlan().length,48);
 assert.deepEqual(buses.map(b=>b.route.legs.map(x=>[x.name,x.direction,x.laneOffset])),[
  [['Sacramento St','west',2],['Clay St','east',2]],
  [['Clay St','east',2],['Sacramento St','west',2]]]);
 assert.ok(Math.abs(trafficPose(buses[0].route,buses[0].distance).z+322)<.01);
 assert.ok(Math.abs(trafficPose(buses[1].route,buses[1].distance).z+398)<.01);
 for(const b of buses){assert.deepEqual(b.route.turnZones,[]);assert.deepEqual(b.passengerStops,[240,780]);assert.equal(b.route.transferWarp,true);}
});
test('full bus footprint remains within roads on both straight legs',()=>{
 for(const bus of cityBusFleetPlan())for(let d=0;d<bus.route.length;d+=.25){
  const p=trafficPose(bus.route,d),s=Math.sin(p.yaw),c=Math.cos(p.yaw);
  for(let l=-bus.halfLength;l<=bus.halfLength+.0001;l+=bus.halfLength/5)
   for(const w of [-bus.halfWidth,0,bus.halfWidth])
    assert.ok(inRoad({x:p.x+l*s+w*c,z:p.z+l*c-w*s},0),'footprint outside road at '+d);
 }
});
test('terminal transfer changes streets and heading without driving against traffic',()=>{
 for(const i of [0,1]){
  const route=cityBusRoute(i);assert.deepEqual(route.warpPoints,[540,1080]);assert.equal(route.warpPause,.8);
  for(const end of route.warpPoints){
   const before=trafficPose(route,end-.001),after=trafficPose(route,end);
   assert.ok(Math.abs(before.x-after.x)<.002);assert.ok(Math.abs(before.z-after.z)>70);
   assert.ok(Math.cos(before.yaw-after.yaw)<-.99);
   assert.ok(after.x===0||after.x===540);
  }
 }
});
