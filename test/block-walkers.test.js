import test from 'node:test';
import assert from 'node:assert/strict';
import {makeBlueWalkers,makeAdditionalWalkers,advanceBlockWalker,AVATAR_NAMES} from '../public/block-walker-routes.js';
import {northSouth,STEP_X,STEP_Z,ROWS,COLS} from '../public/layout.js';
import {nsRules,ewRules} from '../public/road-rules.js';
const rng=()=>{let x=123456;return ()=>((x=Math.imul(1664525,x)+1013904223|0)>>>0)/4294967296;};
test('seven blue walkers, one per north-south street, staggered rows and speeds',()=>{
 const agents=makeBlueWalkers(rng());assert.equal(agents.length,7);assert.deepEqual(agents.map(a=>a.street),northSouth);
 assert.equal(new Set(agents.map(a=>a.s)).size,7);assert.equal(new Set(agents.map(a=>Math.floor(-a.z/STEP_Z))).size,7);
 for(const a of agents){assert.equal(a.axis,'z');assert.equal(Math.abs(a.x-a.index*STEP_X),nsRules[a.index].half+2);assert.equal(a.lo,-ROWS*STEP_Z+ewRules[ROWS].half);assert.equal(a.hi,-ewRules[0].half);}
});
test('30 random additional walkers: exactly 3 per each of the 10 designs',()=>{
 const agents=makeAdditionalWalkers(rng());assert.equal(agents.length,30);
 for(const name of AVATAR_NAMES)assert.equal(agents.filter(a=>a.design===name).length,3);
 assert.ok(agents.some(a=>a.axis==='x')&&agents.some(a=>a.axis==='z'));assert.equal(new Set(agents.map(a=>a.progress)).size,30);
});
test('both route endpoints reverse without teleporting; fixed street maintained',()=>{
 for(const a of [...makeBlueWalkers(rng()),...makeAdditionalWalkers(rng())]){
  const fixed=a.fixed,axis=a.axis,span=a.hi-a.lo; a.progress=a.hi-.1;a.d=1;advanceBlockWalker(a,.2/a.s);assert.ok(Math.abs(a.progress-(a.hi-.1))<1e-8);assert.equal(a.d,-1);
  a.progress=a.lo+.1;a.d=-1;advanceBlockWalker(a,.2/a.s);assert.ok(Math.abs(a.progress-(a.lo+.1))<1e-8);assert.equal(a.d,1);
  advanceBlockWalker(a,15*span/a.s);assert.ok(a.progress>=a.lo&&a.progress<=a.hi);assert.equal(axis==='z'?a.x:a.z,fixed);
 }
});
