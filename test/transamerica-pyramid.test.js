import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {PYRAMID,isPyramidLot,buildTransamericaPyramid} from '../public/transamerica-pyramid.js';

test('Transamerica occupies only the Montgomery/Sansome, Clay/Washington block',()=>{
 for(let r=0;r<10;r++)for(let c=0;c<6;c++)assert.equal(isPyramidLot(r,c),r===5&&c===5);
 const scene=new T.Scene(),rects=[],p=buildTransamericaPyramid(T,scene,(...r)=>rects.push(r));
 assert.deepEqual(rects,[[PYRAMID.x,PYRAMID.z,PYRAMID.base,PYRAMID.base]]);
 scene.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(p.root,true);
 assert.ok(Math.abs(b.max.y-(PYRAMID.height+PYRAMID.plinth))<.01);
 assert.ok(b.min.x>458&&b.max.x<532&&b.min.z>-472&&b.max.z<-408);
 assert.ok(p.windowCount>2000);
 assert.equal(p.windows.count+p.warmWindows.count,p.windowCount);
 p.setNight(true);assert.ok(p.warmWindows.material.emissiveIntensity>0);
 p.setNight(false);assert.equal(p.warmWindows.material.emissiveIntensity,0);
});

test('Pyramid reserves its block and follows night lighting without disrupting existing controllers',async()=>{
 const {readFile}=await import('node:fs/promises');
 const g=await readFile(new URL('../public/game.js',import.meta.url),'utf8');
 assert.ok(g.includes('if(parkLot(row,col,k)||isPyramidLot(row,col))'));
 assert.ok(g.includes('const pyramid=buildTransamericaPyramid(T,scene,rect);'));
 assert.ok(g.includes('night=on;setWindowLights(night);waymoLights.setNight(night);parkVRChess?.setNight(night);pyramid.setNight(night);'));
});
