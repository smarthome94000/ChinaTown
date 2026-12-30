import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {makeAutonomousCar} from '../public/autonomous-car.js';
test('candy wrap is mapped to the original side geometry, both sides share a texture, and unwrapped cars stay unchanged',()=>{
 const old=globalThis.document,noop=()=>{};
 const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(o,k)=>k in o?o[k]:noop});
 globalThis.document={createElement:()=>({getContext:()=>ctx})};
 try{
  const plain=makeAutonomousCar(T,'#ff4fa3','Waymo 41'),a=makeAutonomousCar(T,'#ff4fa3','Waymo 47','candy-festival'),b=makeAutonomousCar(T,'#ff4fa3','Waymo 48','candy-festival');
  const body=x=>x.getObjectByName('Sculpted body and wheel arches'),p=body(plain),w=body(a);
  assert.ok(!Array.isArray(p.material));assert.equal(w.material.length,2);
  assert.equal(w.userData.wrap,'candy-festival');assert.equal(w.material[1].map,body(b).material[1].map);
  assert.equal(w.geometry.attributes.uv.count,w.geometry.attributes.position.count);
  assert.equal(w.geometry.index.count,p.geometry.index.count);assert.equal(w.geometry.groups.length,2);
  assert.equal(w.geometry.groups.reduce((n,g)=>n+g.count,0),w.geometry.index.count);
  assert.deepEqual(new T.Box3().setFromObject(a).getSize(new T.Vector3()).toArray(),new T.Box3().setFromObject(plain).getSize(new T.Vector3()).toArray());
  a.userData.setNightLights(true);assert.ok(w.material[1].emissiveIntensity>0);
 }finally{globalThis.document=old}
});
