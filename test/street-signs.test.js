import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {COLS,ROWS,STEP_X,STEP_Z,northSouth,eastWest,GATE_COL,GATE_ROW} from '../public/layout.js';
import {SIGN_HEIGHT,SIGNAL_HEIGHT,BLADE_HEIGHT,BLADE_DEPTH,intersectionSigns,allIntersectionSigns,renderStreetSigns} from '../public/street-signs.js';
test('every intersection has independent left name pole and three-lens signal',()=>{
 const plans=allIntersectionSigns();assert.equal(plans.length,77);assert.equal(plans.length,(COLS+1)*(ROWS+1));assert.equal(SIGN_HEIGHT,2*SIGNAL_HEIGHT);
 for(const p of plans){
  assert.ok(p.pole.x<p.signal.x);assert.ok(Math.hypot(p.pole.x-p.signal.x,p.pole.z-p.signal.z)>3);
  assert.ok(p.pole.x-p.col*STEP_X>7);assert.ok(p.pole.z+p.row*STEP_Z>10);
  assert.equal(p.lights.length,3);assert.equal(new Set(p.lights.map(l=>l.color)).size,3);
  assert.ok(p.lights.every((l,i)=>i===0||l.y<p.lights[i-1].y));
  assert.ok(p.blades.every(b=>b.y-BLADE_HEIGHT/2>SIGNAL_HEIGHT+.4));
 }
});
test('four blades point correctly and show the correct street on each side',()=>{
 for(const p of allIntersectionSigns()){
  assert.equal(p.blades.length,4);
  assert.deepEqual(p.blades.map(b=>b.name),[eastWest[p.row],eastWest[p.row],northSouth[p.col],northSouth[p.col]]);
  assert.ok(p.blades[0].x>p.pole.x&&p.blades[1].x<p.pole.x&&p.blades[2].z<p.pole.z&&p.blades[3].z>p.pole.z);
  for(const b of p.blades){const [f,r]=b.faces;assert.equal(f.name,b.name);assert.equal(r.name,b.name);assert.equal(f.tip,'right');assert.equal(r.tip,'left');assert.ok(Math.abs(r.rotation-f.rotation-Math.PI)<1e-10);assert.ok(Math.hypot(f.x-r.x,f.z-r.z)>BLADE_DEPTH);}
 }
 assert.deepEqual(intersectionSigns(GATE_COL,GATE_ROW).blades.map(b=>b.name),['Bush St','Bush St','Grant Ave','Grant Ave']);
});
test('instanced 3D pole, blades, two-sided labels and separate signal batches',()=>{
 const scene=new T.Scene(),fake=()=>({getContext:()=>({beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},fillText(){}})});
 const result=renderStreetSigns(T,scene,allIntersectionSigns(),fake);
 assert.equal(result.blades,308);assert.equal(result.faces,616);
 const count=name=>scene.getObjectByName(name).count;
 assert.equal(count('street name poles'),77);assert.equal(count('separate traffic signal poles'),77);assert.equal(count('four-way street name blades'),308);
 for(const color of ['red','amber','green'])assert.equal(count('traffic signal '+color),77);
 assert.equal(scene.children.filter(m=>m.name.startsWith('street name:')).reduce((n,m)=>n+m.count,0),616);
 assert.ok(scene.children.every(m=>m.instanceMatrix.array.every(Number.isFinite)));
});
