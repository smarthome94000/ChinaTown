import test from 'node:test';import assert from 'node:assert/strict';
import {createRenderGovernor,VR_FRAMEBUFFER_SCALE,shouldRedrawMiniMap} from '../public/render-performance.js';
test('adaptive renderer lowers only after sustained slow frames and recovers after stable fast frames',()=>{
 const g=createRenderGovernor(2);assert.equal(g.scale,1.6);
 let t=0;g.sample(t);for(let i=0;i<50;i++)g.sample(t+=32);assert.equal(g.scale,1.6);
 for(let i=0;i<50;i++)g.sample(t+=32);assert.ok(g.scale<1.6);
 const low=g.scale;for(let i=0;i<450;i++)g.sample(t+=16);assert.ok(g.scale>low);
 for(let i=0;i<1000;i++)g.sample(t+=48);assert.equal(g.scale,.75);
});
test('VR or hidden tab prevents desktop resolution changes and resets measurements',()=>{
 const g=createRenderGovernor(2);let t=0;for(let i=0;i<200;i++)g.sample(t+=60,false);assert.equal(g.scale,1.6);
 for(let i=0;i<100;i++)g.sample(t+=16);assert.equal(g.scale,1.6);assert.equal(VR_FRAMEBUFFER_SCALE,.7);
});
test('minimap redraws on first display, movement, not while hidden or motionless',()=>{
 assert.equal(shouldRedrawMiniMap(null,{x:0,z:0},true),true);
 assert.equal(shouldRedrawMiniMap({x:0,z:0},{x:.1,z:.2},true),false);
 assert.equal(shouldRedrawMiniMap({x:0,z:0},{x:1,z:0},true),true);
 assert.equal(shouldRedrawMiniMap(null,{x:0,z:0},false),false);
});
