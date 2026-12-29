import test from 'node:test';
import assert from 'node:assert/strict';
import {parkChessTablePlan,gardenLift} from '../public/tea-garden.js';
import {park} from '../public/clay-park.js';
test('pagoda chess table is four feet square, three feet high from the raised deck',()=>{
 const p=parkChessTablePlan();
 assert.ok(Math.abs(p.width-1.2192)<1e-10);assert.ok(Math.abs(p.height-.9144)<1e-10);
 assert.equal(p.deck,gardenLift(park.x,park.z));
 assert.ok(p.width<2*15*.3048);assert.ok(p.span<p.width);
});
test('board contains 192 unique cells, eight-by-eight center and four eight-by-four sections',()=>{
 const {tiles,cell,span}=parkChessTablePlan();
 assert.equal(tiles.length,192);
 assert.equal(new Set(tiles.map(t=>t.r+','+t.c)).size,192);
 for(let r=0;r<16;r++)assert.equal(tiles.filter(t=>t.r===r).length,r>=4&&r<12?16:8);
 const center=tiles.filter(t=>t.r>=4&&t.r<12&&t.c>=4&&t.c<12);assert.equal(center.length,64);
 for(const t of tiles){assert.ok(Math.abs(t.x)+cell/2<=span/2+1e-10);assert.ok(Math.abs(t.z)+cell/2<=span/2+1e-10);}
 assert.equal(tiles.filter(t=>t.r<4&&t.c>=4&&t.c<12).length,32);
 assert.ok(Math.abs(tiles.find(t=>t.r===4&&t.c===4).z-tiles.find(t=>t.r===3&&t.c===4).z-2*cell)<1e-10);
});
