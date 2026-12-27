import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {STOREFRONT_FILES,storefrontVariant,storefrontPanel,storefrontBays,createStorefrontPhotos,splitStorefrontPanel,applyStorefrontLighting} from '../public/storefront-photos.js';
test('Task 16 uses 25 unique supplied photos and varies each repeat cycle',()=>{
 assert.equal(new Set(STOREFRONT_FILES).size,25);
 for(const f of STOREFRONT_FILES) assert.ok(existsSync('assets/task16-storefronts/original/'+f));
 const first=Array.from({length:25},(_,i)=>storefrontVariant(i));assert.deepEqual(first,Array.from({length:25},(_,i)=>i));
 for(let cycle=1;cycle<15;cycle++){const next=Array.from({length:25},(_,i)=>storefrontVariant(cycle*25+i));assert.equal(new Set(next).size,25);assert.notDeepEqual(next,first);}
});
test('Task 16 captures only ground-floor rectangular business glass, preserving geometry and frames',()=>{
 const lot={x:0,z:0}; const p=storefrontPanel(lot,0,1.45,10,6,2.7,.17,'#47605d');assert.equal(p.width,6);assert.ok(p.z>10.085);assert.equal(p.rotation,0);
 const left=storefrontPanel(lot,-10,1.55,0,.12,2.45,5,'#47605d');assert.equal(left.rotation,-Math.PI/2);assert.ok(left.x<-10.06);
 assert.equal(storefrontPanel(lot,0,5,10,6,2.7,.17,'#47605d'),null);assert.equal(storefrontPanel(lot,0,1.45,10,6,2.7,.17,'#a6a59b'),null);assert.equal(storefrontPanel(null,0,1.45,10,6,2.7,.17,'#47605d'),null);
});

test('Task 16 storefront pictures are assigned per panel instead of per building',()=>{
 const photos=createStorefrontPhotos({},{});photos.begin(0,0);assert.deepEqual(photos.capture(-6,1.45,10,5,2.7,.17,'#47605d'),[0]);assert.deepEqual(photos.capture(0,1.45,10,6,2.7,.17,'#47605d'),[1]);assert.deepEqual(photos.capture(6,1.45,10,5,2.7,.17,'#47605d'),[2]);photos.end();photos.begin(20,0);assert.deepEqual(photos.capture(20,1.45,10,6,2.7,.17,'#47605d'),[3]);
 photos.begin(40,0,true,{name:'Golden Harvest Market'});assert.deepEqual(photos.capture(36,1.45,10,8,2.9,.2,'#638b8e'),[4,5]);assert.deepEqual(photos.capture(44,1.45,10,8,2.9,.2,'#638b8e'),[6,7]);
 photos.begin(60,0,true,{name:'Red Lantern Books'});const first=photos.capture(56,1.45,10,8,2.9,.2,'#638b8e'),second=photos.capture(64,1.45,10,8,2.9,.2,'#638b8e');assert.equal(first.length,1);assert.deepEqual(second,first);photos.end();
});
test('Task 16 proportional three/four bays fit original width and varied cycles avoid immediate repeats',()=>{
 for(const width of [20,27]){const bays=storefrontBays(width,3);assert.equal(bays.length,width>=24?4:3);assert.ok(new Set(bays.map(b=>b.width)).size>1);assert.ok(bays.every(b=>Math.abs(b.center)+b.width/2<=width/2));assert.ok(Math.abs(bays.reduce((sum,b)=>sum+b.width+.5,0)-width)<1e-8);}
 const p={x:0,y:1.45,z:10,width:8,height:2.9,rotation:0},parts=splitStorefrontPanel(p);assert.equal(parts.length,2);assert.ok(Math.abs(parts[0].width+parts[1].width+.18-p.width)<1e-9);
 const all=Array.from({length:400},(_,i)=>storefrontVariant(i));for(let i=8;i<all.length;i++)assert.ok(!all.slice(i-8,i).includes(all[i]));
});

test('Task 16 nighttime storefront materials remain visible, warmly backlit, and restore daylight',()=>{
 const material={toneMapped:true,color:{set(v){this.value=v;}}};applyStorefrontLighting(material,true);assert.equal(material.color.value,'#fff0db');assert.equal(material.toneMapped,false);assert.equal(material.needsUpdate,true);
 applyStorefrontLighting(material,false);assert.equal(material.color.value,'#ffffff');assert.equal(material.toneMapped,true);
});
test('Task 16 all loaded and late-loading storefront panels stay visible in night mode',()=>{
 const onLoads=[],meshes=[];const noop=()=>{},vector={set:noop};
 const T={SRGBColorSpace:'srgb',TextureLoader:class {load(url,onLoad){onLoads.push(onLoad);}},Object3D:class{position=vector;rotation=vector;scale=vector;matrix={};updateMatrix(){}},MeshBasicMaterial:class{constructor(opts){this.map=opts.map;this.toneMapped=true;this.color={set(v){this.value=v;}};}},PlaneGeometry:class{attributes={uv:{count:0}};},InstancedMesh:class{constructor(geo,material,count){this.material=material;this.count=count;this.visible=true;}setMatrixAt(){}computeBoundingSphere(){}}};
 const photos=createStorefrontPhotos(T,{add:m=>meshes.push(m)});photos.begin(0,0);photos.capture(-3,1.45,10,5,2.7,.17,'#47605d');photos.capture(3,1.45,10,5,2.7,.17,'#47605d');photos.build();assert.equal(onLoads.length,2);
 onLoads[0]({image:{width:800,height:400}});photos.setNight(true);onLoads[1]({image:{width:800,height:400}});assert.equal(meshes.length,2);assert.ok(meshes.every(m=>m.visible&&m.material.toneMapped===false&&m.material.color.value==='#fff0db'));
 photos.setNight(false);assert.ok(meshes.every(m=>m.visible&&m.material.toneMapped===true&&m.material.color.value==='#ffffff'));
});
