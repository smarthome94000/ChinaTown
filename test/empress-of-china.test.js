import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {isEmpressLot,modelEmpressOfChina,EMPRESS_HEIGHT} from '../public/empress-of-china.js';
import {alleyForBlock,alleyLots,frontage} from '../public/road-rules.js';
import {readFileSync} from 'node:fs';
const alley=alleyForBlock(3,5),lot=alleyLots(alley)[0],{center:z,depth:d}=frontage(5,1);
const x=lot.x,w=lot.width;
function build(){
 const boxes=[],rects=[],meshes=[],signs=[];
 const h=modelEmpressOfChina(T,{box:(...p)=>boxes.push(p),rect:(...p)=>rects.push(p),mesh:(g,c,X,Y,Z)=>{const m=new T.Mesh(g,new T.MeshBasicMaterial({color:c}));m.position.set(X,Y,Z);meshes.push(m);return m},label:(...p)=>signs.push(p)},x,z,w,d);
 return {h,boxes,rects,meshes,signs};
}
test('exactly one lot, north of the referenced neighbor, east of Grant and west of Walter U Lum',()=>{
 const hits=[];
 for(let r=0;r<10;r++)for(let c=0;c<6;c++)for(let f=0;f<2;f++)for(let k=0;k<3;k++)if(isEmpressLot(r,c,f,k,alleyForBlock(c,r)?.name))hits.push([r,c,f,k]);
 assert.deepEqual(hits,[[5,3,1,0]]);
 assert.equal(x-w/2,278);assert.equal(x+w/2,296);
});
test('front and rear signs face their correct streets',()=>{
 const {signs}=build();
 const [front,rear]=signs;
 assert.match(front[0],/EMPRESS OF CHINA/);assert.ok(front[2]<x-w/2);assert.equal(front[7],-Math.PI/2);
 assert.match(rear[0],/CITY VIEW RESTAURANT/);assert.ok(rear[2]>x+w/2);assert.equal(rear[7],Math.PI/2);
});
test('rear panel has fourteen circular cutouts, and all geometry is finite',()=>{
 const {meshes,boxes,h}=build();
 const panel=meshes.find(m=>m.name.includes('circular-opening'));
 assert.ok(panel);assert.equal(panel.geometry.parameters.shapes.holes.length,14);
 assert.equal(h,EMPRESS_HEIGHT);
 for(const m of meshes)for(const n of m.geometry.attributes.position.array)assert.ok(Number.isFinite(n));
 for(const b of boxes){assert.ok(b.slice(0,6).every(Number.isFinite));assert.ok(b.slice(3,6).every(n=>n>0));}
});
test('maintains building footprint; no geometry reaches roadway',()=>{
 const {rects,boxes}=build();assert.deepEqual(rects,[[x,z,w,d]]);
 for(const b of boxes){assert.ok(b[0]-b[3]/2>=274);assert.ok(b[0]+b[3]/2<=300);}
});
test('game integration uses a single targeted branch before generic building',()=>{
 const g=readFileSync(new URL('../public/game.js',import.meta.url),'utf8');
 assert.equal((g.match(/if\(isEmpressLot\(/g)||[]).length,1);
 assert.match(g,/buildTask39\(T,\{box,rect,mesh,label,pagodaTier,modelEmpressOfChina\},task39Plan\(x,w,north,south\)\)/);
 const site=readFileSync(new URL('../public/task39-site.js',import.meta.url),'utf8');
 assert.match(site,/modelEmpressOfChina\(T,api,b\.x,b\.z,b\.w,b\.d\)/);
 assert.match(g,/if\(isEmpressLot\(row,col,1,k,alley\?\.name\)\)/);
});

test('restaurant sign projects beyond the lowest rear cornice',()=>{
 const {boxes,signs}=build();
 const sign=signs.find(s=>s[0].includes('CITY VIEW'));
 const overlapping=boxes.filter(b=>b[6]!=='#126754'&&b[1]+b[4]/2>sign[3]-sign[6]/2&&b[1]-b[4]/2<sign[3]+sign[6]/2&&Math.abs(b[2]-z)<sign[5]/2);
 assert.ok(overlapping.every(b=>b[0]+b[3]/2<sign[2]));
});
