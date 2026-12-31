import test from 'node:test';
import assert from 'node:assert/strict';
import {STEP_X,STEP_Z,northSouth,eastWest} from '../public/layout.js';
import {STREET_VARIANTS,variantSpec,createStreetAmbienceSelector,streetLocation} from '../public/street-ambience.js';
import {createCitySound} from '../public/city-sound.js';
import {createCityAmbience,AMBIENCE_GAIN} from '../public/city-ambience.js';
test('all 18 named streets have six stable balanced volume variants, three streets each',()=>{
 assert.equal(STREET_VARIANTS.ns.length,northSouth.length);assert.equal(STREET_VARIANTS.ew.length,eastWest.length);
 const all=[...STREET_VARIANTS.ns,...STREET_VARIANTS.ew];
 for(let i=1;i<=6;i++){assert.equal(all.filter(v=>v===i).length,3);assert.equal(variantSpec(i).baseClip,Math.ceil(i/2));assert.equal(variantSpec(i).volume,i%2?.8:.85);}
});
test('every crossing chooses one street once and follows actual exit on either axis',()=>{
 for(let c=0;c<northSouth.length;c++)for(let r=0;r<eastWest.length;r++)for(const coin of [.1,.9]){
  let rolls=0;const s=createStreetAmbienceSelector(()=>{rolls++;return coin});
  const x=c*STEP_X,z=-r*STEP_Z;
  const cross={x,z},ns={x,z:z+(r===0?-30:30)},ew={x:x+(c===0?30:-30),z};
  assert.equal(s.select(ns).name,northSouth[c]);assert.equal(rolls,0);
  assert.equal(s.select(cross).name,coin<.5?northSouth[c]:eastWest[r]);
  for(let i=0;i<10;i++)s.select({x:x+1,z:z+1});
  assert.equal(rolls,1);assert.equal(s.select(ns).name,northSouth[c]);
  s.select(cross);assert.equal(rolls,2);assert.equal(s.select(ew).name,eastWest[r]);
 }
});
test('actual street assignment is stable along its length outside crossings',()=>{
 for(let c=0;c<northSouth.length;c++){const s=createStreetAmbienceSelector();for(let r=0;r<eastWest.length-1;r++)assert.equal(s.select({x:c*STEP_X,z:-r*STEP_Z-STEP_Z/2}).variant,STREET_VARIANTS.ns[c]);}
 for(let r=0;r<eastWest.length;r++){const s=createStreetAmbienceSelector();for(let c=0;c<northSouth.length-1;c++)assert.equal(s.select({x:c*STEP_X+STEP_X/2,z:-r*STEP_Z}).variant,STREET_VARIANTS.ew[r]);}
 assert.equal(streetLocation({x:NaN,z:0}),null);
});
test('two background options persist and are mutually exclusive, with both-off permitted',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
 const s=createCitySound({storage});assert.equal(s.ambienceMuted,false);assert.equal(s.ambienceTwoMuted,true);
 s.setAmbienceTwoMuted(false);assert.equal(s.ambienceMuted,true);assert.equal(s.ambienceTwoMuted,false);
 const s2=createCitySound({storage});assert.equal(s2.ambienceMuted,true);assert.equal(s2.ambienceTwoMuted,false);
 s2.setAmbienceTwoMuted(true);assert.equal(s2.ambienceMuted,true);assert.equal(s2.ambienceTwoMuted,true);
 s2.setAmbienceMuted(false);assert.equal(s2.ambienceMuted,false);assert.equal(s2.ambienceTwoMuted,true);
});
test('Sound 2 fetches three beds, applies only volume variance and fades across streets',async()=>{
 const urls=[],gains=[],sources=[];
 const ctx={currentTime:0,destination:{},decodeAudioData:async()=>({duration:30}),createGain:()=>({gain:{value:0,setTargetAtTime(v){gains.push(v)}},connect(){},disconnect(){}}),createBufferSource:()=>({playbackRate:{value:1},connect(){},disconnect(){},start(){sources.push(this)},stop(){}})};
 const s=createCityAmbience({variant:2,random:()=>.1,fetcher:async url=>{urls.push(String(url));return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}}});
 s.setMuted(false);s.update({listener:{x:0,z:-40},active:true});await s.load(ctx);
 assert.equal(urls.length,3);assert.equal(sources.length,1);assert.equal(sources[0].playbackRate.value,1);assert.ok(Math.abs(gains.at(-1)-AMBIENCE_GAIN*.85)<1e-10);
 ctx.currentTime=1;s.update({listener:{x:90,z:-40},active:true});assert.equal(sources.length,2);assert.equal(sources[1].playbackRate.value,1);assert.ok(Math.abs(gains.at(-1)-AMBIENCE_GAIN*.8)<1e-10);
 s.setMuted(true);assert.equal(gains.at(-1),0);
});
