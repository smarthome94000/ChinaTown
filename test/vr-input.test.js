import {test} from 'node:test';import assert from 'node:assert/strict';import {stickAxes,moveDelta,snapDirection} from '../public/vr-input.js';
test('VR sticks have a dead zone and support standard and fallback mappings',()=>{assert.deepEqual(stickAxes([0,0,.1,.1]),{x:0,y:0});assert.deepEqual(stickAxes([0,0,0,-1]),{x:0,y:-1});assert.deepEqual(stickAxes([1,0]),{x:1,y:0})});
test('VR forward goes north at default heading; yaw rotates locomotion',()=>{const d=moveDelta(0,-1,0,.05);assert.ok(d.z<0);assert.ok(Math.abs(d.x)<1e-9);assert.ok(moveDelta(0,-1,Math.PI/2,.05).x<0)});
test('VR snap turn fires once until stick released',()=>{assert.equal(snapDirection(.9,false),1);assert.equal(snapDirection(-.9,false),-1);assert.equal(snapDirection(.9,true),0);assert.equal(snapDirection(.3,false),0)});
