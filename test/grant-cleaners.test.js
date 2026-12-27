import test from 'node:test';
import assert from 'node:assert/strict';
import {eastWest,GATE_X,STEP_Z,GRANT_ROAD_HALF} from '../public/layout.js';
import {ewRules} from '../public/road-rules.js';
import {cleanerPlacements,CLEANER_HEIGHT,CORNER_INSET,sweepFrame,sutterCornerCap} from '../public/grant-cleaners.js';
test('eleven four-foot cleaners exactly two feet inward of southwest Grant corners',()=>{
 const robots=cleanerPlacements();
 assert.equal(robots.length,11);
 assert.deepEqual(robots.map(r=>r.street),eastWest);
 assert.equal(CLEANER_HEIGHT,1.2192);
 assert.equal(CORNER_INSET,.6096);
 for(const p of robots){
  assert.ok(Math.abs(GATE_X-GRANT_ROAD_HALF-p.x-CORNER_INSET)<1e-10);
  assert.ok(Math.abs(p.z+p.row*STEP_Z-ewRules[p.row].half-CORNER_INSET)<1e-10);
  assert.equal(p.y,.17);
 }
 const cap=sutterCornerCap(),p=robots[0];assert.ok(Math.abs(p.x-cap.x)<cap.w/2&&Math.abs(p.z-cap.z)<cap.d/2);
});
test('five sweeping stances loop with independent phases',()=>{
 assert.deepEqual([.01,.21,.41,.61,.81].map(t=>sweepFrame(t)),[0,1,2,3,4]);
 assert.equal(sweepFrame(.21),sweepFrame(1.21));
 assert.notEqual(sweepFrame(.01,0),sweepFrame(.01,.37));
});
