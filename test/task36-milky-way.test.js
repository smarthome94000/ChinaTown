import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import { makeMilkyWayPixels, makeStarField, makeSkyDecorations, GALAXY_WIDTH, GALAXY_HEIGHT } from '../public/milky-way.js';
test('night panorama is deterministic, opaque and naturally dark',()=>{
 const width=128,height=64, a=makeMilkyWayPixels(width,height),b=makeMilkyWayPixels(width,height);
 assert.deepEqual(a,b);assert.equal(a.length,width*height*4);
 let brightness=0,bright=0;
 for(let i=0;i<a.length;i+=4){assert.equal(a[i+3],255);brightness+=(a[i]+a[i+1]+a[i+2])/3;if(a[i+2]>100)bright++;}
 assert.ok(brightness/(width*height)<60);
 assert.ok(bright>0&&bright<width*height*.1);
});

test('4K panorama has dark poles without longitude discontinuities',()=>{assert.equal(GALAXY_WIDTH,4096);assert.equal(GALAXY_HEIGHT,2048);const w=128,h=64,p=makeMilkyWayPixels(w,h);for(const v of [0,h-1])for(let x=1;x<w;x++)for(let c=0;c<3;c++)assert.ok(Math.abs(p[(v*w+x)*4+c]-p[v*w*4+c])<=1);});
test('separate rotating star field uses 13500 small round colored points instead of large blurred spots',()=>{const stars=makeStarField(T),g=stars.geometry,m=stars.material;assert.equal(stars.name,'Task 36 rotating star field');assert.equal(g.attributes.position.count,13500);assert.equal(g.attributes.color.count,13500);assert.ok(m.vertexColors);assert.equal(m.sizeAttenuation,false);assert.ok(m.size<2);assert.equal(m.map.image.width,16);assert.equal(m.map.image.data[3],0);const c=g.attributes.color;let low=1,high=0;for(let i=0;i<c.count;i++){low=Math.min(low,c.getX(i));high=Math.max(high,c.getX(i));}assert.ok(high-low>.5);stars.geometry.dispose();m.map.dispose();m.dispose();});

test('editable celestial objects are disabled by default and can be placed independently on the rotating sky',()=>{const blank=makeSkyDecorations(T);assert.equal(blank.children.length,0);const layer=makeSkyDecorations(T,[{name:'Example star',kind:'star',longitudeDeg:4,latitudeDeg:20,radius:1},{name:'Example planet',kind:'planet',longitudeDeg:194,latitudeDeg:-30,radius:10},{name:'Example satellite',kind:'satellite',longitudeDeg:95,latitudeDeg:42,radius:3}]);assert.equal(layer.children.length,3);for(const o of layer.children)assert.ok(Math.abs(o.position.length()-1700)<1e-9);assert.equal(layer.getObjectByName('Example satellite').children.length,3);});
