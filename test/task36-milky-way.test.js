import test from 'node:test';
import assert from 'node:assert/strict';
import { makeMilkyWayPixels } from '../public/milky-way.js';
test('night panorama is deterministic, opaque and naturally dark',()=>{
 const width=128,height=64, a=makeMilkyWayPixels(width,height),b=makeMilkyWayPixels(width,height);
 assert.deepEqual(a,b);assert.equal(a.length,width*height*4);
 let brightness=0,bright=0;
 for(let i=0;i<a.length;i+=4){assert.equal(a[i+3],255);brightness+=(a[i]+a[i+1]+a[i+2])/3;if(a[i+2]>100)bright++;}
 assert.ok(brightness/(width*height)<60);
 assert.ok(bright>0&&bright<width*height*.1);
});
