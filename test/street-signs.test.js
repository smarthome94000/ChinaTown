import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {ewRules,nsRules,grantSidewalkSegments} from '../public/road-rules.js';
import {COLS,ROWS,STEP_X,STEP_Z,northSouth,eastWest,GATE_COL,GATE_ROW} from '../public/layout.js';
import {SIGN_HEIGHT,BLADE_WIDTH,BLADE_HEIGHT,BLADE_DEPTH,intersectionSigns,allIntersectionSigns,renderStreetSigns} from '../public/street-signs.js';
test('all 77 street name poles stand one foot inside their sidewalk and one foot taller',()=>{
 const plans=allIntersectionSigns();assert.equal(plans.length,77);assert.equal(plans.length,(COLS+1)*(ROWS+1));assert.ok(Math.abs(SIGN_HEIGHT-7.5048)<1e-10);
 for(const p of plans){
  assert.ok(!('signal' in p)&&!('lights' in p));
  const dx=p.pole.x-p.col*STEP_X,dz=p.pole.z+p.row*STEP_Z,r=.12;
  const curb=p.col===GATE_COL&&p.row===0?8:nsRules[p.col].half;
  assert.ok(Math.abs(dx-curb-.3048)<1e-10);assert.ok(dx-r>=nsRules[p.col].half);
  if(p.col===COLS){
   const block=p.row===0?0:p.row-1;const center=-block*STEP_Z-40;
   assert.ok(Math.abs(p.pole.z-center)+r<=32);
   assert.ok(dx+r<=15);
  }else if(p.col===GATE_COL&&p.row>0){
   assert.ok(dx+r<=8);assert.ok(grantSidewalkSegments(p.row-1,1).some(([lo,hi])=>p.pole.z-r>=lo&&p.pole.z+r<=hi));
  }else{
   assert.ok(dx-r>=8&&dx+r<=15);assert.ok(dz-r>=ewRules[p.row].half);
   assert.ok(dz+r<=15);
  }
 }
});
test('four blades point correctly and show the correct street on each side',()=>{
 for(const p of allIntersectionSigns()){
  assert.equal(p.blades.length,4);assert.equal(p.pole.height,SIGN_HEIGHT);
  p.blades.forEach((b,i)=>{assert.ok(Math.abs(b.y-([5.75,5.75,6.55,6.55][i]+.3048))<1e-10);assert.ok(b.faces.every(f=>f.y===b.y));});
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
 const poles=scene.getObjectByName('street name poles'),collars=scene.getObjectByName('street sign collars');
 const m=new T.Matrix4(),v=new T.Vector3();
 for(let i=0;i<77;i++){poles.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(Math.abs(v.y-SIGN_HEIGHT/2)<1e-6);for(let j=0;j<4;j++){collars.getMatrixAt(i*4+j,m);v.setFromMatrixPosition(m);assert.ok(Math.abs(v.y-([5.75,6.55,6.95,7.12][j]+.3048))<1e-6);}}
 assert.ok(Math.abs(poles.geometry.parameters.height-SIGN_HEIGHT)<1e-10);
 assert.equal(count('street name poles'),77);assert.equal(count('four-way street name blades'),308);
 assert.ok(scene.children.every(m=>!m.name.includes('traffic signal')));
 assert.equal(scene.children.filter(m=>m.name.startsWith('street name:')).reduce((n,m)=>n+m.count,0),616);
 assert.ok(scene.children.every(m=>m.instanceMatrix.array.every(Number.isFinite)));
});
