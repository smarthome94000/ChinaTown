import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {windowPool,windowLightSampler,isWindowGlass} from '../public/district-window-lighting.js';
import {teaGarden} from '../public/tea-garden.js';
test('only Stockton–Grant Sacramento–Jackson blocks have separate 82.5% quotas',()=>{
 const pools=[windowPool(220,-360),windowPool(220,-440),windowPool(220,-520)];
 assert.equal(new Set(pools).size,3);
 for(const [x,z] of [[170,-440],[280,-440],[220,-310],[220,-570]])assert.equal(windowPool(x,z),'city');
 assert.equal(isWindowGlass('#385454'),true);assert.equal(isWindowGlass('#36494c'),true);assert.equal(isWindowGlass('#dfceae'),false);
 const keys=[...pools,'city'],group={pools:keys.flatMap(key=>Array(200).fill(key))};
 let state=27;const sample=windowLightSampler([group],()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296));
 for(const key of keys){let on=0;for(let i=0;i<200;i++)on+=Number(sample(key));assert.equal(on,key==='city'?150:165);}
});
test('park pavilion roof glows softly green and warm fill is night-only',()=>{
 const scene=new T.Scene(),update=teaGarden(T,scene,()=>{}),roof=scene.getObjectByName('Pavilion jade roof'),lights=[];
 scene.traverse(o=>{if(o.name==='Pavilion soft architectural fill')lights.push(o);});
 assert.equal(roof.material.emissiveIntensity,0);assert.equal(lights.length,2);
 assert.ok(lights.every(l=>l.intensity===0));
 update.setNight(true);assert.equal(roof.material.emissive.getHex(),0x38be72);assert.equal(roof.material.emissiveIntensity,.32);assert.ok(lights.every(l=>l.intensity===12));
 update.setNight(false);assert.equal(roof.material.emissiveIntensity,0);assert.ok(lights.every(l=>l.intensity===0));
});
