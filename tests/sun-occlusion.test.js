import test from 'node:test';import assert from 'node:assert/strict';import * as T from 'three';
import {createSunOcclusion} from '../public/sun-occlusion.js';
test('ray visibility blocks actual opaque building volumes without blocking sky above roof',()=>{
 const scene=new T.Scene(),batches=new Map([['walls',[[0,5,-20,10,10,10,0],[15,3,0,4,6,12,Math.PI/4]]]]);
 const hit=createSunOcclusion(T,batches,scene),eye=new T.Vector3(0,1.7,0);
 assert.equal(hit(eye,new T.Vector3(0,.1,-1).normalize()),true);
 assert.equal(hit(eye,new T.Vector3(0,1,-.1).normalize()),false);
 assert.equal(hit(eye,new T.Vector3(1,.1,0).normalize()),true);
 assert.equal(hit(eye,new T.Vector3(-1,.1,0).normalize()),false);
});
test('actual separately authored object blocks solar ray, transparent window does not',()=>{
 const scene=new T.Scene(),solid=new T.Mesh(new T.BoxGeometry(2,4,2),new T.MeshStandardMaterial()),glass=new T.Mesh(new T.BoxGeometry(2,4,2),new T.MeshStandardMaterial({transparent:true,opacity:.3}));
 solid.position.set(0,3,-8);glass.position.set(8,3,0);scene.add(solid,glass);
 const hit=createSunOcclusion(T,new Map(),scene),eye=new T.Vector3(0,2,0);
 assert.equal(hit(eye,new T.Vector3(0,.05,-1).normalize()),true);
 assert.equal(hit(eye,new T.Vector3(1,.05,0).normalize()),false);
});
