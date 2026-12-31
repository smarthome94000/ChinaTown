import {test} from 'node:test';import assert from 'node:assert/strict';import {stickAxes,moveDelta,snapDirection} from '../public/vr-input.js';
test('VR sticks have a dead zone and support standard and fallback mappings',()=>{assert.deepEqual(stickAxes([0,0,.1,.1]),{x:0,y:0});assert.deepEqual(stickAxes([0,0,0,-1]),{x:0,y:-1});assert.deepEqual(stickAxes([1,0]),{x:1,y:0})});
test('VR forward goes north at default heading; yaw rotates locomotion',()=>{const d=moveDelta(0,-1,0,.05);assert.ok(d.z<0);assert.ok(Math.abs(d.x)<1e-9);assert.ok(moveDelta(0,-1,Math.PI/2,.05).x<0)});
test('VR snap turn fires once until stick released',()=>{assert.equal(snapDirection(.9,false),1);assert.equal(snapDirection(-.9,false),-1);assert.equal(snapDirection(.9,true),0);assert.equal(snapDirection(.3,false),0)});

import {movementFrame,VR_WALK_SPEED} from '../public/vr-input.js';
test('VR walking covers the same distance at 10 FPS and 90 FPS with collision-safe steps',()=>{
 function travel(fps){let z=0;for(let f=0;f<fps;f++){const {steps,step}=movementFrame(1/fps);assert.ok(step<=.05);for(let k=0;k<steps;k++)z+=moveDelta(0,-1,0,step).z;}return z;}
 assert.ok(Math.abs(travel(10)-travel(90))<1e-9);assert.ok(Math.abs(travel(10)+VR_WALK_SPEED)<1e-9);
 assert.equal(movementFrame(5).steps,3);assert.equal(movementFrame(NaN).step,0);
});
