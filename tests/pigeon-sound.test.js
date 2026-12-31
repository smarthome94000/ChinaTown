import test from 'node:test';import assert from 'node:assert/strict';
import {pickPigeonClip,pigeonTarget,collectPigeonTargets,createPigeonSound,MAX_PIGEON_VOICES} from '../public/pigeon-sound.js';
const listener={x:0,y:1.5,z:0},forward={x:0,z:-1};
test('grounded calls remain separate from sustained flying',()=>{assert.equal(pickPigeonClip(false),'coo');assert.equal(pickPigeonClip(true),'flight');});
test('sound travels from current bird position; hides distant or invisible groups',()=>{const near={x:2,y:0,z:0},far={x:14,y:0,z:0};assert.equal(pigeonTarget(near,listener,forward).pan,1);assert.ok(pigeonTarget(near,listener,forward).gain>pigeonTarget(far,listener,forward).gain);assert.equal(pigeonTarget({x:21,y:0,z:0},listener,forward),null);assert.equal(collectPigeonTargets([{mesh:{visible:false},soundPoints:[near]}],listener,forward).length,0);});
test('load once; flight loops persist, fade on landing, play landing once, and mute',async()=>{
 let fetches=0;const sources=[],gains=[];
 const ctx={currentTime:1,destination:{},decodeAudioData:async()=>({duration:4.5}),createGain:()=>({gain:{value:0,setTargetAtTime(v){gains.push(v)}},connect(){}}),createStereoPanner:()=>({pan:{setTargetAtTime(){}},connect(){}}),createBufferSource:()=>{const s={connect(){},start(){sources.push(this)},stop(){this.stopped=true},playbackRate:{value:1}};return s}};
 const s=createPigeonSound({random:()=>0,fetcher:async()=>{fetches++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(1)}}});await s.load(ctx);await s.load(ctx);assert.equal(fetches,3);
 const a={x:2,y:0,z:0,flying:true},b={x:3,y:0,z:0,flying:true},c={x:4,y:0,z:0,flying:true};
 const input={pigeonGroups:[{mesh:{visible:true},soundPoints:[a,b,c]}],listener,forward};
 s.update(input);assert.equal(sources.length,MAX_PIGEON_VOICES);assert.ok(sources.every(v=>v.loop));
 ctx.currentTime=60;s.update(input);assert.equal(sources.length,2);assert.ok(sources.every(v=>!v.stopped));
 a.flying=false;c.x=25;ctx.currentTime=61;s.update(input);assert.equal(sources[0].stopped,true);
 sources[0].onended();ctx.currentTime=61.7;s.update(input);assert.equal(sources.length,3);assert.equal(sources[2].loop,false);
 sources[2].onended();ctx.currentTime=62;s.update(input);assert.equal(sources.length,3);
 s.setMuted(true);assert.equal(sources[1].stopped,true);assert.equal(s.muted,true);assert.equal(gains.at(-1),0);
});

import {readFileSync} from 'node:fs';
test('both parks hide wildlife and mute the pigeon mixer during night or rain',()=>{const game=readFileSync(new URL('../public/game.js',import.meta.url),'utf8'),mixer=readFileSync(new URL('../public/city-sound.js',import.meta.url),'utf8');assert.ok(game.includes("const wildlifeHidden=cycleState.night||weatherEffects.mode==='rain'"));for(const group of ['parkPigeons','pyramidPlayground.pigeons'])assert.ok(game.includes(group+".update(dt,mode==='orbit'?null:pos,wildlifeHidden)"));assert.ok(game.includes('pigeonGroups:[parkPigeons,pyramidPlayground.pigeons],wildlifeHidden'));assert.ok(mixer.includes('pigeonSound.update({...input,active:input.active&&!doc?.hidden&&!input.wildlifeHidden})'));});

test('quiet recordings receive a louder near-field gain and gentler distance fade, without extending range',()=>{const gain=x=>pigeonTarget({x,y:1.5,z:0},listener,forward).gain;assert.equal(gain(1),.9);assert.ok(gain(10)>.30);assert.ok(gain(15)>gain(19));assert.equal(pigeonTarget({x:20,y:1.5,z:0},listener,forward),null);assert.equal(pigeonTarget({x:1,y:1.5,z:0},listener,forward,true).gain,.225);});
test('already airborne pigeons entering hearing range acquire a loop; night cancels landing cues',async()=>{
 const starts=[];
 const ctx={currentTime:1,destination:{},decodeAudioData:async()=>({duration:4}),createGain:()=>({gain:{value:0,setTargetAtTime(){}},connect(){}}),createBufferSource:()=>({connect(){},start(){starts.push(this)},stop(){this.stopped=true}})};
 const mixer=createPigeonSound({fetcher:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(1)})});await mixer.load(ctx);
 const p={x:40,y:0,z:0,flying:true},group={mesh:{visible:true},soundPoints:[p]},input={pigeonGroups:[group],listener,forward};
 mixer.update(input);assert.equal(starts.length,0);
 p.x=4;ctx.currentTime=2;mixer.update(input);assert.equal(starts.length,1);assert.equal(starts[0].loop,true);
 ctx.currentTime=3;mixer.update({...input,active:false});assert.equal(starts[0].stopped,true);starts[0].onended();
 p.flying=false;ctx.currentTime=4;mixer.update(input);assert.equal(starts.length,1);
});
