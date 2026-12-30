import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {pyramidPark,inPyramidPark,benchPositions,pyramidPigeonPlan,buildPyramidPark} from '../public/transamerica-park.js';
import {PYRAMID} from '../public/transamerica-pyramid.js';
test('park stays between tower and Sansome sidewalk; no tower footprint overlap',()=>{
 const p=pyramidPark;
 assert.ok(p.x-p.width/2>PYRAMID.x+PYRAMID.base/2);
 assert.equal(p.x+p.width/2,525);
 assert.equal(p.z-p.depth/2,-469);assert.equal(p.z+p.depth/2,-411);
});
test('park supplies four benches, climbing gym and twenty scattered animated pigeons',()=>{
 const scene=new T.Scene(),colliders=[],p=buildPyramidPark(T,scene,(...r)=>colliders.push(r));
 assert.equal(p.root.children.filter(x=>x.name==='Park bench').length,4);
 assert.equal(p.gym.name,'Children climbing gym and slide');
 assert.equal(p.pigeons.birds.length,20);
 assert.equal(new Set(p.pigeons.birds.map(b=>b.x+','+b.z)).size,20);
 for(const b of pyramidPigeonPlan())assert.ok(inPyramidPark(b.x,b.z));
 for(const [x,z] of benchPositions)assert.ok(inPyramidPark(x,z));
 assert.equal(colliders.length,7);
 p.pigeons.update(.1,null,false);assert.equal(p.pigeons.mesh.count,220);
});
