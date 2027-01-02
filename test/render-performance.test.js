import test from 'node:test';import assert from 'node:assert/strict';
import {createRenderGovernor,VR_FRAMEBUFFER_SCALE,VR_FOVEATION,vrRenderQuality,applyVRRenderQuality,createVRTextureClarity,createVRFrameGovernor,vrAdaptiveFoveation,vrSharpMapChunk,createVRSharpMaps,streetLampCount,shouldRedrawMiniMap,surfaceDetailLevel} from '../public/render-performance.js';
test('adaptive renderer lowers only after sustained slow frames and recovers after stable fast frames',()=>{
 const g=createRenderGovernor(2);assert.equal(g.scale,1.6);
 let t=0;g.sample(t);for(let i=0;i<50;i++)g.sample(t+=32);assert.equal(g.scale,1.6);
 for(let i=0;i<50;i++)g.sample(t+=32);assert.ok(g.scale<1.6);
 const low=g.scale;for(let i=0;i<450;i++)g.sample(t+=16);assert.ok(g.scale>low);
 for(let i=0;i<1000;i++)g.sample(t+=48);assert.equal(g.scale,.75);
});
test('VR or hidden tab prevents desktop resolution changes and resets measurements',()=>{
 const g=createRenderGovernor(2);let t=0;for(let i=0;i<200;i++)g.sample(t+=60,false);assert.equal(g.scale,1.6);
 for(let i=0;i<100;i++)g.sample(t+=16);assert.equal(g.scale,1.6);assert.equal(VR_FRAMEBUFFER_SCALE,1.1);
});
test('minimap redraws on first display, movement, not while hidden or motionless',()=>{
 assert.equal(shouldRedrawMiniMap(null,{x:0,z:0},true),true);
 assert.equal(shouldRedrawMiniMap({x:0,z:0},{x:.1,z:.2},true),false);
 assert.equal(shouldRedrawMiniMap({x:0,z:0},{x:1,z:0},true),true);
 assert.equal(shouldRedrawMiniMap(null,{x:0,z:0},false),false);
});

test('VR clarity uses modest supersampling and zero foveation; old profile is an opt-in fallback',()=>{
 assert.deepEqual(vrRenderQuality(''),{scale:1.1,foveation:0,detail:true});
 assert.deepEqual(vrRenderQuality('?vrQuality=balanced'),{scale:1,foveation:.1,detail:true});
 assert.deepEqual(vrRenderQuality('?vrQuality=phase2'),{scale:1.1,foveation:0,detail:true});
 assert.deepEqual(vrRenderQuality('?vrQuality=maximum'),{scale:1.3,foveation:0,detail:true});
 assert.equal(VR_FOVEATION,0);
 assert.deepEqual(vrRenderQuality('?vrQuality=performance'),{scale:.7,foveation:.85,detail:false});
 assert.deepEqual(vrRenderQuality('?vrQuality=invalid'),vrRenderQuality(''));
 assert.ok(vrRenderQuality('').scale**2/vrRenderQuality('?vrQuality=performance').scale**2>2);
});
test('VR settings apply to the XR manager before session creation, including re-entry with fallback',()=>{
 const calls=[],xr={setFramebufferScaleFactor:v=>calls.push(['scale',v]),setFoveation:v=>calls.push(['foveation',v])};
 applyVRRenderQuality(xr,vrRenderQuality(''));
 applyVRRenderQuality(xr,vrRenderQuality('?vrQuality=performance'));
 assert.deepEqual(calls,[['scale',1.1],['foveation',0],['scale',.7],['foveation',.85]]);
});

test('VR street lamp count restores night illumination without desktop shadow costs',()=>{
 assert.equal(streetLampCount(true,false,true,true),6);
 assert.equal(streetLampCount(false,true,true,true),3);
 assert.equal(streetLampCount(false,true,false,true),0);
 assert.equal(streetLampCount(false,true,true,false),0);
 assert.equal(streetLampCount(false,false,true,true),0);
});
test('VR color map filtering respects caps, skips video/nearest, discovers late textures and restores desktop originals',()=>{
 const T={LinearFilter:1,LinearMipmapLinearFilter:2,LinearMipmapNearestFilter:3};
 const mk=(extra={})=>({isTexture:true,generateMipmaps:true,magFilter:1,minFilter:2,anisotropy:4,...extra});
 const a=mk(),b=mk({isVideoTexture:true}),c=mk({magFilter:9}),d=mk({anisotropy:16}),late=mk({anisotropy:1,minFilter:3});
 const objects=[a,b,c,d].map(map=>({material:{map}}));
 const scene={traverse:f=>objects.forEach(f)};
 const clarity=createVRTextureClarity(T);
 clarity.scan(scene,16);assert.equal(a.anisotropy,16);assert.equal(b.anisotropy,4);assert.equal(c.anisotropy,4);assert.equal(d.anisotropy,16);
 objects.push({material:[{map:late},{map:a}]});clarity.scan(scene,16);assert.equal(late.anisotropy,16);assert.equal(late.minFilter,2);
 clarity.restore();assert.equal(a.anisotropy,4);assert.equal(late.anisotropy,1);assert.equal(late.minFilter,3);assert.equal(d.anisotropy,16);
 clarity.scan(scene,2);assert.equal(a.anisotropy,4);assert.equal(late.anisotropy,2);clarity.restore();assert.equal(late.anisotropy,1);
});

test('300–400 foot clarity target remains inside original haze-free street range and improved pixel sampling',()=>{
 const baseline=vrRenderQuality('?vrQuality=balanced'),clarity=vrRenderQuality(''),maximum=vrRenderQuality('?vrQuality=maximum');
 for(const distanceFeet of [50,100,200,300,400]){
  const meters=distanceFeet*.3048;
  assert.ok(meters<180);
  // Ideal projected pixel coverage scales linearly with render target size;
  // this is a sampling comparison, not a physical-headset visual test.
  const project=profile=>profile.scale*1000/ meters;
  assert.ok(project(clarity)>project(baseline));
  assert.ok(project(maximum)>project(clarity));
 }
});

test('VR governor reduces costly detail after sustained slow frames and recovers gradually',()=>{
 const g=createVRFrameGovernor();let t=0;g.sample(t,90);
 for(let i=0;i<130;i++)g.sample(t+=20,90);
 assert.equal(g.level,1);assert.equal(vrAdaptiveFoveation(0,g.level),0);
 for(let i=0;i<130;i++)g.sample(t+=20,90);
 assert.equal(g.level,2);assert.equal(vrAdaptiveFoveation(0,g.level),.25);
 for(let i=0;i<1050;i++)g.sample(t+=1000/90,90);
 assert.equal(g.level,0);g.reset();assert.equal(g.level,0);assert.equal(vrAdaptiveFoveation(.85,2),.85);
});
test('VR sign sharpening preserves original shader alpha and color logic, only patches selected maps and restores hooks',()=>{
 const chunk='#ifdef USE_MAP\nvec4 sampledDiffuseColor = texture2D( map, vMapUv );\ndiffuseColor *= sampledDiffuseColor;\n#endif';
 const patched=vrSharpMapChunk(chunk);assert.ok(patched.includes('vMapUv, -0.35'));assert.ok(patched.includes('diffuseColor *= sampledDiffuseColor;'));assert.equal(vrSharpMapChunk('unexpected'),null);
 const hook=function(s){s.called=true;},key=()=> 'original';
 const mk=()=>({isMeshBasicMaterial:true,map:{generateMipmaps:true},onBeforeCompile:hook,customProgramCacheKey:key});
 const sign=mk(),other=mk(),scene={traverse:f=>{f({name:'street name: Bush',material:sign});f({name:'vehicle',material:other});}};
 const sharp=createVRSharpMaps({ShaderChunk:{map_fragment:chunk}});
 sharp.scan(scene);const shader={fragmentShader:'#include <map_fragment>'};sign.onBeforeCompile(shader);assert.equal(shader.called,true);assert.ok(shader.fragmentShader.includes('-0.35'));assert.equal(other.onBeforeCompile,hook);
 sharp.restore();assert.equal(sign.onBeforeCompile,hook);assert.equal(sign.customProgramCacheKey,key);
});

test('daytime VR retains coarse material detail at intermediate load only',()=>{
 for(const night of [true,false]){
  assert.equal(surfaceDetailLevel(true,false,2,night),1);
  assert.equal(surfaceDetailLevel(false,true,0,night),1);
  assert.equal(surfaceDetailLevel(false,true,2,night),0);
  assert.equal(surfaceDetailLevel(false,false,1,night),0);
 }
 assert.equal(surfaceDetailLevel(false,true,1,true),0);
 assert.equal(surfaceDetailLevel(false,true,1,false),.35);
});
