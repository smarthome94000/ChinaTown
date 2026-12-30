import test from 'node:test';
import assert from 'node:assert/strict';
import {cityBusPlan,cityBusFleetPlan,cityBusRoute,fleetPlan,trafficPose} from '../public/traffic.js';
import {inRoad} from '../public/task26-crossings.js';
test('two buses share the outer right-lane clockwise circuit',()=>{
 const bus=cityBusPlan();
 assert.deepEqual(bus.route.legs.map(x=>[x.name,x.direction,x.laneOffset]),[
  ['Sacramento St','west',2],['Mason St','north',6],['Clay St','east',2],['Sansome St','south',6]]);
 const p=trafficPose(bus.route,bus.distance);
 assert.ok(Math.abs(p.z+322)<.01);
 assert.ok(Math.sin(p.yaw)>.99);
 assert.equal(fleetPlan().length,48);
 const buses=cityBusFleetPlan();assert.equal(buses.length,2);assert.ok(Math.abs(buses[1].distance-buses[0].distance-bus.route.length/2)<1e-8);
 const opposite=trafficPose(buses[1].route,buses[1].distance);assert.ok(Math.abs(opposite.z+398)<.01);assert.ok(Math.sin(opposite.yaw)<-.99);
});
test('sampled bus footprint remains within roads at all four bends',()=>{
 const route=cityBusRoute(),bus=cityBusPlan();
 for(let d=0;d<route.length;d+=.1){
  const p=trafficPose(route,d),s=Math.sin(p.yaw),c=Math.cos(p.yaw);
  for(let l=-bus.halfLength;l<=bus.halfLength+.0001;l+=bus.halfLength/10)
   for(const w of [-bus.halfWidth,0,bus.halfWidth])
    assert.ok(inRoad({x:p.x+l*s+w*c,z:p.z+l*c-w*s},0),'footprint outside road at '+d);
 }
 assert.deepEqual(trafficPose(route,0),trafficPose(route,route.length));
});
test('each turn borrows a lane then rejoins the rightmost straight',()=>{
 const route=cityBusRoute();
 assert.equal(route.turnZones.length,4);
 for(const z of route.turnZones){
  assert.ok(z.end-z.start>50);
  const start=trafficPose(route,z.start);
  const borrowed=trafficPose(route,z.start+20);
  assert.ok(Math.abs(start.x-borrowed.x)>2&&Math.abs(start.z-borrowed.z)>2);
 }
});
