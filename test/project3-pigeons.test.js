import test from 'node:test';
import assert from 'node:assert/strict';
import {park} from '../public/clay-park.js';
import {parkPigeonPlan,pigeonPose,advancePigeon,SOUTH_PER_CORNER,NORTH_PER_CORNER} from '../public/park-pigeons.js';
test('Project 3 triples the two-bird baseline at each south corner and doubles it at each north corner',()=>{
 const birds=parkPigeonPlan(park);
 assert.equal(birds.length,20);assert.equal(SOUTH_PER_CORNER,6);assert.equal(NORTH_PER_CORNER,4);
 for(const side of ['south','north'])for(const edge of ['west','east']){
  const flock=birds.filter(b=>b.side===side&&b.edge===edge);
  assert.equal(flock.length,side==='south'?6:4);
  for(const b of flock){assert.equal(b.z>park.z,side==='south');assert.equal(b.x>park.x,edge==='east');}
  for(let i=0;i<flock.length;i++)for(let j=i+1;j<flock.length;j++)assert.ok(Math.hypot(flock[i].x-flock[j].x,flock[i].z-flock[j].z)>1);
 }
});
test('walking and flight stay within the lawn and clear of the central pavilion, pond and chess mat',()=>{
 for(const b of parkPigeonPlan(park))for(let t=0;t<30;t+=.25){
  b.flight=(t%5.4);const p=pigeonPose(b,t);
  assert.ok(Math.abs(p.x-park.x)<park.width/2-.3);
  assert.ok(Math.abs(p.z-park.z)<park.depth/2-.3);
  assert.ok(Math.abs(p.z-park.z)>10);
  assert.ok(Math.abs(p.x-park.x)>7.62+.4);
  assert.ok(p.y>=0&&p.y<=1.7);
 }
});
test('nearby player triggers a short flight and the bird settles without repeated triggering',()=>{
 const b=parkPigeonPlan(park)[0];advancePigeon(b,.1,{x:b.x,z:b.z});assert.ok(b.flight>0);
 for(let t=0;t<5.5;t+=.1)advancePigeon(b,.1,{x:b.x,z:b.z});
 assert.equal(b.flight,0);assert.ok(b.cooldown>0);
});
