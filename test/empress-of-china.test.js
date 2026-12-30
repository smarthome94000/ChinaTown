import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {isEmpressLot,modelEmpressOfChina,EMPRESS_HEIGHT,EMPRESS_GROUND_CEILING,empressDoorWidths} from '../public/empress-of-china.js';
import {alleyForBlock,alleyLots,frontage} from '../public/road-rules.js';
import {readFileSync} from 'node:fs';
import {blocked} from '../public/layout.js';
import {task39Plan,buildTask39} from '../public/task39-site.js';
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
test('Both former restaurant signs are removed; no replacement text yet',()=>{
 const {signs}=build();assert.equal(signs.length,0);
});
test('rear panel has fourteen circular cutouts, and all geometry is finite',()=>{
 const {meshes,boxes,h}=build();
 const panel=meshes.find(m=>m.name.includes('circular-opening'));
 assert.ok(panel);assert.equal(panel.geometry.parameters.shapes.holes.length,14);
 const ground=meshes.find(m=>m.name==='Empress rear ground-floor glazed openings');
 assert.ok(ground);assert.equal(ground.geometry.parameters.shapes.holes.length,4);
 assert.equal(h,EMPRESS_HEIGHT);
 for(const m of meshes)for(const n of m.geometry.attributes.position.array)assert.ok(Number.isFinite(n));
 for(const b of boxes){assert.ok(b.slice(0,6).every(Number.isFinite));assert.ok(b.slice(3,6).every(n=>n>0));}
});
test('maintains building footprint; no geometry reaches roadway',()=>{
 const {rects,boxes}=build();assert.equal(rects.length,6);assert.ok(rects.every(r=>r[2]<w||r[3]<d));
 for(const b of boxes){assert.ok(b[0]-b[3]/2>=274);assert.ok(b[0]+b[3]/2<=300);}
});
test('game integration uses a single targeted branch before generic building',()=>{
 const g=readFileSync(new URL('../public/game.js',import.meta.url),'utf8');
 assert.equal((g.match(/if\(isEmpressLot\(/g)||[]).length,2);
 assert.match(g,/buildTask39\(T,\{box,rect,mesh,label,pagodaTier,modelEmpressOfChina,marketGlass\},task39Plan\(x,w,north,south\)\)/);
 const site=readFileSync(new URL('../public/task39-site.js',import.meta.url),'utf8');
 assert.match(site,/modelEmpressOfChina\(T,api,b\.x,b\.z,b\.w,b\.d\)/);
 assert.match(g,/if\(isEmpressLot\(row,col,1,k,alley\?\.name\)\)/);
});

test('no green restaurant sign backing remains on Walter U Lum facade',()=>{
 const {boxes,signs}=build();assert.ok(!boxes.some(b=>b[6]==='#126754'&&b[0]>x+w/2));assert.ok(!signs.some(s=>s[2]>x+w/2));
});

test('the actual Task 39 B3 passage opens both small doorways and retains solid walls and framed tinted storefront panes',()=>{
 const plan=task39Plan(x,w,z-d/2,-5*80-11),b=plan.find(b=>b.id==='B3'),boxes=[],rects=[],panes=[];
 buildTask39(T,{box:(...p)=>boxes.push(p),rect:(X,Z,W,D)=>rects.push({x:X,z:Z,w:W,d:D}),mesh:(g,c,X,Y,Z)=>{const m=new T.Mesh(g);m.position.set(X,Y,Z);return m},label(){},pagodaTier(){},modelEmpressOfChina,marketGlass:(...p)=>panes.push(p)},plan);
 assert.equal(panes.length,6);
 const frontPanes=panes.filter(p=>p[0]<b.x),rearPanes=panes.filter(p=>p[0]>b.x);
 assert.equal(frontPanes.length,2);assert.equal(rearPanes.length,4);
 const posts=boxes.filter(p=>p[0]<b.x-b.w/2&&Math.abs(p[1]-(2.78+4.15)/2)<1e-8&&Math.abs(p[4]-(4.15-2.78))<1e-8&&p[6]==='#a1a6a2');
 assert.equal(new Set(posts.map(p=>p[2].toFixed(6))).size,13); // 12 upper panes
 for(const p of panes){assert.equal(p[6].empress,true);assert.equal(p[6].frame,'#a1a6a2');assert.equal(p[6].bays,p[0]<b.x?4:2);assert.ok(Math.abs(p[1]+p[6].crossbar-1.45)<1e-8);}
 for(let X=b.x-b.w/2-2;X<=b.x+b.w/2+2;X+=.1)assert.ok(!blocked(X,b.z,rects),String(X));
 for(const s of [-1,1]){
  assert.ok(blocked(b.x,b.z+s*(b.d/2-.1),rects));
  assert.ok(blocked(b.x+s*b.w/2,b.z+b.d*.35,rects));
 }
 const doors=empressDoorWidths(b.d);
 assert.ok(doors.grant>2&&doors.walter>2);
 for(const p of boxes.filter(q=>Math.abs(q[0]-b.x)<b.w/2-.5&&Math.abs(q[2]-b.z)<b.d/2-.5))assert.ok(p[1]-p[4]/2>=EMPRESS_GROUND_CEILING-1e-8);
 const game=readFileSync('public/game.js','utf8');assert.match(game,/storefrontPhotos.suppressCurrent\(panel=>/);assert.match(game,/b3.z-b3.d\/2/);
});
