import test from 'node:test';
import assert from 'node:assert/strict';
import {FIREWORKS_BLOCK,FIREWORKS_SECOND_BLOCK,FIREWORKS_ADDITIONAL_BLOCKS,FIREWORKS_PORTS,EXTRA_SOUTH_PEAK,launchSites,secondLaunchSites,burstHeight,nightAllowsFireworks,MAX_PARTICLES,burstRepeat,YEAR_DISPLAY_SECONDS,YEAR_REPEAT_SECONDS,yearTarget,portBurstScale,portPeak,FIREWORK_BRIGHTNESS,DECORATIVE_BURST_BRIGHTNESS_BOOST,DECORATIVE_BURST_DENSITY,decorativeBurstBrightness,NEW_YEAR_FIREWORKS_ENABLED,textTargets,createFireworks} from '../public/task-2027-fireworks.js';
test('approved block and burst range',()=>{assert.deepEqual(FIREWORKS_BLOCK,{minX:450,maxX:540,minZ:-240,maxZ:-160});for(const s of launchSites){assert(s.x>450&&s.x<540&&s.z>-240&&s.z<-160);}assert.deepEqual(FIREWORKS_SECOND_BLOCK,{minX:270,maxX:360,minZ:-160,maxZ:-80});for(const s of secondLaunchSites){assert(s.x>270&&s.x<360&&s.z>-160&&s.z<-80);}assert.equal(burstHeight(0),60.96);assert.equal(burstHeight(1),121.92);assert(burstHeight(0,150)>150);assert.equal(burstRepeat(0),3);assert.equal(burstRepeat(1),5);assert.equal(YEAR_REPEAT_SECONDS-YEAR_DISPLAY_SECONDS,1);assert(Math.abs(burstHeight(0,0,true)-(121.92+10-29+30.48))<1e-8);assert.deepEqual(yearTarget({x:10,y:20,z:30},{u:2,v:4}),{x:2,y:36,z:30});});
test('night gating',()=>{assert.equal(nightAllowsFireworks({mode:'night',night:true}),true);assert.equal(nightAllowsFireworks({mode:'auto',night:true}),true);assert.equal(nightAllowsFireworks({mode:'real',night:false}),false);assert.equal(nightAllowsFireworks({mode:'day',night:true}),false);});
test('continuous simulation stays active and clears immediately on day',()=>{class Geometry{attributes={};setAttribute(k,v){this.attributes[k]=v;}setDrawRange(a,n){this.count=n;}}class Attr{constructor(array){this.array=array;}setUsage(){return this;}}class Points{constructor(g){this.geometry=g;}}class Color{r=1;g=.8;b=.2;}const T={BufferGeometry:Geometry,BufferAttribute:Attr,ShaderMaterial:class{},Points,Color};const canvas=()=>({getContext:()=>({fillText(){},getImageData:()=>({data:new Uint8Array(240*120*4).fill(255)})})});const fx=createFireworks(T,{add(){}},new Map(),{random:()=>.5,makeCanvas:canvas});const day={mode:'day',night:false},night={mode:'night',night:true};assert(!fx.start(day));assert(fx.start(night));fx.update(.05,night);const pos=fx.points.geometry.attributes.position.array,n=fx.points.geometry.count;let first=false,second=false;for(let i=0;i<n;i++){const x=pos[i*3],z=pos[i*3+2];if(x>450&&x<540&&z>-240&&z<-160)first=true;if(x>270&&x<360&&z>-160&&z<-80)second=true;}assert(first&&second,'both ports launch independently');assert.equal(FIREWORK_BRIGHTNESS,2);const red=Array.from(fx.points.geometry.attributes.color.array).filter((_,i)=>i%3===0).slice(0,n);assert(red.includes(1)&&red.includes(2),'greeting launch stays at original brightness while both decorative rockets double');for(let i=0;i<300;i++){fx.update(.05,night);assert(fx.particleCount<=MAX_PARTICLES);}assert(fx.points.geometry.count>0);fx.update(.05,day);assert(!fx.active);assert.equal(fx.particleCount,0);assert(fx.start(night));for(let i=0;i<800;i++)fx.update(.05,night);assert(fx.active);fx.stop();assert(!fx.active);});

test('greeting above unchanged four-digit baseline',()=>{const calls=[];textTargets(()=>({getContext:()=>({fillText:(...args)=>calls.push(args),getImageData:()=>({data:new Uint8Array(240*120*4)})})}));assert.deepEqual(calls.map(c=>c[0]),['2027',"HAPPY NEW YEAR'S"]);assert(calls[1][2]<calls[0][2]);});

test('Bush and the three new ports use the high decorative burst, with extra southern altitude',()=>{assert.equal(portBurstScale(0,'gold'),1);assert.equal(portBurstScale(1,'gold'),2);assert.equal(portBurstScale(1,'year'),1);assert.equal(portPeak(.5,20,'color',1),2.5*portPeak(.5,20,'color',0));assert.equal(portPeak(.5,20,'year',1),portPeak(.5,20,'year',0));});

test('temporary tenfold decorative burst emission, unchanged launch and greeting intensity',()=>{assert.equal(NEW_YEAR_FIREWORKS_ENABLED,true);assert.equal(DECORATIVE_BURST_BRIGHTNESS_BOOST,10);assert.equal(decorativeBurstBrightness(),20);assert.equal(FIREWORK_BRIGHTNESS,2);assert.equal(DECORATIVE_BURST_DENSITY,3);});


test('three exact additional block centers; southern port 100 ft higher',()=>{
 assert.deepEqual(FIREWORKS_ADDITIONAL_BLOCKS,[{minX:90,maxX:180,minZ:-720,maxZ:-640},{minX:360,maxX:450,minZ:-720,maxZ:-640},{minX:450,maxX:540,minZ:-80,maxZ:0}]);
 assert.deepEqual(FIREWORKS_PORTS.slice(2),[[{x:135,z:-680}],[{x:405,z:-680}],[{x:495,z:-40}]]);
 for(const port of [2,3,4]){assert.equal(portBurstScale(port,'gold'),2);assert.equal(portBurstScale(port,'year'),1);assert.equal(portPeak(.5,20,'year',port),portPeak(.5,20,'year',0));}
 for(const q of [0,.5,1]){assert.equal(portPeak(q,0,'gold',2),portPeak(q,0,'gold',1));assert.equal(portPeak(q,0,'color',3),portPeak(q,0,'color',1));assert.ok(Math.abs(portPeak(q,0,'willow',4)-portPeak(q,0,'willow',1)-EXTRA_SOUTH_PEAK)<1e-8);}
 assert.equal(EXTRA_SOUTH_PEAK,30.48);assert.ok(Math.abs(portPeak(0,0,'gold',4)-182.88)<1e-8);assert.ok(Math.abs(portPeak(1,0,'gold',4)-335.28)<1e-8);
});
test('five independent launch locations run with staggered timing and bounded particle load',()=>{
 class Geometry{attributes={};setAttribute(k,v){this.attributes[k]=v;}setDrawRange(a,n){this.count=n;}}
 class Attr{constructor(array){this.array=array;}setUsage(){return this;}}
 class Points{constructor(g){this.geometry=g;}}
 class Color{r=1;g=.8;b=.2;}
 const T={BufferGeometry:Geometry,BufferAttribute:Attr,ShaderMaterial:class{},Points,Color};
 const canvas=()=>({getContext:()=>({fillText(){},getImageData:()=>({data:new Uint8Array(240*120*4)})})});
 const night={mode:'night',night:true};const fx=createFireworks(T,{add(){}},new Map(),{random:()=>.5,makeCanvas:canvas});
 fx.start(night);const seen=new Set();
 for(let k=0;k<350;k++){fx.update(.05,night);const {array}=fx.points.geometry.attributes.position;
 for(let i=0;i<fx.points.geometry.count;i++){const x=array[i*3],z=array[i*3+2];for(let port=0;port<FIREWORKS_PORTS.length;port++)if(FIREWORKS_PORTS[port].some(s=>Math.abs(s.x-x)<.25&&Math.abs(s.z-z)<.25))seen.add(port);}
 assert(fx.particleCount<=MAX_PARTICLES);}
 assert.deepEqual([...seen].sort(),[0,1,2,3,4]);fx.stop();assert.equal(fx.particleCount,0);
});
