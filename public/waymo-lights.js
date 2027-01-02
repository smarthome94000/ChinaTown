// Task 13: metres, vehicle forward = local -Z. Two genuine shadowed lamps
// near the observer; distant fleet uses a conservative clipped road-light mesh
// so forty cars do not require eighty simultaneous shadow maps.
export const HEADLIGHT_RANGE=80*.3048;
export const HEADLIGHT_PITCH=20*Math.PI/180;
export const HALF_ANGLE=.22*1.2;
export const OUTWARD_YAW=.22*.2; // each lamp toes outward by 2.52 degrees
export const GROUND_AZIMUTH=Math.asin(Math.sin(HALF_ANGLE)/Math.cos(HEADLIGHT_PITCH));
const ROAD_Y=.059;
const COS_PITCH=Math.cos(HEADLIGHT_PITCH),SIN_PITCH=Math.sin(HEADLIGHT_PITCH);
export function headlightTarget(origin){
 const horizontal=HEADLIGHT_RANGE*COS_PITCH;
 return {x:origin.x-Math.sin(origin.yaw)*horizontal,y:origin.y-HEADLIGHT_RANGE*SIN_PITCH,z:origin.z-Math.cos(origin.yaw)*horizontal};
}
// Intersection of the 3D downward cone with the road plane, at a given azimuth.
export function groundBeamInterval(angle,drop=.68-ROAD_Y){
 const A=COS_PITCH*Math.cos(angle),B=SIN_PITCH,amplitude=Math.hypot(A,B),cutoff=Math.cos(HALF_ANGLE);
 if(amplitude<cutoff-1e-12||drop<=0)return null;
 const center=Math.atan2(B,A),spread=Math.acos(Math.min(1,cutoff/amplitude));
 const low=center-spread,high=Math.min(Math.PI/2,center+spread);
 const near=drop/Math.tan(high),far=Math.min(low>0?drop/Math.tan(low):Infinity,Math.sqrt(HEADLIGHT_RANGE**2-drop**2));
 return far>=near?{near,far}:null;
}
export const HEADLIGHT_HEIGHT=.68;
const FRONT=2.30, SIDE=.74, PAD=.24, STRIPS=32, CELL=12;
export function vehicleHeadlightGeometry(c){
 if(c?.kind!=='bus')return {front:FRONT,side:SIDE,height:HEADLIGHT_HEIGHT,w:2.25,d:4.65};
 // GLB front lens faces: standard z=-6.1975, articulated z=-9.21.
 return c.variant==='articulated'?{front:9.24,side:.86,height:1.04,w:2.6,d:18.5}:{front:6.23,side:.83,height:1.03,w:2.6,d:12.5};
}
export function headlightPose(p,side){
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw),lens=vehicleHeadlightGeometry(p.c);
 return {x:p.x+side*lens.side*c-lens.front*s,y:lens.height,z:p.z-side*lens.side*s-lens.front*c,yaw:p.yaw-side*OUTWARD_YAW};
}
export function beamStrength(distance,angle){
 const t=distance/HEADLIGHT_RANGE;
 if(t<0||t>=1||Math.abs(angle)>=HALF_ANGLE)return 0;
 const near=Math.min(1,distance/3),edge=Math.cos(Math.abs(angle)/HALF_ANGLE*Math.PI/2);
 return near*edge*edge*(1-t)*(1-t)*.85;
}
// Ray/OBB intersection in the horizontal plane. Enlarged edges safely prevent
// the low-detail road wash from leaking through narrow walls between samples.
export function rayBlock(x,z,dx,dz,box,pad=PAD){
 const c=box.cos??Math.cos(box.yaw||0),s=box.sin??Math.sin(box.yaw||0);
 const ox=(x-box.x)*c-(z-box.z)*s,oz=(x-box.x)*s+(z-box.z)*c;
 const ux=dx*c-dz*s,uz=dx*s+dz*c;
 // Work directly on the two slabs rather than allocating arrays per ray.
 let lo=0,hi=HEADLIGHT_RANGE;
 const rx=box.w/2+pad,rz=box.d/2+pad;
 if(Math.abs(ux)<1e-9){if(Math.abs(ox)>rx)return Infinity;}
 else{const a=(-rx-ox)/ux,b=(rx-ox)/ux;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(hi<lo)return Infinity;}
 if(Math.abs(uz)<1e-9){if(Math.abs(oz)>rz)return Infinity;}
 else{const a=(-rz-oz)/uz,b=(rz-oz)/uz;lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));if(hi<lo)return Infinity;}
 return lo;
}
export function clippedDistance(p,angle,boxes,owner){
 const a=p.yaw+angle,dx=-Math.sin(a),dz=-Math.cos(a);
 let max=HEADLIGHT_RANGE;
 for(const b of boxes)if(owner==null||b.owner!==owner){max=Math.min(max,rayBlock(p.x,p.z,dx,dz,b));if(max===0)break;}
 return Math.max(0,max);
}
export function blockerIndex(boxes){
 const cells=new Map(),key=(x,z)=>x+','+z;
 for(const source of boxes){
  const cos=Math.cos(source.yaw||0),sin=Math.sin(source.yaw||0);
  const b={...source,cos,sin,radius:Math.hypot(source.w,source.d)/2+PAD};
  const c=Math.abs(cos),s=Math.abs(sin);
  const rx=(c*b.w+s*b.d)/2+PAD,rz=(s*b.w+c*b.d)/2+PAD;
  for(let x=Math.floor((b.x-rx)/CELL);x<=Math.floor((b.x+rx)/CELL);x++)for(let z=Math.floor((b.z-rz)/CELL);z<=Math.floor((b.z+rz)/CELL);z++){
   const k=key(x,z);if(!cells.has(k))cells.set(k,[]);cells.get(k).push(b);
  }
 }
 return (x,z,r=HEADLIGHT_RANGE)=>{
  const found=new Set();
  for(let i=Math.floor((x-r)/CELL);i<=Math.floor((x+r)/CELL);i++)for(let j=Math.floor((z-r)/CELL);j<=Math.floor((z+r)/CELL);j++)for(const b of cells.get(key(i,j))||[])found.add(b);
  return [...found];
 };
}
export function opaqueMaterial(m){return !!m&&!m.transparent&&m.opacity!==0;}
export function createWaymoLights(T,scene,renderer,cars,obstacles){
 const staticNear=blockerIndex(obstacles),pool=[],world=new T.Vector3(),range=HEADLIGHT_RANGE;
 const MAX_NEAR=1; // 2 real shadow maps maximum, even with forty vehicles.
 for(let i=0;i<MAX_NEAR*2;i++){
  const l=new T.SpotLight(0xfff2d5,1450,range,HALF_ANGLE,.66,2);
  l.name='Waymo occluded low beam';l.castShadow=true;l.shadow.mapSize.set(512,512);
  l.shadow.camera.near=.10;l.shadow.camera.far=range;l.shadow.bias=-.00012;l.shadow.normalBias=.012;
  l.visible=false;scene.add(l,l.target);pool.push(l);
 }
 // Ground illumination for distant cars: dark vertices contribute zero light.
 const segments=[0,.12,.27,.48,.72,1],verticesPerStrip=segments.length*2;
 const max=cars.length*2*STRIPS*verticesPerStrip;
 const indexCount=cars.length*2*STRIPS*(segments.length-1)*6;
 // Each strip shares its triangle corners; clipping remains independent per strip.
 const indices=new (max>65535?Uint32Array:Uint16Array)(indexCount);
 for(let strip=0,j=0;strip<cars.length*2*STRIPS;strip++){
  const base=strip*verticesPerStrip;
  for(let k=0;k<segments.length-1;k++){const v=base+k*2;indices[j++]=v;indices[j++]=v+1;indices[j++]=v+3;indices[j++]=v;indices[j++]=v+3;indices[j++]=v+2;}
 }
 const points=new Float32Array(max*3),colors=new Float32Array(max*3);
 const geo=new T.BufferGeometry();geo.setIndex(new T.BufferAttribute(indices,1));
 geo.setAttribute('position',new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage));
 geo.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));
 const road=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.65,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false}));
 road.name='Waymo clipped distant road lights';road.frustumCulled=false;road.visible=false;scene.add(road);
 let night=false,performanceMode=false,lastScan=-Infinity,n=0;
 function markShadows(){
  scene.traverse(o=>{if(!o.isMesh||o===road)return;const mats=[].concat(o.material);if(mats.some(opaqueMaterial)){o.castShadow=true;o.receiveShadow=true;}});
 }
 function setNight(on){
  night=Boolean(on);road.visible=night;for(const c of cars)c.g.userData.setNightLights?.(night);
  renderer.shadowMap.enabled=night&&!performanceMode;renderer.shadowMap.type=T.PCFSoftShadowMap;
  if(night&&!performanceMode){markShadows();lastScan=-Infinity;}
  else{for(const l of pool)l.visible=false;if(!night)geo.setDrawRange(0,0);}
 }
 // In a headset avoid rendering the whole city twice more for nearby shadow
 // maps. Retain all lamps and the existing wall-clipped road beam geometry.
 function setPerformanceMode(on){
  on=Boolean(on);if(on===performanceMode)return;
  performanceMode=on;renderer.shadowMap.enabled=night&&!performanceMode;
  if(on){for(const l of pool)l.visible=false;}
  else if(night){markShadows();lastScan=-Infinity;}
 }
 function vertex(p,dir,d,clip){
  const drop=p.y-ROAD_Y,length=Math.hypot(d,drop),dot=(COS_PITCH*dir.cos*d+SIN_PITCH*drop)/length;
  const angle=Math.acos(Math.max(-1,Math.min(1,dot))),j=n++*3,b=beamStrength(length,angle)*(clip<dir.far?Math.min(1,Math.max(0,(clip-d)/.42)):1);
  points[j]=p.x+dir.x*d;points[j+1]=ROAD_Y;points[j+2]=p.z+dir.z*d;
  colors[j]=b;colors[j+1]=b*.88;colors[j+2]=b*.65;
 }
 const step=2*GROUND_AZIMUTH/STRIPS;
 const directionsByHeight=new Map();
 function beamDirections(height){
  if(!directionsByHeight.has(height)){
   const samples=[];let a=-GROUND_AZIMUTH;
   for(let k=0;k<=STRIPS;k++,a+=step){
    samples.push({angle:a,sin:Math.sin(a),cos:Math.cos(a),...(groundBeamInterval(a,height-ROAD_Y)||{near:0,far:0})});
   }
   directionsByHeight.set(height,samples);
  }
  return directionsByHeight.get(height);
 }
 function wash(p,boxes,owner){
  const s=Math.sin(p.yaw),c=Math.cos(p.yaw),tangent=Math.tan(GROUND_AZIMUTH);
  boxes=boxes.filter(b=>{const dx=b.x-p.x,dz=b.z-p.z,f=-dx*s-dz*c,side=dx*c-dz*s,r=b.radius??Math.hypot(b.w,b.d)/2+PAD;return b.owner!==owner&&f+r>=0&&f-r<=range&&Math.abs(side)<=Math.max(0,f+r)*tangent+r;});
  const directions=beamDirections(p.y);
  const dir=q=>({x:-(s*q.cos+c*q.sin),z:-(c*q.cos-s*q.sin),cos:q.cos,near:q.near,far:q.far});
  let a=directions[0].angle,da=dir(directions[0]),left=clippedDistance(p,a,boxes,owner);
  for(let k=0;k<STRIPS;k++){
   const sample=directions[k+1],b=sample.angle,db=dir(sample),right=clippedDistance(p,b,boxes,owner);
   const clip=Math.min(left,right,clippedDistance(p,(a+b)/2,boxes,owner));
   for(const u of segments){
    const a0=Math.min(clip,da.near+(da.far-da.near)*u),b0=Math.min(clip,db.near+(db.far-db.near)*u);
    vertex(p,da,a0,clip);vertex(p,db,b0,clip);
   }
   a=b;da=db;left=right;
  }
 }
 function update(camera,people=[],ridden=null,time=0){
  if(!night)return;
  // Refresh for asynchronously loaded assets, not on every frame.
  if(!performanceMode&&time-lastScan>1){markShadows();lastScan=time;}
  camera.getWorldPosition(world);
  const poses=cars.filter(c=>c.kind!=='bus'||c.g.visible!==false).map(c=>{const {w,d}=vehicleHeadlightGeometry(c);return {c,x:c.g.position.x,z:c.g.position.z,yaw:c.g.rotation.y,w,d,owner:c};});
  const ordered=performanceMode?[]:poses.map(p=>({p,dist:Math.hypot(p.x-world.x,p.z-world.z)})).filter(x=>x.dist<55&&world.y<30).sort((a,b)=>a.dist-b.dist);
  const real=new Set(performanceMode?[]:(ridden?[poses.find(p=>p.c===ridden)].filter(Boolean):ordered.slice(0,MAX_NEAR).map(x=>x.p)).slice(0,MAX_NEAR));
  const dynamicNear=blockerIndex([...poses,...people.filter(p=>Number.isFinite(p.x)&&Number.isFinite(p.z)).map(p=>({x:p.x,z:p.z,w:.6,d:.6}))]);
  n=0;let i=0;
  for(const p of poses){
   const boxes=real.has(p)?null:[...staticNear(p.x,p.z,range+p.d/2+4),...dynamicNear(p.x,p.z,range+p.d/2+4)];
   for(const side of [-1,1]){
    const origin=headlightPose(p,side);
    if(real.has(p)){
     const l=pool[i++];l.visible=true;l.position.set(origin.x,origin.y,origin.z);
     const target=headlightTarget(origin);l.target.position.set(target.x,target.y,target.z);
    }else wash(origin,boxes,p.c);
   }
  }
  for(;i<pool.length;i++)pool[i].visible=false;
  geo.setDrawRange(0,n/verticesPerStrip*(segments.length-1)*6);
  // Upload only the used portion of the fixed buffers. Draw range excludes the rest.
  for(const attribute of [geo.attributes.position,geo.attributes.color]){
   attribute.clearUpdateRanges();
   if(n){attribute.addUpdateRange(0,n*3);attribute.needsUpdate=true;}
  }
 }
 return {setNight,setPerformanceMode,update,road,pool};
}
