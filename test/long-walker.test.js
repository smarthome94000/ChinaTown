import test from 'node:test';
import assert from 'node:assert/strict';
import {WAYMO_WAYPOINTS} from '../public/traffic.js';
import {CITY_WIDTH,CITY_DEPTH} from '../public/layout.js';
import {createLongWalker,walkerPose,advanceLongWalker,longWalkerRoute,BLUE_WALKER_POSES} from '../public/long-walker.js';
test('one independent walker follows every long-route street and loops continuously',()=>{
 const route=longWalkerRoute();
 assert.equal(route.points.length,WAYMO_WAYPOINTS.length);
 assert.equal(route.segments.length,WAYMO_WAYPOINTS.length);
 for(const s of route.segments){
  assert.ok((s.dx===0)!==(s.dz===0));
  assert.ok(s.l>0);
  assert.ok(s.a.x>0&&s.a.x<CITY_WIDTH&&s.a.z<0&&s.a.z>-CITY_DEPTH);
 }
 const walker=createLongWalker(()=>.37);
 assert.equal(walker.name,'Blue Boy One');
 const start=walkerPose(walker);
 for(let i=0;i<5;i++)advanceLongWalker(walker,route.length/walker.speed/5);
 const end=walkerPose(walker);
 assert.ok(Math.hypot(start.x-end.x,start.z-end.z)<1e-7);
});
test('random restart and all five movement stances',()=>{
 const a=createLongWalker(()=>.1),b=createLongWalker(()=>.9);
 assert.notEqual(a.distance,b.distance);
 a.walkDistance=0;
 const frames=new Set([walkerPose(a).frame]);
 for(let i=0;i<50;i++)frames.add(advanceLongWalker(a,.024).frame);
 assert.deepEqual([...frames].sort(),Array.from({length:BLUE_WALKER_POSES},(_,i)=>i));
});