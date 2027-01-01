import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {PYRAMID,buildTransamericaPyramid} from '../public/transamerica-pyramid.js';
import {LASER_FLOOR,LASER_LENGTH,LASER_COLORS,laserWindowPlan} from '../public/transamerica-lasers.js';
test('four north and four south lasers occupy the second window row, with matched colors and equal spacing',()=>{
 const scene=new T.Scene(),p=buildTransamericaPyramid(T,scene);
 assert.equal(p.lasers.emitters.length,8);assert.equal(p.lasers.rig.children.length,8);
 const plan=laserWindowPlan(PYRAMID);
 assert.deepEqual(LASER_COLORS,[0x426cff,0x38ff70,0x426cff,0x38ff70]);
 assert.equal(LASER_FLOOR,42);
 const matrix=new T.Matrix4(),positions=[];
 for(const mesh of [p.windows,p.warmWindows])for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,matrix);const v=new T.Vector3().setFromMatrixPosition(matrix);if(Math.abs(Math.abs(v.z)-Math.abs(plan[0].z))<.2&&Math.abs(v.y-plan[0].y)<.02)positions.push(v);}
 assert.equal(positions.length,8);
 for(const sign of [-1,1]){
  const side=plan.filter(o=>o.direction[2]===sign);
  const emitters=p.lasers.emitters.filter(e=>Math.sign(e.position.z)===sign);
  assert.equal(emitters.length,4);assert.deepEqual(side.map(o=>o.color),LASER_COLORS);
  for(const [i,e] of emitters.entries()){
   assert.ok(new T.Vector3(0,0,1).applyQuaternion(e.quaternion).distanceTo(new T.Vector3(0,0,sign))<1e-10);
   assert.ok(positions.some(v=>Math.sign(v.z)===sign&&Math.abs(v.x-e.position.x)<.001&&Math.abs(v.y-e.position.y)<.02));
   if(i)assert.ok(Math.abs(e.position.x-emitters[i-1].position.x-1.86)<1e-10);
   const core=e.getObjectByName('Laser core');core.geometry.computeBoundingBox();assert.ok(Math.abs(core.geometry.boundingBox.max.z-LASER_LENGTH)<.01);
   for(const name of ['Laser window dot','Laser core','Laser halo','Laser outer glow'])assert.equal(e.getObjectByName(name).material.color.getHex(),LASER_COLORS[i]);
  }
 }
 assert.equal(p.lasers.rig.visible,false);
 p.setNight(true);assert.equal(p.lasers.rig.visible,true);assert.equal(p.effectRig.visible,false);
 p.setNight(false);assert.equal(p.lasers.rig.visible,false);
});
