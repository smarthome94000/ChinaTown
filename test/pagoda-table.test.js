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
test('533 unique intersections on a 27 by 27 cross, center 13 by 13; no corner cutouts playable',()=>{
 const {points,cell,span}=parkChessTablePlan();
 assert.equal(points.length,533);
 assert.equal(new Set(points.map(t=>t.r+','+t.c)).size,533);
 for(let r=0;r<27;r++)assert.equal(points.filter(t=>t.r===r).length,r>=7&&r<=19?27:13);
 assert.equal(points.filter(t=>t.r>=7&&t.r<=19&&t.c>=7&&t.c<=19).length,169);
 for(const t of points){assert.ok(Math.abs(t.x)+cell/2<=span/2+1e-10);assert.ok(Math.abs(t.z)+cell/2<=span/2+1e-10);}
});
