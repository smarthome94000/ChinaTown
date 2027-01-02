import test from 'node:test';import assert from 'node:assert/strict';
import {createRenderGovernor,VR_FRAMEBUFFER_SCALE,VR_FOVEATION,vrRenderQuality,applyVRRenderQuality,shouldRedrawMiniMap} from '../public/render-performance.js';
test('adaptive renderer lowers only after sustained slow frames and recovers after stable fast frames',()=>{
 const g=createRenderGovernor(2);assert.equal(g.scale,1.6);
 let t=0;g.sample(t);for(let i=0;i<50;i++)g.sample(t+=32);assert.equal(g.scale,1.6);
 for(let i=0;i<50;i++)g.sample(t+=32);assert.ok(g.scale<1.6);
 const low=g.scale;for(let i=0;i<450;i++)g.sample(t+=16);assert.ok(g.scale>low);
 for(let i=0;i<1000;i++)g.sample(t+=48);assert.equal(g.scale,.75);
});
test('VR or hidden tab prevents desktop resolution changes and resets measurements',()=>{
 const g=createRenderGovernor(2);let t=0;for(let i=0;i<200;i++)g.sample(t+=60,false);assert.equal(g.scale,1.6);
 for(let i=0;i<100;i++)g.sample(t+=16);assert.equal(g.scale,1.6);assert.equal(VR_FRAMEBUFFER_SCALE,1);
});
test('minimap redraws on first display, movement, not while hidden or motionless',()=>{
 assert.equal(shouldRedrawMiniMap(null,{x:0,z:0},true),true);
 assert.equal(shouldRedrawMiniMap({x:0,z:0},{x:.1,z:.2},true),false);
 assert.equal(shouldRedrawMiniMap({x:0,z:0},{x:1,z:0},true),true);
 assert.equal(shouldRedrawMiniMap(null,{x:0,z:0},false),false);
});

test('VR clarity uses native runtime size and low foveation; old profile is an opt-in fallback',()=>{
 assert.deepEqual(vrRenderQuality(''),{scale:1,foveation:.1,detail:true});
 assert.equal(VR_FOVEATION,.1);
 assert.deepEqual(vrRenderQuality('?vrQuality=performance'),{scale:.7,foveation:.85,detail:false});
 assert.deepEqual(vrRenderQuality('?vrQuality=invalid'),vrRenderQuality(''));
 assert.ok(vrRenderQuality('').scale**2/vrRenderQuality('?vrQuality=performance').scale**2>2);
});
test('VR settings apply to the XR manager before session creation, including re-entry with fallback',()=>{
 const calls=[],xr={setFramebufferScaleFactor:v=>calls.push(['scale',v]),setFoveation:v=>calls.push(['foveation',v])};
 applyVRRenderQuality(xr,vrRenderQuality(''));
 applyVRRenderQuality(xr,vrRenderQuality('?vrQuality=performance'));
 assert.deepEqual(calls,[['scale',1],['foveation',.1],['scale',.7],['foveation',.85]]);
});
