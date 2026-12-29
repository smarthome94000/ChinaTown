import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetPlan,waymoLaneOffset,trafficPose} from '../public/traffic.js';
import {nsRules,roadAtRow} from '../public/road-rules.js';
import {STEP_X,STEP_Z} from '../public/layout.js';
test('Task 13 lane centers counted from the driver left for all road types',()=>{
 for(const direction of ['north','south','east','west']){
  assert.equal(waymoLaneOffset({half:8,lanes:4,directions:[direction]}),-2);
  assert.equal(waymoLaneOffset({half:4,lanes:2,directions:[direction]}),-2);
 }
 assert.equal(waymoLaneOffset({half:8,lanes:4,directions:['north','south']}),2);
 assert.equal(waymoLaneOffset({half:8,lanes:4,directions:['east','west']}),2);
});
test('all straight legs of both Waymo routes follow the selected lane in world coordinates',()=>{
 const routes=[...new Set(fleetPlan().map(c=>c.route))];
 const seen=new Set();
 for(const route of routes){
  for(let i=0;i<route.legs.length;i++){
   const leg=route.legs[i],road=leg.axis==='ns'?nsRules[leg.index]:roadAtRow(leg.index);
   const seg=route.segments[17*i+16];
   const p=trafficPose(route,seg.start+seg.l*.5);
   const lateral=leg.axis==='ns'?(p.x-leg.index*STEP_X)*(leg.direction==='north'?1:-1):(p.z+leg.index*STEP_Z)*(leg.direction==='east'?1:-1);
   const expected=road.directions.length===1?-2:2;
   assert.ok(Math.abs(lateral-expected)<1e-8,leg.direction+' '+lateral);
   seen.add(road.lanes+'/'+road.directions.length);
  }
 }
 assert.deepEqual([...seen].sort(),['2/1','4/1','4/2']);
});
