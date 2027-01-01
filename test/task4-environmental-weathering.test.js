import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {advanceSurfaceWeather,makeShelterMask,createSurfaceWeathering} from '../public/task4-environmental-weathering.js';
test('snow builds and melts progressively, wetness independent',()=>{
 let s={snow:0,wet:0};
 for(let i=0;i<600;i++)s=advanceSurfaceWeather(s,{snow:.8,rain:0},.1);
 assert.ok(s.snow>.9&&s.snow<1);assert.equal(s.wet,0);
 const before=s.snow;s=advanceSurfaceWeather(s,{snow:0,rain:.82},.1);
 assert.ok(s.snow<before&&s.snow>.9&&s.wet>0);
 for(let i=0;i<4000;i++)s=advanceSurfaceWeather(s,{snow:0,rain:0},.1);
 assert.deepEqual(s,{snow:0,wet:0});
});
test('shelter mask excludes pavement and includes roofs, explicit pavilion',()=>{
 const b=new Map([['roof',[[5,4,5,4,.4,4,0]]],['ground',[[12,.1,12,24,.2,24,0]]]]);
 const m=makeShelterMask(b,{minX:0,minZ:0,maxX:20,maxZ:20},20,[{x:13,z:13,w:4,d:4}]);
 assert.equal(m[5*20+5],255);assert.equal(m[13*20+13],255);assert.equal(m[0],0);
});
test('shared PBR shader preserves existing hooks and does not recompile per frame',()=>{
 const w=createSurfaceWeathering(T,{batches:new Map(),bounds:{minX:0,minZ:0,maxX:10,maxZ:10}});
 const mat=new T.MeshStandardMaterial();let called=0;mat.onBeforeCompile=()=>called++;
 w.attach(mat,{existingRoadWetness:true});
 const shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
 mat.onBeforeCompile(shader);assert.equal(called,1);
 assert.match(shader.vertexShader,/instanceMatrix\*t4Position/);
 assert.match(shader.fragmentShader,/roughnessFactor=mix/);
 assert.match(shader.fragmentShader,/t4Damp=0\./);
 const v=mat.version;w.update(.1,{snow:.8});assert.ok(shader.uniforms.t4Snow.value>0);assert.equal(mat.version,v);
 w.attach(mat);assert.equal(mat.version,v);
});
