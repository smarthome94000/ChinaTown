import {makeMilkyWayDome} from './milky-way.js';
// Task 36: one continuously advancing two-hour day, independent of physics dt.
export const DAY_LENGTH_SECONDS=7200;
export const DAY_VARIATION_SECONDS=14*60;
// Randomize once per full revolution, never per frame. No discontinuity at the handoff.
export function createOrbitClock(random=Math.random){
 const duration=()=>DAY_LENGTH_SECONDS+DAY_VARIATION_SECONDS*random();
 let start=0,period=duration(),turn=0;
 return {sample(elapsed){
  while(elapsed>=start+period){start+=period;turn++;period=duration();}
  const fraction=Math.max(0,(elapsed-start)/period);
  return {time:wrapTime(.25+fraction),progress:turn+fraction,period,turn};
 }};
}
export const wrapTime=t=>((t%1)+1)%1;
export const timeAt=(elapsed,start=.25)=>wrapTime(start+elapsed/DAY_LENGTH_SECONDS);
export const isNight=t=>{t=wrapTime(t);return t<.25||t>=.75;};
export const formatClock=t=>{const m=Math.floor(wrapTime(t)*1440+1e-8)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
export const nextMode=m=>({auto:'day',day:'night',night:'auto'}[m]||'auto');
export const effectiveTime=(mode,elapsed)=>mode==='day'?.5:mode==='night'?0:timeAt(elapsed);
// Sky, ambient sky, sun color, ambient intensity, sun intensity, exposure, lamp intensity.
export const KEYFRAMES=[
 [0,0x17283c,0x7898ce,0x9eb9ee,.65,.22,1,1],
 [.20,0x23334f,0x829aca,0xb2b5e2,.72,.22,1,1],
 [.25,0xe8a785,0xffc99d,0xffa26c,1.12,.4,1.1,.65],
 [.30,0xa7c7db,0xdcefff,0xffdfa9,1.9,2.3,1.25,0],
 [.5,0xa7c7db,0xdcefff,0xfff1d1,2.2,2.8,1.25,0],
 [.70,0xa7c7db,0xdcefff,0xffce91,1.9,2.3,1.25,0],
 [.75,0xc67b73,0xffb29a,0xff9366,1.12,.4,1.1,.65],
 [.80,0x23334f,0x829aca,0xb2b5e2,.72,.22,1,1],
 [1,0x17283c,0x7898ce,0x9eb9ee,.65,.22,1,1]
];
export function sampleTime(t){
 t=wrapTime(t);let i=0;while(i<KEYFRAMES.length-2&&t>=KEYFRAMES[i+1][0])i++;
 const a=KEYFRAMES[i],b=KEYFRAMES[i+1],u=(t-a[0])/(b[0]-a[0]),w=u*u*(3-2*u);
 return {a,b,w,night:isNight(t),ambient:a[4]+(b[4]-a[4])*w,direct:a[5]+(b[5]-a[5])*w,exposure:a[6]+(b[6]-a[6])*w,lamps:a[7]+(b[7]-a[7])*w};
}
// World axes: east +X, north -Z. Tilt the noon orbit 30 degrees toward NE.
export const SKY_TILT=Math.PI/6;
export const SKY_TILT_VARIATION=4*Math.PI/180;
// Smoothly alternate between 26 and 34 degrees every two-hour revolution.
export const skyTiltAt=elapsed=>SKY_TILT-SKY_TILT_VARIATION*Math.cos(Math.PI*elapsed/DAY_LENGTH_SECONDS);
const NE=Math.SQRT1_2;
export const skyRotation=t=>(wrapTime(t)-.25)*Math.PI*2;
// The celestial background keeps moving even while the lighting is manually held at day/night.
export const starOrientation=orbit=>({angle:skyRotation(orbit.time),tilt:skyTiltAt(orbit.progress*DAY_LENGTH_SECONDS)});
export function solarDirection(t,tilt=SKY_TILT){
 const angle=skyRotation(t),h=Math.cos(angle),v=Math.sin(angle),side=Math.sin(tilt);
 return {x:NE*(h+side*v),y:Math.cos(tilt)*v,z:NE*(h-side*v)};
}
// Sky geometry follows the observer and lives inside the camera far plane;
// it is world-space 3D geometry, not a screen overlay, including in WebXR.
export function createDayNight(T,scene,renderer,hemi,sun,gateGlow,gateLights,busLights,onNight){
 const sky=new T.Group();sky.name='Task 36 celestial sky';scene.add(sky);
 const galaxy=makeMilkyWayDome(T);sky.add(galaxy);
 const disk=(color,r)=>{const m=new T.Mesh(new T.SphereGeometry(r,24,16),new T.MeshBasicMaterial({color,fog:false,toneMapped:false,depthWrite:false,transparent:true}));m.renderOrder=2;sky.add(m);return m;};
 const sunDisk=disk(0xffe2a5,28),moonDisk=disk(0xe2edff,9);
 sunDisk.name='Task 36 sun';moonDisk.name='Task 36 moon';
 const xyz=[];let seed=162;const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 for(let i=0;i<1300;i++){const y=random()*(i<650?1:-1),a=random()*Math.PI*2,r=Math.sqrt(1-y*y);xyz.push(1800*r*Math.cos(a),1800*y,1800*r*Math.sin(a));}
 const starGeo=new T.BufferGeometry();starGeo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 const stars=new T.Points(starGeo,new T.PointsMaterial({color:0xd8e4ff,size:2.5,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false}));stars.name='Task 36 rotating star field';sky.add(stars);
 const c0=new T.Color(),c1=new T.Color(),dir=new T.Vector3(),eye=new T.Vector3();
 // Normal of the same tilted celestial orbit; rotate the star sphere as one rig.
 const skyAxis=new T.Vector3(),tiltAxis=new T.Vector3(NE,0,NE),tiltAdjustment=new T.Quaternion();
 const blend=(dst,a,b,w)=>dst.copy(c0.setHex(a)).lerp(c1.setHex(b),w);
 const epoch=performance.now(),orbitClock=createOrbitClock();let mode='auto',prevNight=null;
 function update(now,camera,focus,{cityView=false}={}){
  const elapsed=Math.max(0,(now-epoch)/1000),orbit=orbitClock.sample(elapsed);
  const t=mode==='day'?.5:mode==='night'?0:orbit.time,s=sampleTime(t),{a,b,w}=s;
  const tilt=mode==='auto'?skyTiltAt(orbit.progress*DAY_LENGTH_SECONDS):SKY_TILT;
  blend(scene.background,a[1],b[1],w);scene.fog.color.copy(scene.background);
  blend(hemi.color,a[2],b[2],w);blend(sun.color,a[3],b[3],w);
  hemi.intensity=s.ambient;sun.intensity=s.direct;renderer.toneMappingExposure=s.exposure;
  const starPose=starOrientation(orbit),starTilt=starPose.tilt;
  // Manual modes hold illumination only, never the celestial orbit.
  const d=solarDirection(t,tilt);dir.set(d.x,d.y,d.z).normalize();
  sun.target.position.copy(focus);sun.position.copy(focus).addScaledVector(dir,s.night?-360:360);
  camera.getWorldPosition(eye);sky.position.copy(eye);
  const celestial=solarDirection(orbit.time,starTilt);dir.set(celestial.x,celestial.y,celestial.z).normalize();
  sunDisk.position.copy(dir).multiplyScalar(1600);moonDisk.position.copy(dir).multiplyScalar(-1600);
  // Aerial view shows the full sphere; street view hides the disk below the horizon.
  sunDisk.visible=cityView||celestial.y>=-0.018;moonDisk.visible=cityView||celestial.y<=0.006;
  stars.material.opacity=s.lamps*Math.max(0,Math.min(1,-d.y*5));stars.visible=stars.material.opacity>.01;
  galaxy.material.opacity=stars.material.opacity;galaxy.visible=stars.visible;
  skyAxis.set(-NE*Math.cos(starTilt),Math.sin(starTilt),NE*Math.cos(starTilt));
  tiltAdjustment.setFromAxisAngle(tiltAxis,SKY_TILT-starTilt);
  galaxy.quaternion.setFromAxisAngle(skyAxis,starPose.angle).multiply(tiltAdjustment);
  stars.quaternion.copy(galaxy.quaternion);
  // Force fresh world matrices for the small celestial rig on every rendered frame.
  sky.updateMatrixWorld(true);
  gateGlow.emissiveIntensity=.08+2.42*s.lamps;for(const l of gateLights)l.intensity=650*s.lamps;
  for(const mat of busLights)mat.emissiveIntensity=3*s.lamps;
  if(s.night!==prevNight){prevNight=s.night;onNight(s.night);}
  return {mode,time:t,night:s.night,skyAngleDegrees:(orbit.progress%1)*360,label:mode==='auto'?'Auto · '+formatClock(t):mode==='day'?'☀ Day':'☾ Night'};
 }
 scene.add(sun.target);
 return {update,cycle(){mode=nextMode(mode);return mode;},get mode(){return mode;}};
}
// Keep standard-bus lamps unchanged. The articulated bus already has
// modeled rear lenses; illuminate those rather than adding bounding-box bulbs.
export function addBusCycleLights(T,bus){
 const bounds=new T.Box3().setFromObject(bus); // called before placing vehicle
 const articulated=bus.name==='Task 49 articulated trolleybus';
 const mats=[0xfff2d2,0xff2828].map(c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:0,roughness:.45}));
 const geom=new T.BoxGeometry(.20,.12,.05);
 for(const [i,z] of [bounds.min.z-.015,bounds.max.z+.015].entries()){
  if(i===1&&articulated)continue;
  for(const side of [-1,1]){
   const m=new T.Mesh(geom,mats[i]);m.name='Task 36 bus '+(i?'tail lamp':'headlamp');
   m.position.set(side*(bounds.max.x-bounds.min.x)*.37,bounds.min.y+.78,z);bus.add(m);
  }
 }
 if(!articulated)return mats;
 const rearMats=new Map();
 const illuminate=mat=>{
  if(mat?.name!=='Red lenses')return mat;
  if(!rearMats.has(mat)){
   const lens=mat.clone();lens.emissive.setHex(0xff2828);lens.emissiveIntensity=0;
   rearMats.set(mat,lens);
  }
  return rearMats.get(mat);
 };
 bus.traverse(obj=>{
  if(!obj.isMesh)return;
  obj.material=Array.isArray(obj.material)?obj.material.map(illuminate):illuminate(obj.material);
 });
 mats[1].dispose();
 return [mats[0],...rearMats.values()];
}
