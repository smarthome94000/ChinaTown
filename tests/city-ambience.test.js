import test from 'node:test';
import assert from 'node:assert/strict';
import {bounds} from '../public/layout.js';
import {ambienceTargets,ZONE_CLIPS,AMBIENCE_GAIN,createCityAmbience} from '../public/city-ambience.js';
const xw=(bounds.maxX-bounds.minX)/3,zd=(bounds.maxZ-bounds.minZ)/3;
const center=(c,r)=>({x:bounds.minX+(c+.5)*xw,z:bounds.maxZ-(r+.5)*zd});
test('all nine zone centers get a different stable supplied clip',()=>{
 const result=[];
 for(let r=0;r<3;r++)for(let c=0;c<3;c++){const t=ambienceTargets(center(c,r));assert.equal(t.length,1);assert.equal(t[0].gain,AMBIENCE_GAIN);result.push(t[0].clip);}
 assert.deepEqual(result,ZONE_CLIPS);assert.deepEqual([...result].sort((a,b)=>a-b),[1,2,3,4,5,6,7,9,10]);
});
test('zone boundaries crossfade with constant power without discontinuities',()=>{
 const x=bounds.minX+xw,z=bounds.maxZ-zd;
 const t=ambienceTargets({x,z});assert.equal(t.length,4);
 assert.ok(Math.abs(t.reduce((s,v)=>s+v.gain**2,0)-AMBIENCE_GAIN**2)<1e-10);
 for(const dx of [-9,-8,-1,0,1,8,9]){const a=ambienceTargets({x:x+dx,z:center(0,0).z});assert.ok(Math.abs(a.reduce((s,v)=>s+v.gain**2,0)-AMBIENCE_GAIN**2)<1e-10);}
 const a=ambienceTargets({x:x-9,z:center(0,0).z}),b=ambienceTargets({x:x-8.999,z:center(0,0).z});
 assert.ok(Math.abs(a[0].gain-b[0].gain)<.001);
});
test('independent mute, shelter, inactive and invalid positions',()=>{
 const p=center(0,0);assert.deepEqual(ambienceTargets(p,{muted:true}),[]);assert.deepEqual(ambienceTargets(p,{active:false}),[]);assert.deepEqual(ambienceTargets({x:NaN,z:0}),[]);
 assert.equal(ambienceTargets(p,{sheltered:true})[0].gain,AMBIENCE_GAIN*.35);
});
test('load once, play only audible zones, fade, mute and retire voices',async()=>{
 let starts=0,stops=0,fetches=0;
 const gains=[];
 const ctx={currentTime:0,destination:{},decodeAudioData:async()=>({duration:12}),createGain(){return {gain:{value:0,setTargetAtTime(v){gains.push(v)}},connect(){},disconnect(){}}},createBufferSource(){return {connect(){},disconnect(){},start(){starts++},stop(){stops++}}}};
 const ambience=createCityAmbience({fetcher:async()=>{fetches++;return{ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}}});
 ambience.update({listener:center(0,0)});assert.equal(fetches,0);
 await ambience.load(ctx);await ambience.load(ctx);assert.equal(fetches,9);assert.equal(starts,1);
 ctx.currentTime=1;ambience.update({listener:center(1,0),active:true});assert.equal(starts,2);
 ctx.currentTime=3;ambience.update({listener:center(1,0),active:true});assert.equal(stops,1);
 ambience.setMuted(true);assert.equal(gains.at(-1),0);
 ctx.currentTime=5;ambience.update({listener:center(1,0),active:true});assert.equal(stops,2);
});
