import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {teaGarden,gardenLift,half,eave,peak,pillarHeight} from '../public/tea-garden.js';
import {park} from '../public/clay-park.js';
import {blocked} from '../public/layout.js';
test('C01 centered teahouse, 30 ft floor, 40 ft eaves and 30 ft pillars, walkable both ways around central chess table',()=>{
 const s=new T.Scene(),walls=[],update=teaGarden(T,s,(x,z,w,d)=>walls.push({x,z,w,d}));
 update(1);const root=s.children[0];assert.equal(root.position.x,park.x);assert.equal(root.position.z,park.z);
 assert.equal(half*2,30*.3048);assert.equal(eave*2,40*.3048);
 assert.equal(pillarHeight,30*.3048);assert.ok(Math.abs(peak-(20*.3048+pillarHeight-(3.18-.32)))<1e-9);const bounds=new T.Box3().setFromObject(root);
 assert.ok(Math.abs(bounds.max.y-park.ground-peak)<.001);
 assert.ok(bounds.min.x>312&&bounds.max.x<345&&bounds.min.z>-465&&bounds.max.z<-415);
 for(const dir of [-1,1])for(const dz of [-.5,0,.5]){
  let last=0;
  for(let i=0;i<=660;i++){
   const x=park.x+dir*(i*.05-16.5);
   // The centered table is now a solid obstacle; detour on the open pavilion deck.
   const detour=Math.max(0,Math.min(1,(2-Math.abs(x-park.x))/.9));
   const z=park.z+dz+(dz<0?-1:1)*(1.15-Math.abs(dz))*detour;
   assert.ok(!blocked(x,z,walls));const y=gardenLift(x,z);assert.ok(Math.abs(y-last)<.09);last=y;
  }
 }
 assert.ok(blocked(park.x,park.z,walls),'chess table blocks walking through its footprint');
 assert.ok(!blocked(park.x,park.z+1.15,walls),'open passage beside table');
 assert.ok(blocked(park.x+9.024,park.z+3,walls));
});

test('four pavilion support columns each measure 30 feet from the finished deck',()=>{
 const scene=new T.Scene();teaGarden(T,scene,()=>{});
 const matrix=new T.Matrix4(),p=new T.Vector3(),q=new T.Quaternion(),scale=new T.Vector3(),heights=[];
 for(const obj of scene.children[0].children){
  if(!obj.isInstancedMesh||obj.geometry.type!=='CylinderGeometry')continue;
  for(let i=0;i<obj.count;i++){obj.getMatrixAt(i,matrix);matrix.decompose(p,q,scale);
   if(Math.abs(Math.abs(p.x)-4.22)<.001&&Math.abs(Math.abs(p.z)-4.22)<.001&&scale.y>8)
    heights.push((p.y+(scale.y-.008)/2-.32)/.3048);
  }
 }
 assert.equal(heights.length,4);for(const height of heights)assert.ok(Math.abs(height-30)<.001);
});

test('live game retains park, pavilion and three-screen Waymo TV integration',async()=>{
 const {readFile}=await import('node:fs/promises');
 const source=await readFile(new URL('../public/game.js',import.meta.url),'utf8');
 for(const marker of ['addPark(T,scene)','teaGarden(T,scene,rect)','if(parkLot(row,col,k)||isPyramidLot(row,col)||isMerchantBlock(row,col))','updateGarden(streetTime)','gardenLift(pos.x,pos.z)','createWaymoTV(T,rideCabin,renderer)','waymoTV.update(camera'])assert.ok(source.includes(marker),'Missing '+marker);
});
