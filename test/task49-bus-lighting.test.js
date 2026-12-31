import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as T from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { addBusCycleLights, createDayNight, BUS_CABIN_FIXTURE_INTENSITY, BUS_CABIN_FILL_INTENSITY, BUS_EXTERIOR_NIGHT_INTENSITY, BUS_CABIN_BRIGHTNESS_RATIO } from '../public/day-night-cycle.js';
async function model(file,name){
 const raw=gunzipSync(readFileSync(new URL('../public/assets/task49/'+file,import.meta.url)));
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 scene.name=name;return scene;
}
const meshes=bus=>{const a=[];bus.traverse(o=>{if(o.isMesh)a.push(o);});return a;};
function checkCycle(bus,materials){
 const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,5,3000);scene.add(bus);
 const cycle=createDayNight(T,scene,{toneMappingExposure:1},new T.HemisphereLight(),new T.DirectionalLight(),new T.MeshStandardMaterial(),[],materials,()=>{});
 const camera=new T.PerspectiveCamera(),focus=new T.Vector3(),now=performance.now();
 const cabin=materials.filter(m=>m.userData.busCabinRole),exterior=materials.filter(m=>!m.userData.busCabinRole&&!m.userData.busBodyFill),body=materials.filter(m=>m.userData.busBodyFill);assert.ok(body.length>0);
 assert.ok(cabin.some(m=>m.userData.busCabinRole==='fixture'));assert.ok(cabin.some(m=>m.userData.busCabinRole==='fill'));assert.equal(exterior.length,2);
 const checkNight=()=>{for(const m of cabin)assert.equal(m.emissiveIntensity,m.userData.busCabinRole==='fixture'?BUS_CABIN_FIXTURE_INTENSITY:BUS_CABIN_FILL_INTENSITY);for(const m of [...exterior,...body])assert.equal(m.emissiveIntensity,m.userData.busNightIntensity??3);};
 assert.equal(cycle.update(now,camera,focus).night,true);checkNight();
 cycle.cycle();cycle.update(now,camera,focus);assert.ok(materials.every(m=>m.emissiveIntensity===(m.userData.busDayIntensity??0)));
 cycle.cycle();cycle.update(now,camera,focus);checkNight();
 assert.equal(BUS_CABIN_BRIGHTNESS_RATIO,.75);assert.equal(BUS_CABIN_FIXTURE_INTENSITY,BUS_EXTERIOR_NIGHT_INTENSITY*.75);assert.ok(BUS_CABIN_FILL_INTENSITY<BUS_CABIN_FIXTURE_INTENSITY);
}
function checkArticulated(bus){
 const before=meshes(bus),glass=before.filter(o=>o.material.transparent).map(o=>[o,o.material]),shell=before.filter(o=>o.material.name==='Warm silver body'||o.material.name==='Safety yellow').map(o=>[o,o.material]);
 const head=before.find(o=>o.parent.name==='Front_section'&&o.material.name==='White lamps'),rear=before.find(o=>o.parent.name==='Rear_section'&&o.material.name==='Red lenses'),oldHead=head?.material,oldRear=rear?.material;
 assert.ok(head&&rear);
 const materials=addBusCycleLights(T,bus);
 assert.notEqual(head.material,oldHead);assert.notEqual(rear.material,oldRear);
 assert.ok(!bus.getObjectByName('Task 36 bus headlamp')&&!bus.getObjectByName('Task 36 bus tail lamp'),'no floating bounds-based lamps');
 const fixtures=bus.getObjectByName('Task 49 articulated interior ceiling lights');assert.equal(fixtures.count,16);
 const matrix=new T.Matrix4(),p=new T.Vector3();for(let i=0;i<fixtures.count;i++){fixtures.getMatrixAt(i,matrix);p.setFromMatrixPosition(matrix);assert.ok(Math.abs(p.x)<1&&p.y<2.87&&(p.z<-.10||p.z>1.35));}
 for(const [o,m] of glass)assert.equal(o.material,m);
 for(const [o,m] of shell){if(m.name==='Warm silver body'){assert.notEqual(o.material,m);assert.ok(o.material.userData.busBodyFill);assert.equal(o.material.color.getHex(),m.color.getHex());}else assert.equal(o.material,m);}
 checkCycle(bus,materials);
}
test('standard bus actual cabin fixtures and seats glow at the raised cabin level, unchanged glass and original exterior lenses',async()=>{
 const bus=await model('Task49_CityBus.glb.gz','Task 49 City Bus'),before=meshes(bus);
 const glass=before.filter(o=>o.material.transparent).map(o=>[o,o.material]);
 const fixture=before.find(o=>o.parent.name==='Interior'&&o.material.name==='White lamps'),head=before.find(o=>o.parent.name==='Exterior_details'&&o.material.name==='White lamps'),oldHead=head.material,oldFixture=fixture.material;
 const tail=before.find(o=>o.parent.name==='Exterior_details'&&o.material.name==='Red lenses'),oldTail=tail.material;
 const amber=before.filter(o=>o.material.name==='Amber lenses').map(o=>[o,o.material]);
 const mats=addBusCycleLights(T,bus);assert.notEqual(head.material,oldHead);assert.notEqual(tail.material,oldTail);assert.notEqual(fixture.material,oldFixture);
 assert.equal(head.material.emissive.getHex(),0xfff2d2);assert.equal(tail.material.emissive.getHex(),0xff2828);
 assert.ok(!bus.getObjectByName('Task 36 bus headlamp')&&!bus.getObjectByName('Task 36 bus tail lamp'));
 for(const [o,m] of amber)assert.equal(o.material,m);
 for(const [o,m] of glass)assert.equal(o.material,m);checkCycle(bus,mats);
});
test('articulated bus modeled lamps and dim cabin fill are isolated using the model hierarchy',()=>{
 const bus=new T.Group();bus.name='Task 49 articulated trolleybus';
 const add=(parent,name,color=0xffffff,transparent=false)=>{const m=new T.MeshStandardMaterial({color,transparent});m.name=name;parent.add(new T.Mesh(new T.BoxGeometry(1,1,1),m));};
 for(const name of ['Front_section','Rear_section','Accordion_joint']){const g=new T.Group();g.name=name;bus.add(g);add(g,'Blue fabric seats',0x234568);add(g,'Non-slip floor',0x555555);add(g,'Warm silver body');add(g,'Safety yellow');add(g,'Clear light blue glass',0x79aabb,true);if(name==='Front_section')add(g,'White lamps');if(name==='Rear_section')add(g,'Red lenses');}
 checkArticulated(bus);
});
test('actual articulated bus has no floating lamps and both cabin sections glow at the raised cabin level',async()=>{
 const bus=await model('Task49_ArticulatedBus.glb.gz','Task 49 articulated trolleybus');checkArticulated(bus);
});

import {addBusWindowTrim} from '../public/city-bus.js';
test('black trim follows separate panes without changing the glazing material',()=>{const bus=new T.Group();const glass=new T.MeshStandardMaterial({transparent:true});glass.name='Clear light blue glass';for(const z of [-2,2]){const pane=new T.Mesh(new T.BoxGeometry(.04,1,1.4),glass);pane.position.set(1.2,2,z);bus.add(pane);}addBusWindowTrim(T,bus);const trim=bus.getObjectByName('Black bus window trim');assert.equal(trim.children.length,8);assert.ok(trim.children.every(m=>m.material.color.getHex()===0x090a0b));assert.equal(bus.children[0].material,glass);addBusWindowTrim(T,bus);assert.equal(trim.children.length,8);});

import {headlightPose,headlightTarget,vehicleHeadlightGeometry,HEADLIGHT_RANGE} from '../public/waymo-lights.js';
test('standard and long buses project the same 80-foot Waymo beams from their own molded lenses',()=>{
 for(const [variant,front,side,height] of [['standard',6.23,.83,1.03],['articulated',9.24,.86,1.04]]){
  const c={kind:'bus',variant},p={x:0,z:0,yaw:0,c};
  for(const sign of [-1,1]){const a=headlightPose(p,sign),b=headlightTarget(a);assert.equal(a.z,-front);assert.equal(a.x,side*sign);assert.equal(a.y,height);assert.ok(b.y<a.y&&b.z<a.z);assert.ok(Math.abs(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)-HEADLIGHT_RANGE)<1e-8);}
  assert.ok(vehicleHeadlightGeometry(c).d>=front*2-.1);
 }
});
