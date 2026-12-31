import test from 'node:test';import assert from 'node:assert/strict';import {merchantBlockPlan,HILTON_HEIGHT,isMerchantBlock,buildMerchantBlock} from '../public/merchant-block.js';import {PYRAMID} from '../public/transamerica-pyramid.js';
test('Merchant block confines five plots to Clay/Washington and Kearny/Montgomery',()=>{const p=merchantBlockPlan();assert.equal(p.lots.length,5);assert.equal(p.lots[0].w,p.lots[1].w*2);assert.equal(HILTON_HEIGHT,PYRAMID.height*.35);assert.equal(HILTON_HEIGHT,91);assert.equal(isMerchantBlock(5,4),true);assert.equal(isMerchantBlock(5,5),false);assert.equal(isMerchantBlock(5,3),false);for(const l of p.lots){assert.ok(Math.abs(l.z-p.z)-l.d/2>=p.roadW/2);assert.ok(l.x-l.w/2>=360&&l.x+l.w/2<=450);}});
test('build leaves Merchant Street open and Hilton roof at target height',()=>{const boxes=[],colliders=[];class BoxGeometry{constructor(w,h,d){this.attributes={position:{count:2,getY:i=>i?h/2:-h/2,getZ:()=>d/2,setZ(){}}};}computeVertexNormals(){}computeBoundingSphere(){}}const p=merchantBlockPlan();buildMerchantBlock({BoxGeometry},{box:(...a)=>boxes.push(a),rect:(...a)=>colliders.push(a),mesh:()=>({}),streetNamePole(){},label(){}});assert.equal(colliders.length,7);for(const [,z,,d] of colliders)assert.ok(Math.abs(z-p.z)-d/2>=p.roadW/2);assert.ok(Math.abs(Math.max(...boxes.map(([,y,,,h])=>y+h/2))-(p.ground+HILTON_HEIGHT))<1e-8);});
import {HILTON_WINDOW_GLASS,HILTON_WINDOW_RATE,windowPool,windowLightSampler,isWindowGlass} from '../public/district-window-lighting.js';
test('Hilton light quota applies independently of the surrounding city',()=>{const panes=[];class BoxGeometry{constructor(){this.attributes={position:{count:0}};}computeVertexNormals(){}computeBoundingSphere(){}}buildMerchantBlock({BoxGeometry},{box:(...a)=>{if(a[6]===HILTON_WINDOW_GLASS)panes.push(a)},mesh:()=>({}),rect(){},label(){},streetNamePole(){}});assert.equal(panes.length,305);const upper=panes.filter(a=>a[1]>merchantBlockPlan().ground+10);assert.equal(upper.length,300);for(const z of new Set(upper.map(a=>a[2])))for(const y of new Set(upper.map(a=>a[1])))assert.equal(upper.filter(a=>a[2]===z&&a[1]===y).length,5);assert.ok(isWindowGlass(HILTON_WINDOW_GLASS));const pools=panes.map(([x,,z])=>windowPool(x,z,HILTON_WINDOW_GLASS));assert.ok(pools.every(p=>p==='hilton'));const others=Array(100).fill('city');const sample=windowLightSampler([{pools:[...pools,...others]}],()=>.5);assert.equal(pools.filter(p=>sample(p)).length,Math.round(panes.length*HILTON_WINDOW_RATE));assert.equal(others.filter(p=>sample(p)).length,75);});

test('One full window bay is reclaimed for the front forecourt while the east edge stays fixed at the new roof height',()=>{const colliders=[];class BoxGeometry{constructor(){this.attributes={position:{count:0}}}computeVertexNormals(){}computeBoundingSphere(){}}buildMerchantBlock({BoxGeometry},{box(){},mesh:()=>({}),rect:(...a)=>colliders.push(a),label(){},streetNamePole(){}});const p=merchantBlockPlan().lots[0],oldW=p.w-6,pitch=(oldW-8)/6;const [x,z,w,d]=colliders.find(a=>a[3]===20);assert.ok(Math.abs(w-(oldW-pitch))<1e-8);assert.ok(Math.abs(x+w/2-(p.x+oldW/2))<1e-8);assert.ok(Math.abs(x-w/2-(p.x-oldW/2+pitch))<1e-8);assert.equal(z,p.z);assert.equal(d,20);assert.equal(HILTON_HEIGHT,91);});


import {HILTON_STAIR_GLASS} from '../public/district-window-lighting.js';
import {buildingThreePlan} from '../public/merchant-block.js';
test('Building 3 keeps its original footprint and has two stepped street-facing volumes',()=>{
 const p=merchantBlockPlan(),lot=p.lots.find(l=>l.id===3),s=buildingThreePlan(lot);
 assert.equal(s.creamH,lot.h);
 assert.ok(s.blueH<s.creamH);
 assert.ok(Math.abs(s.creamD+s.blueD-s.d)<1e-9);
 assert.ok(Math.abs(s.north-p.z)>p.roadW/2);
 assert.equal(s.w,lot.w-.5);
 assert.equal(s.d,lot.d-1);
 assert.ok(s.creamZ<s.blueZ);
});
test('Building 3 loads separate ratio-preserving storefront panels facing Kearny',()=>{
 const panes=[];
 class BoxGeometry{constructor(){this.attributes={position:{count:0}}}computeVertexNormals(){}computeBoundingSphere(){}}
 class PlaneGeometry{constructor(w,h){this.w=w;this.h=h;this.attributes={uv:{count:4,getX:i=>i%2,getY:i=>i<2?1:0,setXY(){}}}}}
 class TextureLoader{load(src,onLoad){assert.ok(src.startsWith('data:image/webp;base64,'));onLoad({});}}
 class MeshStandardMaterial{constructor(o){Object.assign(this,o)}}
 const p=merchantBlockPlan(),lot=p.lots.find(l=>l.id===3),s=buildingThreePlan(lot);
 buildMerchantBlock({BoxGeometry,PlaneGeometry,TextureLoader,MeshStandardMaterial},{box(){},rect(){},label(){},streetNamePole(){},mesh:(g,c,x,y,z)=>{
 const m={rotation:{}};if(g instanceof PlaneGeometry)panes.push({g,x,y,z,m});return m;
 }});
 assert.equal(panes.length,2);assert.ok(panes.every(a=>a.x<s.west&&a.m.rotation.y===-Math.PI/2));
 assert.ok(Math.abs(panes[0].g.h/panes[0].g.w-493/1330)<1e-9);
 assert.ok(Math.abs(panes[1].g.h/panes[1].g.w-445/553)<1e-9);
 assert.ok(panes.every(a=>a.y+a.g.h/2<=p.ground+3.5));
});
test('Both Merchant ends have white crosswalks, east arrows, quarter-lot forecourt and a single illuminated stair window column',()=>{
 const boxes=[],arrows=[];class BoxGeometry{constructor(){this.attributes={position:{count:0}};}computeVertexNormals(){}computeBoundingSphere(){}}
 buildMerchantBlock({BoxGeometry},{box:(...a)=>boxes.push(a),arrow:(...a)=>arrows.push(a),mesh:()=>({}),rect(){},label(){},streetNamePole(){}});
 const p=merchantBlockPlan(),lot=p.lots[0];
 assert.equal(arrows.length,3);assert.ok(arrows.every(a=>a[2]==='east'&&a[1]===p.z));
 const stripes=boxes.filter(a=>a[6]==='#f0f0eb'&&a[1]===.045);
 assert.equal(stripes.length,16);assert.equal(new Set(stripes.map(a=>a[0])).size,2);
 for(const x of new Set(stripes.map(a=>a[0])))assert.equal(stripes.filter(a=>a[0]===x).length,8);
 const parking=boxes.find(a=>a[6]==='#777a79');assert.equal(parking[3]*parking[5],lot.w*lot.d/4);
 const stairs=boxes.filter(a=>a[6]===HILTON_STAIR_GLASS);
 assert.equal(stairs.length,30);assert.equal(new Set(stairs.map(a=>a[0])).size,1);assert.equal(new Set(stairs.map(a=>a[2])).size,1);assert.equal(new Set(stairs.map(a=>a[1])).size,30);
 assert.ok(isWindowGlass(HILTON_STAIR_GLASS));const pools=stairs.map(([x,,z])=>windowPool(x,z,HILTON_STAIR_GLASS));const sample=windowLightSampler([{pools}],()=>.99);assert.ok(pools.every(p=>p==='hilton-stair'&&sample(p)));
});
