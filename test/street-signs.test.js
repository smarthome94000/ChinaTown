import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {COLS,ROWS,STEP_X,STEP_Z,northSouth,eastWest,GATE_COL,GATE_ROW,GRANT_ROAD_HALF,GRANT_BUILDING_EDGE} from '../public/layout.js';
import {SIGN_HEIGHT,BLADE_WIDTH,BLADE_HEIGHT,BLADE_DEPTH,intersectionSigns,allIntersectionSigns,renderStreetSigns} from '../public/street-signs.js';
test('all street name poles remain, with Grant curbside and clear of storefronts',()=>{
 const plans=allIntersectionSigns();assert.equal(plans.length,77);assert.equal(plans.length,(COLS+1)*(ROWS+1));assert.equal(SIGN_HEIGHT,7.2);
 for(const p of plans){
  assert.ok(!('signal' in p)&&!('lights' in p));
  const dx=p.pole.x-p.col*STEP_X,dz=p.pole.z+p.row*STEP_Z;
  if(p.col===GATE_COL){
   assert.ok(Math.abs(dx-GRANT_ROAD_HALF-.42)<1e-9);
   assert.ok(Math.abs(Math.abs(dz)-8.42)<1e-9);
   assert.equal(Math.sign(dz),p.row===0?-1:1);
   assert.ok(dx-.12>GRANT_ROAD_HALF);
   assert.ok(dx+BLADE_WIDTH+.12<GRANT_BUILDING_EDGE);
  }else{assert.equal(dx,8);assert.equal(dz,13);}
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
test('instanced 3D pole, blades, two-sided labels and no traffic signals',()=>{
 const scene=new T.Scene(),fake=()=>({getContext:()=>({beginPath(){},moveTo(){},lineTo(){},closePath(){},fill(){},stroke(){},fillText(){}})});
 const result=renderStreetSigns(T,scene,allIntersectionSigns(),fake);
 assert.equal(result.blades,308);assert.equal(result.faces,616);
 const count=name=>scene.getObjectByName(name).count;
 assert.equal(count('street name poles'),77);assert.equal(count('four-way street name blades'),308);
 assert.ok(scene.children.every(m=>!m.name.includes('traffic signal')));
 assert.equal(scene.children.filter(m=>m.name.startsWith('street name:')).reduce((n,m)=>n+m.count,0),616);
 assert.ok(scene.children.every(m=>m.instanceMatrix.array.every(Number.isFinite)));
});
