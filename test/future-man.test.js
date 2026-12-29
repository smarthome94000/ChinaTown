import test from 'node:test';
import assert from 'node:assert/strict';
import {futureManRoster,futureManPose,FUTURE_MAN_HEIGHT,FUTURE_MAN_SPEED,FUTURE_MAN_LOOPS} from '../public/task21-future-man.js';
import {northSouth} from '../public/layout.js';
test('nine unique Future Men at five feet nine inches',()=>{
 const a=futureManRoster([],()=>.35);
 assert.equal(a.length,9);assert.equal(new Set(a.map(x=>x.id)).size,9);
 assert.equal(FUTURE_MAN_HEIGHT,1.7526);assert.deepEqual(a.slice(0,7).map(x=>x.route.name),northSouth);
 assert.ok(a.slice(0,7).every(x=>x.route.ns));
});
test('seven shuttles stay on their north/south lines and reverse',()=>{
 for(const a of futureManRoster([],()=>.35).slice(0,7)){
  const d=(a.route.hi-a.route.lo)/a.route.speed+.65;
  const p=futureManPose(a,0),q=futureManPose(a,d),r=futureManPose(a,2*d);
  assert.equal(p.x,q.x);assert.ok(Math.abs(p.z-r.z)<1e-6);
  assert.ok(Math.abs(Math.cos(p.yaw-q.yaw)+1)<1e-5);
 }
});
test('both loops use exact street orders, close continuously and travel correct axes',()=>{
 const a=futureManRoster([],()=>.35).slice(7);
 for(let i=0;i<2;i++){
  const {loop}=a[i];assert.deepEqual(loop.segments.map(s=>s.street),FUTURE_MAN_LOOPS[i]);
  const signs=loop.segments.map(s=>[Math.sign(s.dx),Math.sign(s.dz)]);
  assert.deepEqual(signs,i===0?[[1,0],[0,-1],[-1,0],[0,1]]:[[0,-1],[1,0],[0,1],[-1,0]]);
  for(const seg of loop.segments){
   const p=futureManPose(a[i],(seg.start+seg.l/2)/FUTURE_MAN_SPEED);
   assert.equal(p.street,seg.street);assert.ok(Number.isFinite(p.x+p.y+p.z+p.yaw));assert.ok(p.frame>=0&&p.frame<5);
  }
  const p=futureManPose(a[i],0),q=futureManPose(a[i],loop.length/FUTURE_MAN_SPEED-.0001);
  assert.ok(Math.hypot(p.x-q.x,p.z-q.z)<.001);
 }
});

test('interior streets randomly select either sidewalk, boundary streets remain inward',()=>{
 const a=futureManRoster([],()=>.1),b=futureManRoster([],()=>.9);
 for(let i=1;i<6;i++){assert.ok(a[i].route.fixed<i*90);assert.ok(b[i].route.fixed>i*90);}
 assert.ok(a[0].route.fixed>0);assert.ok(b[6].route.fixed<540);
});
import {cityRoster} from '../public/task21-pedestrian-roster.js';
import {availableSidewalkSides} from '../public/king-routes.js';
test('all regular walker routes split across available sidewalks without unsafe or duplicate spawns',()=>{
 for(let seed=1;seed<=15;seed++){
  let state=seed;const rng=()=>((state=Math.imul(1664525,state)+1013904223|0)>>>0)/4294967296;
  const a=cityRoster([],rng);assert.equal(a.length,297);
  const unique=new Set();
  for(const w of a){const r=w.route,key=r.ns?r.fixed+','+-r.start:r.start+','+r.fixed;assert.ok(!unique.has(key));unique.add(key);}
  for(const name of new Set(a.map(w=>w.route.name))){
   const group=a.filter(w=>w.route.name===name);
   assert.equal(new Set(group.map(w=>w.route.fixed)).size,availableSidewalkSides(group[0].route).length);
  }
 }
});
