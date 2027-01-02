import festiveSun from './new-year-sun-art.js?v=1';
import festiveMoon from './new-year-moon-art.js?v=1';
import {makeMilkyWayDome,makeStarField} from './milky-way.js';
// Task 36: one continuously advancing two-hour day, independent of physics dt.
export const DAY_LENGTH_SECONDS=7200;
export const DAY_VARIATION_SECONDS=14*60;
export const AUTO_START_TIME=0; // Midnight: every new game begins in automatic Night.
// Randomize once per full revolution, never per frame. No discontinuity at the handoff.
export function createOrbitClock(random=Math.random){
 const duration=()=>DAY_LENGTH_SECONDS+DAY_VARIATION_SECONDS*random();
 let start=0,period=duration(),turn=0;
 return {sample(elapsed){
  while(elapsed>=start+period){start+=period;turn++;period=duration();}
  const fraction=Math.max(0,(elapsed-start)/period);
  return {time:wrapTime(AUTO_START_TIME+fraction),progress:turn+fraction,period,turn};
 }};
}
export const wrapTime=t=>((t%1)+1)%1;
export const timeAt=(elapsed,start=AUTO_START_TIME)=>wrapTime(start+elapsed/DAY_LENGTH_SECONDS);
export const isNight=t=>{t=wrapTime(t);return t<.25||t>=.75;};
export const formatClock=t=>{const m=Math.floor(wrapTime(t)*1440+1e-8)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');};
export const nextMode=m=>({auto:'day',day:'night',night:'real',real:'auto'}[m]||'auto');
export const REAL_TIME_ZONE='America/Los_Angeles';
const realClockFormatter=new Intl.DateTimeFormat('en-GB',{timeZone:REAL_TIME_ZONE,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const RAD=Math.PI/180, SF_LAT=37.79*RAD,SF_LON=-122.4;
// Approximate solar position from UTC, independent of the player's time zone.
// The local clock is exact (as reported by the device); the solar orbit uses
// a seasonal equation-of-time/declination approximation and standard horizon.
export function sampleRealTime(wallTime=Date.now()){
 const date=new Date(wallTime),clock=realClockFormatter.format(date),[h,m,s]=clock.split(':').map(Number);
 const time=(h*3600+m*60+s)/86400;
 const n=(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate())-Date.UTC(date.getUTCFullYear(),0,1))/86400000;
 const minutes=date.getUTCHours()*60+date.getUTCMinutes()+date.getUTCSeconds()/60;
 const yearDays=(Date.UTC(date.getUTCFullYear()+1,0,1)-Date.UTC(date.getUTCFullYear(),0,1))/86400000;
 const gamma=2*Math.PI/yearDays*(n+(minutes/60-12)/24);
 const equation=229.18*(.000075+.001868*Math.cos(gamma)-.032077*Math.sin(gamma)-.014615*Math.cos(2*gamma)-.040849*Math.sin(2*gamma));
 const dec=.006918-.399912*Math.cos(gamma)+.070257*Math.sin(gamma)-.006758*Math.cos(2*gamma)+.000907*Math.sin(2*gamma)-.002697*Math.cos(3*gamma)+.00148*Math.sin(3*gamma);
 const solarMinutes=((minutes+equation+4*SF_LON)%1440+1440)%1440;
 const ha=(solarMinutes/4-180)*RAD;
 const horizon=Math.acos(Math.max(-1,Math.min(1,(Math.sin(-.833*RAD)-Math.sin(SF_LAT)*Math.sin(dec))/(Math.cos(SF_LAT)*Math.cos(dec)))));
 // Align the existing lighting keyframes with the local season's sunrise/sunset.
 const phase=Math.abs(ha)<=horizon?.5+ha/(4*horizon):ha<0?.25*(ha+Math.PI)/(Math.PI-horizon):.75+.25*(ha-horizon)/(Math.PI-horizon);
 const direction={x:-Math.cos(dec)*Math.sin(ha),y:Math.sin(SF_LAT)*Math.sin(dec)+Math.cos(SF_LAT)*Math.cos(dec)*Math.cos(ha),z:Math.sin(SF_LAT)*Math.cos(dec)*Math.cos(ha)-Math.cos(SF_LAT)*Math.sin(dec)};
 return {time,phase,clock:clock.slice(0,5),direction,night:Math.abs(ha)>horizon};
}
export const effectiveTime=(mode,elapsed,wallTime)=>mode==='day'?.5:mode==='night'?0:mode==='real'?sampleRealTime(wallTime).time:timeAt(elapsed);
// Sky, ambient sky, sun color, ambient intensity, sun intensity, exposure, lamp intensity.
export const KEYFRAMES=[
 [0,0x17283c,0x7898ce,0x9eb9ee,.65,.22,1,1],
 [.20,0x23334f,0x829aca,0xb2b5e2,.72,.22,1,1],
 [.25,0xe8a785,0xffc99d,0xffa26c,1.12,.4,1.1,.65],
 [.30,0x9cc9e6,0xdcefff,0xffe4ba,1.35,2.65,1.12,0],
 [.5,0x91c5e7,0xe6f2ff,0xfff4dc,1.45,3.1,1.12,0],
 [.70,0x9cc9e6,0xdcefff,0xffd9a8,1.35,2.65,1.12,0],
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
export const CELESTIAL_SIZE_MULTIPLIER=6.5;
export const CELESTIAL_DISTANCE=1600;
export const CELESTIAL_TEXTURES={sun:'./assets/sky/sun-sunglasses.webp',moon:'./assets/sky/moon-mineral.webp'};
// Switch off to restore the original sky artwork without changing the celestial cycle.
export const NEW_YEAR_ART_ENABLED=true;
export const NEW_YEAR_MOON_SCALE=6;
const activeCelestialTextures=NEW_YEAR_ART_ENABLED?{sun:festiveSun,moon:festiveMoon}:CELESTIAL_TEXTURES;
// UVs correspond to the square, padded user-supplied images. Masks keep the uploaded lettering intact.
export function newYearMoonAlpha(x,y){const d=Math.hypot((x-.5)/.491,(y-.5)/.477);return Math.max(0,Math.min(1,(1-d)/.008));}
const sunTips=[[770,10],[927,31],[1052,88],[1189,205],[1253,345],[1289,500],[1249,655],[1171,780],[1050,899],[917,990],[757,1013],[611,990],[482,911],[344,791],[274,660],[241,500],[270,351],[348,204],[467,89],[615,31]];
const sunSilhouette=sunTips.flatMap((tip,i)=>{const next=sunTips[(i+1)%sunTips.length],angle=Math.atan2(tip[1]-512,tip[0]-768),nextAngle=Math.atan2(next[1]-512,next[0]-768),delta=((nextAngle-angle+Math.PI*3)%(Math.PI*2))-Math.PI,mid=angle+delta/2;return [tip,[768+316*Math.cos(mid),512+316*Math.sin(mid)]];});
export function newYearSunAlpha(x,y){const px=x*1100+218,py=(1-y)*1100-38; if(Math.hypot(px-768,py-512)<=315)return 1;let inside=false;for(let i=0,j=sunSilhouette.length-1;i<sunSilhouette.length;j=i++){const [ax,ay]=sunSilhouette[i],[bx,by]=sunSilhouette[j];if((ay>py)!==(by>py)&&px<(bx-ax)*(py-ay)/(by-ay)+ax)inside=!inside;}return inside?1:0;}
// The visible automatic orbit reaches zenith at noon and midnight, retaining its
// changing lateral tilt between those culminations.
export const celestialTilt=(time,tilt)=>tilt*Math.abs(Math.sin(wrapTime(time)*2*Math.PI));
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
 const disk=(kind,color,r)=>{
  // Transparent billboards stay upright in the game and in VR; keep a round fallback
  // until the replacement art loads, including offline or failed texture loading.
  const size=32,pixels=new Uint8Array(size*size*4);
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
   const i=4*(y*size+x),a=Math.max(0,Math.min(1,16-Math.hypot(x-15.5,y-15.5)));
   pixels[i]=pixels[i+1]=pixels[i+2]=255;pixels[i+3]=Math.round(a*255);
  }
  const fallback=new T.DataTexture(pixels,size,size,T.RGBAFormat);fallback.needsUpdate=true;fallback.magFilter=T.LinearFilter;
  const mat=new T.SpriteMaterial({map:fallback,color,fog:false,toneMapped:false,depthWrite:false,transparent:true,alphaTest:.015});
  const m=new T.Sprite(mat),diameter=2*r*CELESTIAL_SIZE_MULTIPLIER*(kind==='moon'&&NEW_YEAR_ART_ENABLED?NEW_YEAR_MOON_SCALE:1);
  m.scale.set(diameter,diameter,1);m.renderOrder=2;m.userData.texture=NEW_YEAR_ART_ENABLED?'Task 36 New Year '+kind:CELESTIAL_TEXTURES[kind];sky.add(m);
  if(typeof document!=='undefined')new T.TextureLoader().load(new URL(activeCelestialTextures[kind],import.meta.url).href,texture=>{
   if(NEW_YEAR_ART_ENABLED){
    // Bake transparency into the texture at load time; keep weather alphaMap reserved for ray suppression.
    const image=texture.image,canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;
    const ctx=canvas.getContext('2d');if(ctx){ctx.drawImage(image,0,0);const pixels=ctx.getImageData(0,0,canvas.width,canvas.height);const mask=kind==='sun'?newYearSunAlpha:newYearMoonAlpha;
     for(let y=0;y<canvas.height;y++)for(let x=0;x<canvas.width;x++){const i=4*(y*canvas.width+x)+3;let a=0;for(const dy of [.25,.75])for(const dx of [.25,.75])a+=mask((x+dx)/canvas.width,1-(y+dy)/canvas.height);pixels.data[i]=Math.round(pixels.data[i]*a/4);}
     ctx.putImageData(pixels,0,0);texture.image=canvas;texture.needsUpdate=true;
    }
   }
   texture.colorSpace=T.SRGBColorSpace;texture.minFilter=T.LinearMipmapLinearFilter;texture.magFilter=T.LinearFilter;
   mat.map=texture;mat.color.setHex(0xffffff);mat.needsUpdate=true;fallback.dispose();
  },undefined,error=>console.warn('Task 36 sky artwork unavailable; retaining circular fallback',error));
  return m;
 };
 const sunDisk=disk('sun',0xffe2a5,28),moonDisk=disk('moon',0xe2edff,9);
 sunDisk.name='Task 36 sun';moonDisk.name='Task 36 moon';
 // The ray extensions are baked into the texture. A soft circular alpha mask
 // retains the sunglasses face whilst hiding the exterior spokes; original
 // texture is unchanged and returns immediately when clear conditions settle.
 const coreSize=128,corePixels=new Uint8Array(coreSize*coreSize*4);
 for(let y=0;y<coreSize;y++)for(let x=0;x<coreSize;x++){
  const d=Math.hypot((x+.5)/coreSize-.5,(y+.5)/coreSize-.5),a=Math.round(255*Math.max(0,Math.min(1,((NEW_YEAR_ART_ENABLED?.29:.337)-d)/.012))),i=(y*coreSize+x)*4;
  corePixels[i]=corePixels[i+1]=corePixels[i+2]=a;corePixels[i+3]=255;
 }
 const sunCoreMask=new T.DataTexture(corePixels,coreSize,coreSize,T.RGBAFormat);sunCoreMask.needsUpdate=true;sunCoreMask.minFilter=T.LinearFilter;sunCoreMask.magFilter=T.LinearFilter;
 const stars=makeStarField(T);sky.add(stars);
 const c0=new T.Color(),c1=new T.Color(),dir=new T.Vector3(),eye=new T.Vector3();
 // Normal of the same tilted celestial orbit; rotate the star sphere as one rig.
 const skyAxis=new T.Vector3(),tiltAxis=new T.Vector3(NE,0,NE),tiltAdjustment=new T.Quaternion();
 const blend=(dst,a,b,w)=>dst.copy(c0.setHex(a)).lerp(c1.setHex(b),w);
 // The procedural panorama's galactic plane normal in sphere coordinates.
 // Put its pole 25° from the Moon, keeping the luminous band on the other side.
 const galaxyPole=new T.Vector3(-.88,.22,.42).normalize(),up=new T.Vector3(0,1,0);
 const galaxyBase=new T.Quaternion().setFromUnitVectors(galaxyPole,new T.Vector3(0,Math.cos(25*Math.PI/180),-Math.sin(25*Math.PI/180)));
 const moonDirection=new T.Vector3(),galaxyAlignment=new T.Quaternion();
 const epoch=performance.now(),orbitClock=createOrbitClock();let mode='auto',prevNight=null,manualStartProgress=null,realSecond=null,realState=null;
 function update(now,camera,focus,{cityView=false,wallTime=Date.now(),sunArtworkOpacity=1,sunRaysVisible=true,sunOcclusion=null}={}){
  const elapsed=Math.max(0,(now-epoch)/1000),orbit=orbitClock.sample(elapsed);
  if(mode==='real'&&Math.floor(wallTime/1000)!==realSecond){realSecond=Math.floor(wallTime/1000);realState=sampleRealTime(wallTime);}
  const live=mode==='real'?realState:null;
  const t=live?live.phase:mode==='day'?.5:mode==='night'?0:orbit.time,s=sampleTime(t),{a,b,w}=s;
  const tilt=mode==='auto'?skyTiltAt(orbit.progress*DAY_LENGTH_SECONDS):SKY_TILT;
  blend(scene.background,a[1],b[1],w);scene.fog.color.copy(scene.background);
  blend(hemi.color,a[2],b[2],w);blend(sun.color,a[3],b[3],w);
  hemi.intensity=s.ambient;sun.intensity=s.direct;renderer.toneMappingExposure=s.exposure;
  const starPose=live?{angle:skyRotation(live.time),tilt:SKY_TILT}:starOrientation(orbit),starTilt=starPose.tilt;
  // Manual modes hold illumination only, never the celestial orbit.
  const d=live?live.direction:solarDirection(t,celestialTilt(t,tilt));dir.set(d.x,d.y,d.z).normalize();
  sun.target.position.copy(focus);sun.position.copy(focus).addScaledVector(dir,s.night?-360:360);
  camera.getWorldPosition(eye);sky.position.copy(eye);
  // Manual Day starts at noon (Sun overhead); manual Night starts at midnight
  // (Moon overhead). Both continue their orbit while lighting remains fixed.
  // Auto starts at midnight and cycles naturally through dawn, noon and dusk.
  if((mode==='day'||mode==='night')&&manualStartProgress===null)manualStartProgress=orbit.progress;
  const bodyTime=live?live.time:mode==='auto'?orbit.time:wrapTime((mode==='day'?.5:0)+orbit.progress-manualStartProgress);
  const celestial=live?live.direction:solarDirection(bodyTime,mode==='auto'?celestialTilt(bodyTime,starTilt):0);dir.set(celestial.x,celestial.y,celestial.z).normalize();
  sunDisk.position.copy(dir).multiplyScalar(CELESTIAL_DISTANCE);moonDirection.copy(dir).negate();
  moonDisk.position.copy(moonDirection).multiplyScalar(CELESTIAL_DISTANCE);
  // Aerial view shows the full sphere; street view hides the disk below the horizon.
  const raysAllowed=sunRaysVisible&&(!sunOcclusion||!sunOcclusion(eye,dir));
  const alphaMap=raysAllowed?null:sunCoreMask;if(sunDisk.material.alphaMap!==alphaMap){sunDisk.material.alphaMap=alphaMap;sunDisk.material.needsUpdate=true;}
  sunDisk.material.opacity=Math.max(0,Math.min(1,Number.isFinite(sunArtworkOpacity)?sunArtworkOpacity:0));
  sunDisk.visible=sunDisk.material.opacity>.015&&(cityView||celestial.y>=-0.018);moonDisk.visible=cityView||celestial.y<=0.006;
  stars.material.opacity=s.lamps*Math.max(0,Math.min(1,-d.y*5));stars.visible=stars.material.opacity>.01;
  galaxy.material.opacity=stars.material.opacity;galaxy.visible=stars.visible;
  skyAxis.set(-NE*Math.cos(starTilt),Math.sin(starTilt),NE*Math.cos(starTilt));
  tiltAdjustment.setFromAxisAngle(tiltAxis,SKY_TILT-starTilt);
  stars.quaternion.setFromAxisAngle(skyAxis,starPose.angle).multiply(tiltAdjustment);
  // Separate the Milky Way's bright band from the Moon while the background stars
  // continue their original uninterrupted rotation. The band remains at least 65°
  // from the lunar center, with the brighter visible arc on the far side of the sky.
  galaxyAlignment.setFromUnitVectors(up,moonDirection);
  galaxy.quaternion.copy(galaxyAlignment).multiply(galaxyBase);
  // Force fresh world matrices for the small celestial rig on every rendered frame.
  sky.updateMatrixWorld(true);
  gateGlow.emissiveIntensity=.08+2.42*s.lamps;for(const l of gateLights)l.intensity=650*s.lamps;
  for(const mat of busLights)mat.emissiveIntensity=(mat.userData.busDayIntensity??0)*(1-s.lamps)+(mat.userData.busNightIntensity??BUS_EXTERIOR_NIGHT_INTENSITY)*s.lamps;
  if(s.night!==prevNight){prevNight=s.night;onNight(s.night);}
  return {mode,time:live?live.time:t,night:s.night,skyAngleDegrees:live?live.time*360:(orbit.progress%1)*360,label:live?'Real Time · '+live.clock:mode==='auto'?'Auto · '+formatClock(t):mode==='day'?'☀ Day':'☾ Night'};
 }
 scene.add(sun.target);
 return {update,setMode(value){if(['auto','day','night','real'].includes(value)){mode=value;manualStartProgress=null;}return mode;},cycle(){mode=nextMode(mode);manualStartProgress=null;return mode;},get mode(){return mode;}};
}
// Cabin lighting is an inexpensive local emissive fill rather than world-space
// point lights, so it stays inside the vehicles and does not light the street.
export const BUS_EXTERIOR_NIGHT_INTENSITY=3;
export const BUS_CABIN_BRIGHTNESS_RATIO=.75;
// Cabin fixtures reach three quarters of the exterior night-lamp intensity;
// retain the gentler 56% indirect fill so surfaces stay less bright than fixtures.
export const BUS_CABIN_FIXTURE_INTENSITY=BUS_EXTERIOR_NIGHT_INTENSITY*BUS_CABIN_BRIGHTNESS_RATIO;
export const BUS_CABIN_FILL_INTENSITY=BUS_CABIN_FIXTURE_INTENSITY*.56;
const BUS_CABIN_FILL_NAMES=new Set(['Blue fabric seats','Non-slip floor','Interior walls']);
export function addBusCabinLights(T,bus){
 const articulated=bus.name==='Task 49 articulated trolleybus';
 const clones=new Map(),materials=[];
 function cabinMaterial(mat,fixture=false){
  if(!mat?.isMeshStandardMaterial)return mat;
  if(!clones.has(mat)){
   const m=mat.clone();m.emissive.copy(fixture?new T.Color(0xfff1d5):mat.color);
   if(!fixture)m.emissive.multiply(new T.Color(0xfff3e1));
   m.emissiveIntensity=0;m.userData.busNightIntensity=fixture?BUS_CABIN_FIXTURE_INTENSITY:BUS_CABIN_FILL_INTENSITY;
   m.userData.busCabinRole=fixture?'fixture':'fill';clones.set(mat,m);materials.push(m);
  }
  return clones.get(mat);
 }
 bus.traverse(obj=>{
  if(!obj.isMesh)return;
  const parent=obj.parent?.name??'';
  const interior=articulated?['Front_section','Rear_section','Accordion_joint'].includes(parent):parent==='Interior';
  if(!interior)return;
  const apply=m=>{
   if(!articulated&&m?.name==='White lamps')return cabinMaterial(m,true);
   if(BUS_CABIN_FILL_NAMES.has(m?.name)||(!articulated&&m?.name==='Safety yellow'))return cabinMaterial(m);
   return m;
  };
  obj.material=Array.isArray(obj.material)?obj.material.map(apply):apply(obj.material);
 });
 if(articulated){
  // The articulated asset has grab rails but no modeled ceiling light panels.
  // Add two rows in both passenger sections, below the roof, clear of the joint.
  const mat=new T.MeshStandardMaterial({color:0xdedbd0,emissive:0xfff1d5,emissiveIntensity:0,roughness:.65});
  mat.name='Task 49 dim cabin fixtures';mat.userData.busNightIntensity=BUS_CABIN_FIXTURE_INTENSITY;mat.userData.busCabinRole='fixture';materials.push(mat);
  const positions=[-7.0,-5.3,-3.6,-1.9,2.8,4.4,6.0,7.6];
  const fixtures=new T.InstancedMesh(new T.BoxGeometry(.15,.035,1.0),mat,positions.length*2);
  fixtures.name='Task 49 articulated interior ceiling lights';
  const matrix=new T.Matrix4();let i=0;
  for(const z of positions)for(const x of [-.70,.70])fixtures.setMatrixAt(i++,matrix.makeTranslation(x,2.82,z));
  fixtures.instanceMatrix.needsUpdate=true;bus.add(fixtures);
 }
 return materials;
}
// A modest color-matched night fill keeps the exterior readable under the moonlight
// without washing out the paint, glazing or tires. Daytime appearance is unchanged.
export const BUS_BODY_NIGHT_INTENSITY=.42;
export function addBusBodyFill(T,bus){
 const paints=new Set(['Warm silver body','Transit red','Roof ivory','Accordion rubber','Accordion ribs','Destination amber']);
 const clones=new Map();
 const illuminate=m=>{
  if(!m?.isMeshStandardMaterial||!paints.has(m.name)||m.transparent)return m;
  if(!clones.has(m)){const copy=m.clone();copy.emissive.copy(m.color);copy.emissiveIntensity=0;copy.userData.busDayIntensity=0;copy.userData.busNightIntensity=m.name==='Destination amber'?1.6:BUS_BODY_NIGHT_INTENSITY;copy.userData.busBodyFill=true;clones.set(m,copy);}
  return clones.get(m);
 };
 bus.traverse(o=>{if(o.isMesh)o.material=Array.isArray(o.material)?o.material.map(illuminate):illuminate(o.material);});
 return [...clones.values()];
}
// Both buses use existing modeled headlight and tail lenses, never floating bulbs.
export function addBusCycleLights(T,bus){
 const articulated=bus.name==='Task 49 articulated trolleybus';
 const lenses=new Map();
 const illuminate=(mat,parent,name)=>{
  const head=/white lamps/i.test(mat?.name??'')&&(parent===(articulated?'Front_section':'Exterior_details')||/headlight/i.test(name)),tail=/red lenses/i.test(mat?.name??'')&&parent===(articulated?'Rear_section':'Exterior_details');
  if(!head&&!tail)return mat;
  if(!lenses.has(mat)){
   const lens=mat.clone();lens.emissive.setHex(head?0xfff2d2:0xff2828);lens.emissiveIntensity=head?.35:0;lens.userData.busDayIntensity=head?.35:0;lens.userData.busNightIntensity=head?5:BUS_EXTERIOR_NIGHT_INTENSITY;lenses.set(mat,lens);
  }
  return lenses.get(mat);
 };
 bus.traverse(obj=>{
  if(!obj.isMesh)return;
  const parent=obj.parent?.name??'';
  obj.material=Array.isArray(obj.material)?obj.material.map(m=>illuminate(m,parent,obj.name)):illuminate(obj.material,parent,obj.name);
 });
 return [...lenses.values(),...addBusCabinLights(T,bus),...addBusBodyFill(T,bus)];
}
