import test from 'node:test';
import assert from 'node:assert/strict';
import {articulatedBusFleetPlan,articulatedBusRoute,cityBusFleetPlan,fleetPlan,trafficPose} from '../public/traffic.js';
import {createCrossingController,carsOverlap,inRoad} from '../public/task26-crossings.js';
test('six evenly spaced articulated buses travel Kearny north and Stockton south',()=>{
 const fleet=articulatedBusFleetPlan(),r=articulatedBusRoute();
 assert.equal(fleet.length,6);assert.equal(cityBusFleetPlan().length,2);assert.deepEqual(r.warpPoints,[800,1600]);
 assert.deepEqual(r.legs.map(s=>[s.name,s.direction]),[['Kearny St','north'],['Stockton St','south']]);
 for(let i=0;i<6;i++){const bus=fleet[i],p=trafficPose(r,bus.distance);assert.equal(bus.halfLength,9.45);assert.ok(Math.abs(bus.distance-(i+.5)*r.length/6)<1e-8);assert.equal(p.x,i<3?366:174);}
 for(const end of r.warpPoints){const a=trafficPose(r,end-.001),b=trafficPose(r,end);assert.ok(Math.abs(a.z-b.z)<.002);assert.ok(Math.abs(a.x-b.x)>100);}
});
test('long bus body stays in the dedicated lanes for both full legs',()=>{
 const bus=articulatedBusFleetPlan()[0];
 for(let d=0;d<bus.route.length;d+=.5){const p=trafficPose(bus.route,d),s=Math.sin(p.yaw),c=Math.cos(p.yaw);for(const l of [-bus.halfLength,0,bus.halfLength])for(const w of [-bus.halfWidth,bus.halfWidth])assert.ok(inRoad({x:p.x+l*s+w*c,z:p.z+l*c-w*s},0));}
});
test('a blocked destination prevents visible warp until it clears',()=>{
 const bus=articulatedBusFleetPlan()[0];bus.distance=799.5;bus.passengerStops=[];
 const parked={name:'Test vehicle',speed:0,distance:0,route:{length:2,segments:[{a:[174,-800],dx:0,dz:2,l:2,start:0}]}};
 const c=createCrossingController([bus,parked],()=>.5);
 for(let i=0;i<80;i++){c.begin();c.advance(.05);}
 assert.equal(bus.warpTargetDistance,800);assert.equal(bus.pose.x,366);assert.equal(bus.actualSpeed,0);
 parked.route.segments[0].a=[174,-765];
 for(let i=0;i<40;i++){c.begin();c.advance(.05);}
 assert.equal(bus.warpTargetDistance,null);assert.equal(bus.pose.x,174);assert.ok(bus.pose.z>-800);
 assert.ok(!carsOverlap(bus.pose,parked.pose,0));
});
test('eight buses and 48 Waymos have no bus overlaps over five minutes',()=>{
 const buses=[...cityBusFleetPlan(),...articulatedBusFleetPlan()],cars=[...fleetPlan(),...buses];let seed=42;
 const c=createCrossingController(cars,()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32),moved=buses.map(()=>0);
 let transfers=0,old=buses.map(()=>false);
 for(let i=0;i<6000;i++){
  c.begin();c.advance(.05);
  for(let j=0;j<buses.length;j++){const b=buses[j];moved[j]+=b.moved;const hidden=b.warpTargetDistance!=null;if(hidden&&!old[j])transfers++;old[j]=hidden;for(const other of cars)if(b!==other)assert.ok(!carsOverlap(b.pose,other.pose,0),'bus overlap '+i+' '+b.name+' '+other.name);}
 }
 assert.ok(transfers>=6);assert.ok(moved.every(x=>x>350),JSON.stringify(moved));
});
