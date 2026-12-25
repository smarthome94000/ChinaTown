import {test} from 'node:test';import assert from 'node:assert/strict';import {COLS,ROWS,northSouth,eastWest,shops,identify,blocked} from '../public/layout.js';
test('32 blocks and named street grid',()=>{assert.equal(COLS*ROWS,32);assert.equal(northSouth.length,COLS+1);assert.equal(eastWest.length,ROWS+1);assert.equal(identify(180,0),'Grant Ave & Bush St');assert.equal(eastWest[1],'Pine St')});
test('eight unique shops',()=>{assert.equal(shops.length,8);assert.equal(new Set(shops.map(s=>s.name)).size,8);assert.ok(shops.every(s=>s.items.length===2))});
test('collision and open gap',()=>{const walls=[{x:5,z:0,w:2,d:10},{x:-5,z:0,w:2,d:10}];assert.equal(blocked(5,1,walls),true);assert.equal(blocked(0,1,walls),false)});
