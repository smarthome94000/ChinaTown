import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import * as T from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {sealCityBusWheelWells} from '../public/city-bus.js';

test('all four original wheel openings are repaired without losing glass or tyre clearance',async()=>{
 const raw=gunzipSync(readFileSync(new URL('../public/assets/task49/Task49_CityBus.glb.gz',import.meta.url)));
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 const root=scene.getObjectByName('CityBus_Root');
 const wheels=['front_left','front_right','rear_left','rear_right'].map(n=>root.getObjectByName('Wheel_'+n));
 const poses=wheels.map(w=>w.position.toArray());
 const glass=[];scene.traverse(o=>{if(o.isMesh&&o.material.transparent)glass.push([o,o.material,o.material.opacity]);});
 assert.ok(glass.length>=3);
 const ray=new T.Raycaster();
 function countLeaks(){
  scene.updateMatrixWorld(true);
  let leaks=0;
  for(const {position:{x,z}} of wheels){
   const side=Math.sign(x);
   for(let y=.54;y<=1.15;y+=.05)for(let offset=-.67;offset<=.671;offset+=.05){
    ray.set(new T.Vector3(side*4,y,z+offset),new T.Vector3(-side,0,0));
    const h=ray.intersectObject(scene,true).find(h=>h.object.material.opacity>=.99);
    if(!h||h.point.x*side<.75)leaks++;
   }
  }
  return leaks;
 }
 assert.ok(countLeaks()>100,'original rectangular cutouts must reproduce the defect');
 sealCityBusWheelWells(T,scene);sealCityBusWheelWells(T,scene);
 const repair=root.getObjectByName('Wheel well shell repair');
 assert.equal(repair.children.length,16,'only four local patches and liners per wheel');
 assert.equal(countLeaks(),0);
 for(const patch of repair.children){
  assert.equal(patch.material.transparent,false);
  assert.equal(patch.material.opacity,1);
  patch.geometry.computeBoundingBox();
  assert.ok(patch.geometry.boundingBox.max.y<1.2,'cannot cover cabin windows');
 }
 for(const [o,material,opacity] of glass){
  assert.equal(o.material,material);assert.equal(o.material.opacity,opacity);assert.equal(o.material.transparent,true);
 }
 assert.deepEqual(wheels.map(w=>w.position.toArray()),poses);
 for(const [i,w] of wheels.entries()){
  const v=repair.children[i*4+3].geometry.attributes.position;
  for(let j=0;j<v.count;j++)assert.ok(Math.hypot(v.getY(j)-w.position.y,v.getZ(j)-w.position.z)>.60);
 }
});
