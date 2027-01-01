// Task 2027: world-space, night-only fireworks for Chinatown C.0.1.
import {STEP_X,STEP_Z,northSouth,eastWest} from './layout.js';
const FT=.3048;
export const FIREWORKS_BLOCK=Object.freeze({
 minX:northSouth.indexOf('Montgomery St')*STEP_X,maxX:northSouth.indexOf('Sansome St')*STEP_X,
 minZ:-eastWest.indexOf('California St')*STEP_Z,maxZ:-eastWest.indexOf('Pine St')*STEP_Z
});
export const FIREWORKS_SECOND_BLOCK=Object.freeze({
 minX:northSouth.indexOf('Grant Ave')*STEP_X,maxX:northSouth.indexOf('Kearny St')*STEP_X,
 minZ:-eastWest.indexOf('Pine St')*STEP_Z,maxZ:-eastWest.indexOf('Bush St')*STEP_Z
});
export const blockBetween=(west,east,north,south)=>Object.freeze({minX:northSouth.indexOf(west)*STEP_X,maxX:northSouth.indexOf(east)*STEP_X,minZ:-eastWest.indexOf(north)*STEP_Z,maxZ:0-eastWest.indexOf(south)*STEP_Z});
export const FIREWORKS_ADDITIONAL_BLOCKS=Object.freeze([
 blockBetween('Powell St','Stockton St','Broadway','Pacific Ave'),
 blockBetween('Kearny St','Montgomery St','Broadway','Pacific Ave'),
 blockBetween('Montgomery St','Sansome St','Bush St','Sutter St')
]);
export const MIN_PEAK=200*FT,MAX_PEAK=400*FT,BURST_REPEAT_MIN=3,BURST_REPEAT_MAX=5,YEAR_DISPLAY_SECONDS=3,YEAR_REPEAT_SECONDS=YEAR_DISPLAY_SECONDS+1,MAX_PARTICLES=9000;
const sitesFor=block=>{const cx=(block.minX+block.maxX)/2,cz=(block.minZ+block.maxZ)/2;return Object.freeze([[-22,-18],[0,0],[22,18],[-18,18],[18,-18]].map(([x,z])=>Object.freeze({x:cx+x,z:cz+z})));};
export const launchSites=sitesFor(FIREWORKS_BLOCK),secondLaunchSites=sitesFor(FIREWORKS_SECOND_BLOCK);
const centerSite=block=>Object.freeze([Object.freeze({x:(block.minX+block.maxX)/2,z:(block.minZ+block.maxZ)/2})]);
export const FIREWORKS_PORTS=Object.freeze([launchSites,secondLaunchSites,...FIREWORKS_ADDITIONAL_BLOCKS.map(centerSite)]);
export const EXTRA_SOUTH_PEAK=100*FT;
const initialBurstDelay=port=>port<2?0:(port-1)*.65;
export function burstHeight(random,roof=0,text=false){return text?Math.max(roof+22,MAX_PEAK+10)-29+100*FT:Math.max(roof+22,MIN_PEAK+(MAX_PEAK-MIN_PEAK)*random);}
export const YEAR_SCALE=4;
// Temporary celebration controls: disable to make the show unavailable, or edit burst intensity independently.
export const NEW_YEAR_FIREWORKS_ENABLED=true;
export const FIREWORK_BRIGHTNESS=2;
export const DECORATIVE_BURST_BRIGHTNESS_BOOST=10;
export const DECORATIVE_BURST_DENSITY=3;
export const DECORATIVE_BURST_GLOW_SCALE=1.6;
export function decorativeBurstBrightness(){return FIREWORK_BRIGHTNESS*DECORATIVE_BURST_BRIGHTNESS_BOOST;}
export function portBurstScale(port,kind){return port>=1&&kind!=='year'?2:1;}
export function portPeak(random,roof,kind,port){return burstHeight(random,roof,kind==='year')*(port>=1&&kind!=='year'?2.5:1)+(port===4&&kind!=='year'?EXTRA_SOUTH_PEAK:0);}
export function burstRepeat(random){return BURST_REPEAT_MIN+(BURST_REPEAT_MAX-BURST_REPEAT_MIN)*Math.max(0,Math.min(1,random));}
export function nightAllowsFireworks(state){return NEW_YEAR_FIREWORKS_ENABLED&&!!state?.night&&state.mode!=='day';}
const burstKinds=['gold','color','willow'];
export function yearTarget(origin,t){return {x:origin.x-t.u*YEAR_SCALE,y:origin.y+t.v*YEAR_SCALE,z:origin.z};}
export function roofAt(batches,s){let top=0;for(const list of batches.values())for(const [x,y,z,w,h,d] of list){if(Math.abs(x-s.x)<w/2&&Math.abs(z-s.z)<d/2)top=Math.max(top,y+h/2);}return top;}
export function textTargets(makeCanvas=()=>document.createElement('canvas')){
 const c=makeCanvas();c.width=240;c.height=120;const ctx=c.getContext('2d');
 if(!ctx)return [];
 ctx.font='900 76px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='white';ctx.fillText('2027',120,79);
 ctx.font='900 26px Arial, sans-serif';ctx.fillText("HAPPY NEW YEAR'S",120,17,230);
 const data=ctx.getImageData(0,0,c.width,c.height).data,pts=[];
 for(let y=0;y<c.height;y+=3)for(let x=0;x<c.width;x+=3)if(data[(y*c.width+x)*4+3]>128)pts.push({u:(x-120)*.39,v:(78-y)*.39});
 return pts;
}
const GOLD=[0xffa52e,0xffd16a,0xffe5a8,0xfff4d2],RAINBOW=[0xff3355,0x21dcff,0x8e75ff,0xffbb36,0xff67db,0x7cff91];
const TAU=Math.PI*2;
export function createFireworks(T,scene,batches,{random=Math.random,makeCanvas}={}){
 const roots=FIREWORKS_PORTS.map(sites=>sites.map(s=>({...s,y:roofAt(batches,s)+1.2})));
 const roofs=roots.map(sites=>Math.max(...sites.map(s=>s.y)));
 const targets=textTargets(makeCanvas);
 const positions=new Float32Array(MAX_PARTICLES*3),colors=new Float32Array(MAX_PARTICLES*3),alpha=new Float32Array(MAX_PARTICLES),sizes=new Float32Array(MAX_PARTICLES);
 const geo=new T.BufferGeometry();for(const [name,array,n] of [['position',positions,3],['color',colors,3],['aAlpha',alpha,1],['aSize',sizes,1]]){
  geo.setAttribute(name,new T.BufferAttribute(array,n).setUsage(T.DynamicDrawUsage));
 }geo.setDrawRange(0,0);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,toneMapped:false,
 vertexShader:'attribute vec3 color;attribute float aAlpha;attribute float aSize;varying vec3 vColor;varying float vAlpha;void main(){vColor=color;vAlpha=aAlpha;vec4 p=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*p;gl_PointSize=clamp(aSize*850.0/max(1.0,-p.z),1.5,11.0);}',
 fragmentShader:'varying vec3 vColor;varying float vAlpha;void main(){float r=length(gl_PointCoord-vec2(0.5))*2.0;if(r>1.0)discard;float a=pow(1.0-r,1.6);gl_FragColor=vec4(vColor*a*vAlpha,1.0);}'});
 const points=new T.Points(geo,mat);points.name='Task 2027 • 3D fireworks';points.frustumCulled=false;points.visible=false;scene.add(points);
 let particles=[],rockets=[],elapsed=0,nextYear=0,nextBursts=roots.map((_,port)=>initialBurstDelay(port)),active=false;
 const palette=(a)=>a[Math.floor(random()*a.length)],col=(hex)=>new T.Color(hex);
 function particle(x,y,z,vx,vy,vz,color,life,size,extra={}){
  if(particles.length>=MAX_PARTICLES-64)return;
  // Reserve room for the unchanged greeting even during simultaneous decorative bursts.
  if(!extra.text&&particles.length>=MAX_PARTICLES-64-Math.min(targets.length,MAX_PARTICLES-64))return;
  particles.push({x,y,z,vx,vy,vz,color,life,max:life,size,age:0,...extra});
 }
 function launch(site,kind,port=0){
  const p=roots[port][site],h=portPeak(random(),roofs[port],kind,port),duration=kind==='year'?2:1.6+random()*.65;
  rockets.push({x:p.x,y:p.y,z:p.z,startY:p.y,h,age:0,duration,kind,brightness:kind==='year'?1:FIREWORK_BRIGHTNESS,scale:portBurstScale(port,kind),trail:0,color:col(kind==='color'?palette(RAINBOW):palette(GOLD))});
 }
 function explode(r){
  if(r.kind==='year'&&targets.length){
   // A single north-facing text plane, readable while looking south; never overlap two year formations.
   particles=particles.filter(p=>!p.text);
   const origin={x:r.x,y:r.h,z:r.z};
   for(const t of targets){
    particle(r.x,r.h,r.z,0,0,0,col(palette(GOLD)),YEAR_DISPLAY_SECONDS,4.8,{target:yearTarget(origin,t),origin,text:true});
   }
   return;
  }
  const willow=r.kind==='willow',count=(willow?150:r.kind==='gold'?130:112)*DECORATIVE_BURST_DENSITY,base=col(palette(r.kind==='color'?RAINBOW:GOLD));
  for(let i=0;i<count;i++){
   const u=2*random()-1,a=TAU*random(),s=Math.sqrt(1-u*u),v=((willow?12:16)+(willow?7:13)*random())*r.scale;
   const color=r.kind==='color'&&i%5===0?col(palette(RAINBOW)):base;
   particle(r.x,r.h,r.z,v*s*Math.cos(a),v*u,v*s*Math.sin(a),color,willow?3.4+random():2+random()*1.3,(willow?1.2:.91)*DECORATIVE_BURST_GLOW_SCALE,{willow,trail:0,spark:i%DECORATIVE_BURST_DENSITY===0,scale:r.scale,brightness:decorativeBurstBrightness()});
  }
 }
 function stop(){particles=[];rockets=[];elapsed=0;nextYear=0;nextBursts=roots.map((_,port)=>initialBurstDelay(port));active=false;points.visible=false;geo.setDrawRange(0,0);}
 function start(state){if(!nightAllowsFireworks(state))return false;stop();active=true;points.visible=true;return true;}
 function update(dt,state){
  if(!nightAllowsFireworks(state)){if(active)stop();return;}
  if(!active)return;
  dt=Math.max(0,Math.min(.05,dt||0));elapsed+=dt;
  while(elapsed>=nextYear){launch(1,'year');nextYear+=YEAR_REPEAT_SECONDS;}
  for(let port=0;port<roots.length;port++)while(elapsed>=nextBursts[port]){launch(Math.floor(random()*roots[port].length),palette(burstKinds),port);nextBursts[port]+=burstRepeat(random());}
  for(let i=rockets.length-1;i>=0;i--){
   const r=rockets[i];r.age+=dt;const t=Math.min(1,r.age/r.duration);r.y=r.startY+(r.h-r.startY)*(1-(1-t)*(1-t));
   r.trail+=dt;while(r.trail>=.035){r.trail-=.035;particle(r.x+(random()-.5)*.4,r.y,r.z+(random()-.5)*.4,0,-3,0,r.color,.55,.62,{brightness:r.brightness});}
   if(t>=1){explode(r);rockets.splice(i,1);}
  }
  const count=particles.length;
  for(let i=count-1;i>=0;i--){
   const p=particles[i];p.age+=dt;p.life-=dt;
   if(p.life<=0){particles.splice(i,1);continue;}
   if(p.text&&p.age<2.25){const t=Math.min(1,p.age/.65),e=t*t*(3-2*t);p.x=p.origin.x+(p.target.x-p.origin.x)*e;p.y=p.origin.y+(p.target.y-p.origin.y)*e;p.z=p.origin.z+(p.target.z-p.origin.z)*e;}
   else{const drag=Math.exp(-dt*(p.willow?.65:.33));p.vx*=drag;p.vy=p.vy*drag-dt*(p.text?4:p.willow?5:7)*(p.scale||1);p.vz*=drag;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;}
   if(p.spark){p.trail+=dt;if(p.trail>(p.willow?.075:.13)){p.trail=0;particle(p.x,p.y,p.z,0,-1,0,p.color,p.willow?.72:.36,.55,{brightness:p.brightness});}}
  }
  let n=0;
  function vertex(p,a,size){if(n>=MAX_PARTICLES)return;positions.set([p.x,p.y,p.z],n*3);const brightness=p.brightness||1;colors.set([p.color.r*brightness,p.color.g*brightness,p.color.b*brightness],n*3);alpha[n]=a;sizes[n]=size;n++;}
  for(const p of particles)vertex(p,p.text?Math.min(1,p.life/.9):Math.min(1,p.life/p.max*1.5),p.size);
  for(const r of rockets)vertex(r,1,1.5);
  for(const name of ['position','color','aAlpha','aSize'])geo.attributes[name].needsUpdate=true;
  geo.setDrawRange(0,n);
 }
 return {start,stop,update,get active(){return active;},get particleCount(){return particles.length;},points};
}
