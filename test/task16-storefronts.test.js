import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {STOREFRONT_FILES,storefrontVariant,storefrontPanel} from '../public/storefront-photos.js';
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
