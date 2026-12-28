import test from 'node:test';
import assert from 'node:assert/strict';
import {marketWallArtLayout} from '../public/market-wall-art.js';
test('north pictures fill the interior wall without gaps or wall overlap',()=>{
 const [a,b]=marketWallArtLayout(20,30,20,24);
 assert.equal(a.rotation,0);assert.equal(b.rotation,0);
 assert.ok(Math.abs(a.x+a.width/2-(b.x-b.width/2))<1e-9);
 assert.ok(a.x-a.width/2>10.225);assert.ok(b.x+b.width/2<29.775);
 assert.ok(a.y+a.height/2<3.8);assert.ok(a.y-a.height/2>.176);
 assert.equal(a.z,18.23);
});
test('west posters remain square, one foot below ceiling, to left of shelf',()=>{
 for(const d of [18,24,30]){
 const [,,a,b]=marketWallArtLayout(20,30,20,d);
 for(const p of [a,b]){assert.equal(p.width,p.height);assert.equal(p.rotation,Math.PI/2);assert.ok(Math.abs(3.8-(p.y+p.height/2)-.3048)<1e-9);assert.ok(p.z-p.width/2>28);assert.ok(p.z+p.width/2<30+d/2);assert.ok(p.y-p.height/2>.176);assert.equal(p.x,10.23);}
 assert.ok(a.z-a.width/2>b.z+b.width/2);
 }
});
