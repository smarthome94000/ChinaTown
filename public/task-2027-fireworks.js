// Task 2027: world-space, night-only fireworks for Chinatown C.0.1.
import {STEP_X,STEP_Z,northSouth,eastWest} from './layout.js';
const FT=.3048;
export const FIREWORKS_BLOCK=Object.freeze({
 minX:northSouth.indexOf('Montgomery St')*STEP_X,maxX:northSouth.indexOf('Sansome St')*STEP_X,
 minZ:-eastWest.indexOf('California St')*STEP_Z,maxZ:-eastWest.indexOf('Pine St')*STEP_Z
});
export const MIN_PEAK=200*FT,MAX_PEAK=400*FT,SHOW_SECONDS=35,MAX_PARTICLES=3600;
const cx=(FIREWORKS_BLOCK.minX+FIREWORKS_BLOCK.maxX)/2,cz=(FIREWORKS_BLOCK.minZ+FIREWORKS_BLOCK.maxZ)/2;
export const launchSites=Object.freeze([[-22,-18],[0,0],[22,18],[-18,18],[18,-18]].map(([x,z])=>Object.freeze({x:cx+x,z:cz+z})));
export function burstHeight(random,roof=0,text=false){return Math.max(roof+22,text?MAX_PEAK+10:MIN_PEAK+(MAX_PEAK-MIN_PEAK)*random);}
export function nightAllowsFireworks(state){return !!state?.night&&state.mode!=='day';}
export const showPlan=Object.freeze([
 [0,0,'gold'],[1.0,2,'color'],[2.2,4,'gold'],[3.8,3,'color'],[5,1,'willow'],[6.5,0,'color'],
 [8,1,'year'],[12.5,4,'gold'],[13.6,3,'color'],[15,0,'willow'],[16,2,'gold'],
 [18,1,'year'],[22.8,0,'color'],[23.2,4,'gold'],[23.8,2,'color'],[24.4,3,'willow'],
 [25,0,'gold'],[25.5,2,'color'],[26.2,1,'year']
].map(Object.freeze));
export function roofAt(batches,s){let top=0;for(const list of batches.values())for(const [x,y,z,w,h,d] of list){if(Math.abs(x-s.x)<w/2&&Math.abs(z-s.z)<d/2)top=Math.max(top,y+h/2);}return top;}
export function textTargets(makeCanvas=()=>document.createElement('canvas')){
 const c=makeCanvas();c.width=240;c.height=84;const ctx=c.getContext('2d');
 if(!ctx)return [];
 ctx.font='900 76px Arial, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='white';ctx.fillText('2027',120,43);
 const data=ctx.getImageData(0,0,c.width,c.height).data,pts=[];
 for(let y=0;y<c.height;y+=3)for(let x=0;x<c.width;x+=3)if(data[(y*c.width+x)*4+3]>128)pts.push({u:(x-120)*.39,v:(42-y)*.39});
 return pts;
}
const GOLD=[0xffa52e,0xffd16a,0xffe5a8,0xfff4d2],RAINBOW=[0xff3355,0x21dcff,0x8e75ff,0xffbb36,0xff67db,0x7cff91];
const TAU=Math.PI*2;
export function createFireworks(T,scene,batches,{random=Math.random,makeCanvas}={}){
 const roots=launchSites.map(s=>({...s,y:roofAt(batches,s)+1.2}));
 const roof=Math.max(...roots.map(s=>s.y));
 const targets=textTargets(makeCanvas);
 const positions=new Float32Array(MAX_PARTICLES*3),colors=new Float32Array(MAX_PARTICLES*3),alpha=new Float32Array(MAX_PARTICLES),sizes=new Float32Array(MAX_PARTICLES);
 const geo=new T.BufferGeometry();for(const [name,array,n] of [['position',positions,3],['color',colors,3],['aAlpha',alpha,1],['aSize',sizes,1]]){
  geo.setAttribute(name,new T.BufferAttribute(array,n).setUsage(T.DynamicDrawUsage));
 }geo.setDrawRange(0,0);
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,depthTest:true,blending:T.AdditiveBlending,toneMapped:false,
 vertexShader:'attribute vec3 color;attribute float aAlpha;attribute float aSize;varying vec3 vColor;varying float vAlpha;void main(){vColor=color;vAlpha=aAlpha;vec4 p=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*p;gl_PointSize=clamp(aSize*850.0/max(1.0,-p.z),1.5,11.0);}',
 fragmentShader:'varying vec3 vColor;varying float vAlpha;void main(){float r=length(gl_PointCoord-vec2(0.5))*2.0;if(r>1.0)discard;float a=pow(1.0-r,1.6);gl_FragColor=vec4(vColor,a*vAlpha);}'});
 const points=new T.Points(geo,mat);points.name='Task 2027 • 3D fireworks';points.frustumCulled=false;points.visible=false;scene.add(points);
 let particles=[],rockets=[],elapsed=0,next=0,active=false;
 const palette=(a)=>a[Math.floor(random()*a.length)],col=(hex)=>new T.Color(hex);
 function particle(x,y,z,vx,vy,vz,color,life,size,extra={}){
  if(particles.length>=MAX_PARTICLES-64)return;
  particles.push({x,y,z,vx,vy,vz,color,life,max:life,size,age:0,...extra});
 }
 function launch(site,kind){
  const p=roots[site],h=burstHeight(random(),roof,kind==='year'),duration=1.6+random()*.65;
  rockets.push({x:p.x,y:p.y,z:p.z,startY:p.y,h,age:0,duration,kind,trail:0,color:col(kind==='color'?palette(RAINBOW):palette(GOLD))});
 }
 function explode(r){
  if(r.kind==='year'&&targets.length){
   // Two perpendicular inward-facing planes, slightly staggered vertically, for viewing from west and south.
   for(const [plane,offset] of [[0,0],[1,-29]])for(const t of targets){
    const x=plane?r.x+t.u:r.x,z=plane?r.z:r.z+t.u;
    particle(r.x,r.h+offset,r.z,0,0,0,col(palette(GOLD)),5.1,1.2,{target:{x,y:r.h+t.v+offset,z},origin:{x:r.x,y:r.h+offset,z:r.z},text:true});
   }
   return;
  }
  const willow=r.kind==='willow',count=willow?150:r.kind==='gold'?130:112,base=col(palette(r.kind==='color'?RAINBOW:GOLD));
  for(let i=0;i<count;i++){
   const u=2*random()-1,a=TAU*random(),s=Math.sqrt(1-u*u),v=(willow?12:16)+(willow?7:13)*random();
   const color=r.kind==='color'&&i%5===0?col(palette(RAINBOW)):base;
   particle(r.x,r.h,r.z,v*s*Math.cos(a),v*u,v*s*Math.sin(a),color,willow?3.4+random():2+random()*1.3,willow?1.2:.91,{willow,trail:0,spark:true});
  }
 }
 function stop(){particles=[];rockets=[];elapsed=0;next=0;active=false;points.visible=false;geo.setDrawRange(0,0);}
 function start(state){if(!nightAllowsFireworks(state))return false;stop();active=true;points.visible=true;return true;}
 function update(dt,state){
  if(!nightAllowsFireworks(state)){if(active)stop();return;}
  if(!active)return;
  dt=Math.max(0,Math.min(.05,dt||0));elapsed+=dt;
  while(next<showPlan.length&&elapsed>=showPlan[next][0]){const [,site,kind]=showPlan[next++];launch(site,kind);}
  for(let i=rockets.length-1;i>=0;i--){
   const r=rockets[i];r.age+=dt;const t=Math.min(1,r.age/r.duration);r.y=r.startY+(r.h-r.startY)*(1-(1-t)*(1-t));
   r.trail+=dt;while(r.trail>=.035){r.trail-=.035;particle(r.x+(random()-.5)*.4,r.y,r.z+(random()-.5)*.4,0,-3,0,r.color,.55,.62);}
   if(t>=1){explode(r);rockets.splice(i,1);}
  }
  const count=particles.length;
  for(let i=count-1;i>=0;i--){
   const p=particles[i];p.age+=dt;p.life-=dt;
   if(p.life<=0){particles.splice(i,1);continue;}
   if(p.text&&p.age<3.3){const t=Math.min(1,p.age/.85),e=t*t*(3-2*t);p.x=p.origin.x+(p.target.x-p.origin.x)*e;p.y=p.origin.y+(p.target.y-p.origin.y)*e;p.z=p.origin.z+(p.target.z-p.origin.z)*e;}
   else{const drag=Math.exp(-dt*(p.willow?.65:.33));p.vx*=drag;p.vy=p.vy*drag-dt*(p.text?4:p.willow?5:7);p.vz*=drag;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;}
   if(p.spark){p.trail+=dt;if(p.trail>(p.willow?.075:.13)){p.trail=0;particle(p.x,p.y,p.z,0,-1,0,p.color,p.willow?.72:.36,.55);}}
  }
  let n=0;
  function vertex(p,a,size){if(n>=MAX_PARTICLES)return;positions.set([p.x,p.y,p.z],n*3);colors.set([p.color.r,p.color.g,p.color.b],n*3);alpha[n]=a;sizes[n]=size;n++;}
  for(const p of particles)vertex(p,p.text?Math.min(1,p.life/.9):Math.min(1,p.life/p.max*1.5),p.size);
  for(const r of rockets)vertex(r,1,1.5);
  for(const name of ['position','color','aAlpha','aSize'])geo.attributes[name].needsUpdate=true;
  geo.setDrawRange(0,n);
  if(elapsed>=SHOW_SECONDS&&rockets.length===0&&particles.length===0)stop();
 }
 return {start,stop,update,get active(){return active;},get particleCount(){return particles.length;},points};
}
