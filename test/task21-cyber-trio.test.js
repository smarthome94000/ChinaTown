import test from 'node:test';
import assert from 'node:assert/strict';
import {TRIO,trioRoster,trioPose,trioLoop,trioView,LOOP_STREETS} from '../public/task21-cyber-trio.js';
import {northSouth,STEP_X,STEP_Z} from '../public/layout.js';
import {nsRules} from '../public/road-rules.js';
test('Task 21 adds exactly 24, eight of each, one per north-south street and one loop',()=>{
 const roster=trioRoster();assert.equal(roster.length,24);assert.equal(new Set(roster.map(a=>a.id)).size,24);
 for(const spec of TRIO){const group=roster.filter(a=>a.spec.id===spec.id);assert.equal(group.length,8);assert.deepEqual(group.filter(a=>a.route).map(a=>a.route.name),northSouth);assert.equal(group.filter(a=>a.loop).length,1);}
 assert.deepEqual(TRIO.map(a=>a.height),[69*.0254,69*.0254,65*.0254]);
});
test('north-south routes remain outside road lanes and traverse both directions',()=>{
 for(const a of trioRoster().filter(a=>a.route)){
  const col=northSouth.indexOf(a.route.name),half=nsRules[col].half;
  assert.ok(Math.abs(a.route.fixed-col*STEP_X)>half);
  let min=Infinity,max=-Infinity;
  for(let t=0;t<1800;t+=2){const p=trioPose(a,t);assert.ok([p.x,p.y,p.z,p.yaw,p.frame].every(Number.isFinite));assert.equal(p.x,a.route.fixed);min=Math.min(min,p.z);max=Math.max(max,p.z);}
  assert.ok(max-min>700);
 }
});
test('loop follows exact street order and repeats with staggered phases',()=>{
 const loop=trioLoop();assert.deepEqual(loop.segments.map(s=>s.street),LOOP_STREETS);
 assert.deepEqual(loop.segments.map(s=>[Math.sign(s.dx),Math.sign(s.dz)]),[[-1,0],[0,-1],[1,0],[0,1]]);
 const a=trioRoster().filter(a=>a.loop);assert.equal(new Set(a.map(q=>q.start)).size,3);
 for(const agent of a){const p=trioPose(agent,0),q=trioPose(agent,loop.length/1.35);assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<1e-8);}
});
test('atlas viewing index stays valid through all angles',()=>{for(let a=-Math.PI;a<=Math.PI;a+=.01)for(const flip of [true,false])assert.ok(Number.isInteger(trioView(a,flip))&&trioView(a,flip)>=0&&trioView(a,flip)<8);});
