import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {makeAutonomousCar} from '../public/autonomous-car.js';
import {HEADLIGHT_RANGE,HALF_ANGLE,HEADLIGHT_PITCH,OUTWARD_YAW,GROUND_AZIMUTH,groundBeamInterval,headlightTarget,headlightPose,beamStrength,clippedDistance,blockerIndex,createWaymoLights} from '../public/waymo-lights.js';

test('both beams follow the vehicle heading and fade at exactly 80 feet',()=>{
 assert.equal(HEADLIGHT_RANGE,24.384);
 const a=headlightPose({x:10,z:20,yaw:0},-1),b=headlightPose({x:10,z:20,yaw:Math.PI/2},1);
 assert.ok(Math.abs(a.x-9.26)<1e-8&&Math.abs(a.z-17.7)<1e-8);
 assert.ok(Math.abs(b.x-7.7)<1e-8&&Math.abs(b.z-19.26)<1e-8);
 assert.ok(beamStrength(5,0)>beamStrength(20,0));
 assert.equal(beamStrength(HEADLIGHT_RANGE,0),0);
 assert.equal(beamStrength(5,HALF_ANGLE),0);
});
test('20 degree downward aim and 20 percent wider cone share a consistent ground footprint',()=>{
 assert.ok(Math.abs(HEADLIGHT_PITCH*180/Math.PI-20)<1e-10);
 assert.ok(Math.abs(HALF_ANGLE/.22-1.2)<1e-10);
 for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
  const origin=headlightPose({x:1,z:2,yaw},1),target=headlightTarget(origin);
  const run=Math.hypot(target.x-origin.x,target.z-origin.z);
  assert.ok(Math.abs(Math.atan2(origin.y-target.y,run)-HEADLIGHT_PITCH)<1e-10);
  assert.ok(Math.abs(Math.hypot(run,origin.y-target.y)-HEADLIGHT_RANGE)<1e-10);
 }
 const left=headlightPose({x:0,z:0,yaw:0},-1),right=headlightPose({x:0,z:0,yaw:0},1);
 assert.ok(Math.abs(left.yaw-OUTWARD_YAW)<1e-10&&Math.abs(right.yaw+OUTWARD_YAW)<1e-10);
 assert.ok(headlightTarget(left).x<left.x&&headlightTarget(right).x>right.x);
 const mid=groundBeamInterval(0),edge=groundBeamInterval(GROUND_AZIMUTH);
 assert.ok(mid.near>0&&mid.far<HEADLIGHT_RANGE&&mid.near<mid.far);
 assert.ok(Math.abs(edge.far-edge.near)<1e-5);
 assert.equal(groundBeamInterval(GROUND_AZIMUTH+.01),null);
});
test('opaque wall, rotated car, and pedestrian block road light, while the source vehicle is ignored',()=>{
 const p={x:0,z:0,yaw:0},owner={};
 const self={x:0,z:0,w:2,d:4,owner};
 const wall={x:0,z:-11,w:12,d:1};
 const car={x:0,z:-7,w:2.2,d:4.65,yaw:Math.PI/4};
 const person={x:0,z:-3,w:.6,d:.6};
 assert.equal(clippedDistance(p,0,[self],owner),HEADLIGHT_RANGE);
 assert.ok(clippedDistance(p,0,[wall],owner)<10.5);
 assert.ok(clippedDistance(p,0,[wall,car],owner)<7);
 assert.ok(clippedDistance(p,0,[wall,car,person],owner)<3);
 assert.equal(clippedDistance(p,0,[{x:10,z:-8,w:1,d:1}],owner),HEADLIGHT_RANGE);
 const nearby=blockerIndex([wall,car,person,{x:500,z:500,w:1,d:1}])(0,0);
 assert.equal(nearby.length,3);
});
test('all forty cars switch both lamp pairs; actual nearby shadow lights remain bounded, including passenger view',()=>{
 const scene=new T.Scene(),renderer={shadowMap:{}};
 const cars=Array.from({length:40},(_,i)=>({g:makeAutonomousCar(T,0xfafafa,'Waymo '+i)}));
 cars.forEach((c,i)=>{c.g.position.set(i*35,0,0);scene.add(c.g);});
 const wall=new T.Mesh(new T.BoxGeometry(1,3,5),new T.MeshStandardMaterial());scene.add(wall);
 const glass=new T.Mesh(new T.BoxGeometry(1,3,5),new T.MeshStandardMaterial({transparent:true,opacity:.3}));scene.add(glass);
 const camera=new T.PerspectiveCamera();camera.position.set(0,1.6,4);
 const lights=createWaymoLights(T,scene,renderer,cars,[]);
 const lamps=c=>{const m=[];c.g.traverse(o=>{if(o.isMesh&&[0xf6f3de,0x8c1222].includes(o.material.emissive?.getHex()))m.push(o.material);});return m;};
 for(const c of cars){assert.equal(lamps(c).length,4);assert.ok(lamps(c).every(m=>m.emissiveIntensity===0));}
 lights.setNight(true);lights.update(camera,[],null,0);
 for(const c of cars)assert.ok(lamps(c).every(m=>m.emissiveIntensity>0));
 assert.equal(renderer.shadowMap.enabled,true);assert.equal(wall.castShadow,true);assert.equal(wall.receiveShadow,true);assert.equal(glass.castShadow,false);
 assert.equal(lights.pool.length,2);assert.ok(lights.pool.every(l=>l.visible&&l.castShadow&&l.distance===HEADLIGHT_RANGE&&l.angle===HALF_ANGLE));
 for(const l of lights.pool){const delta=l.target.position.clone().sub(l.position);assert.ok(Math.abs(Math.atan2(-delta.y,Math.hypot(delta.x,delta.z))-HEADLIGHT_PITCH)<1e-10);}
 assert.ok(lights.road.geometry.drawRange.count>0);
 cars[1].g.visible=false;lights.update(camera,[],cars[1],.1);
 assert.ok(lights.pool.every(l=>Math.abs(l.position.x-35)<1));
 lights.setNight(false);lights.update(camera,[],null,1);
 assert.ok(cars.every(c=>lamps(c).every(m=>m.emissiveIntensity===0)));
 assert.ok(lights.pool.every(l=>!l.visible));assert.equal(lights.road.visible,false);assert.equal(renderer.shadowMap.enabled,false);
});
test('distant road wash ends before an opaque wall and never extends beyond 80 feet',()=>{
 const scene=new T.Scene(),renderer={shadowMap:{}},c={g:makeAutonomousCar(T,0xffffff,'Waymo')};
 scene.add(c.g);const camera=new T.PerspectiveCamera();camera.position.set(0,100,0);
 const lights=createWaymoLights(T,scene,renderer,[c],[{x:0,z:-5,w:40,d:1}]);
 lights.setNight(true);lights.update(camera,[],null,0);
 const geo=lights.road.geometry,a=geo.attributes.position.array,n=geo.drawRange.count;
 assert.ok(n>0);for(let i=0;i<n;i++)assert.ok(a[geo.index.array[i]*3+2]>-4.51);
 assert.ok(lights.pool.every(l=>!l.visible));
});
test('game integrates lighting with night toggle, traffic frame and existing park and TVs',async()=>{
 const {readFile}=await import('node:fs/promises');
 const g=await readFile(new URL('../public/game.js',import.meta.url),'utf8');
 assert.match(g,/setWindowLights\(night\);waymoLights\.setNight\(night\)/);
 assert.match(g,/waymoLights\.update\(viewCamera,crossingController\.people\(\),riding,streetTime\)/);
 assert.match(g,/addPark\(T,scene\)/);
 assert.match(g,/waymoTV\.register\(i,x,y,z,w,\.56\*w,\.032\)/);
});

test('night body fill preserves original paint colors and resets cleanly in daytime',()=>{
 for(const color of ['#f4f4f1','#a7e4cf','#a7cde2']){
  const car=makeAutonomousCar(T,color,'Waymo');
  const paint=car.getObjectByName('Sculpted body and wheel arches').material;
  const original=paint.color.getHex();
  assert.equal(paint.emissiveIntensity,0);
  car.userData.setNightLights(true);
  assert.equal(paint.color.getHex(),original);
  assert.equal(paint.emissive.getHex(),original);
  assert.equal(paint.emissiveIntensity,.25);
  car.userData.setNightLights(false);
  assert.equal(paint.color.getHex(),original);
  assert.equal(paint.emissiveIntensity,0);
 }
});

test('VR performance mode keeps wall-clipped beams, avoids full shadow passes, and restores desktop lights',()=>{
 const scene=new T.Scene(),renderer={shadowMap:{}},c={g:makeAutonomousCar(T,0xffffff,'Waymo')};
 scene.add(c.g);const camera=new T.PerspectiveCamera();camera.position.set(0,1.6,4);
 const lights=createWaymoLights(T,scene,renderer,[c],[{x:0,z:-5,w:40,d:1}]);
 lights.setNight(true);lights.update(camera,[],null,0);assert.ok(lights.pool.every(l=>l.visible));
 lights.setPerformanceMode(true);lights.update(camera,[],null,.1);assert.equal(renderer.shadowMap.enabled,false);assert.ok(lights.pool.every(l=>!l.visible));assert.ok(lights.road.visible);
 const geo=lights.road.geometry,a=geo.attributes.position.array,n=geo.drawRange.count;assert.ok(n>0);
 for(let j=0;j<n;j++)assert.ok(a[geo.index.array[j]*3+2]>-4.51);
 lights.setNight(false);lights.setNight(true);assert.equal(renderer.shadowMap.enabled,false);
 lights.setPerformanceMode(false);lights.update(camera,[],null,.2);assert.equal(renderer.shadowMap.enabled,true);assert.ok(lights.pool.every(l=>l.visible));
});

test('Task Cleanup: indexed road lights keep triangle coverage while storing 60% fewer dynamic vertices',()=>{
 const scene=new T.Scene(),renderer={shadowMap:{}},c={g:new T.Group()};
 const camera=new T.PerspectiveCamera();camera.position.set(0,1.6,4);
 const lights=createWaymoLights(T,scene,renderer,[c],[]);
 lights.setPerformanceMode(true);lights.setNight(true);lights.update(camera);
 const geo=lights.road.geometry,n=geo.drawRange.count;
 assert.equal(n,2*32*5*6);
 assert.equal(geo.attributes.position.count,2*32*12);
 assert.equal(geo.attributes.color.count,n*.4);
 assert.deepEqual(Array.from(geo.index.array.slice(0,12)),[0,1,3,0,3,2,2,3,5,2,5,4]);
 for(const a of [geo.attributes.position,geo.attributes.color])assert.equal(a.updateRanges[0].count,n*.4*3);
 lights.setNight(false);assert.equal(geo.drawRange.count,0);
});
