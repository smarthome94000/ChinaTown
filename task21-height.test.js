import * as T from 'three';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {task21Roster,advanceStreetWalkers} from './public/task21-pedestrian-roster.js';
import {createStreetAnimation} from './public/street-animation.js';
const agents=task21Roster(),scene=new T.Scene(),camera=new T.PerspectiveCamera();
const update=await createStreetAnimation(T,scene,agents,{async loadAsync(url){
 const data=await readFile(new URL(url));assert.equal(data.toString('ascii',8,12),'WEBP');return new T.Texture();
}});
assert.equal(scene.children.length,115);
const jedi=scene.children.filter(mesh=>mesh.name==='Jedi Man / Grant Ave');
assert.equal(jedi.length,1);
for(const a of new Set(agents.map(a=>a.design)))assert.equal(agents.filter(b=>b.design===a).length,19);
for(let i=0;i<48;i++){
 let time=i*.12;
 camera.position.set(270+600*Math.sin(i),2,-400+600*Math.cos(i));
 advanceStreetWalkers(agents,time);update(time,camera);
 for(const mesh of scene.children){
 const box=new T.Box3().setFromObject(mesh);
 assert.ok(Math.abs(box.min.y-mesh.position.y)<1e-6);
 const expectedHeight=mesh===jedi[0]?1.88:(mesh.name.startsWith('Boy')?54:64)*.0254;
 assert.ok(Math.abs((box.max.y-box.min.y)-expectedHeight)<1e-6);
 }
}
