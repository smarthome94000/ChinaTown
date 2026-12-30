import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {PYRAMID,buildTransamericaPyramid} from '../public/transamerica-pyramid.js';
import {LASER_FLOOR,LASER_LENGTH,laserWindowPlan} from '../public/transamerica-lasers.js';
test('exactly four north-only lasers occupy second window row, with equal spacing',()=>{
 const scene=new T.Scene(),p=buildTransamericaPyramid(T,scene);
 assert.equal(p.lasers.emitters.length,4);assert.equal(p.lasers.rig.children.length,4);
 const plan=laserWindowPlan(PYRAMID);
 assert.equal(LASER_FLOOR,42);
 const matrix=new T.Matrix4(),positions=[];
 for(const mesh of [p.windows,p.warmWindows])for(let i=0;i<mesh.count;i++){mesh.getMatrixAt(i,matrix);const v=new T.Vector3().setFromMatrixPosition(matrix);if(Math.abs(v.z-plan[0].z)<.2&&Math.abs(v.y-plan[0].y)<.02)positions.push(v);}
 assert.equal(positions.length,4);
 for(const [i,e] of p.lasers.emitters.entries()){
  assert.ok(new T.Vector3(0,0,1).applyQuaternion(e.quaternion).distanceTo(new T.Vector3(0,0,-1))<1e-10);
  assert.ok(positions.some(v=>Math.abs(v.x-e.position.x)<.001&&Math.abs(v.y-e.position.y)<.02));
  if(i)assert.ok(Math.abs(e.position.x-p.lasers.emitters[i-1].position.x-1.86)<1e-10);
  const core=e.getObjectByName('Laser core');core.geometry.computeBoundingBox();assert.ok(Math.abs(core.geometry.boundingBox.max.z-LASER_LENGTH)<.01);
 }
 assert.equal(p.lasers.rig.visible,false);
 p.setNight(true);assert.equal(p.lasers.rig.visible,true);assert.equal(p.effectRig.visible,false);
 p.setNight(false);assert.equal(p.lasers.rig.visible,false);
});
