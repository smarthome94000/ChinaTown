// Task 49 model and passenger controls. Vehicle local forward is -Z.
export const BUS_SEATS=Object.freeze([
 ['Behind driver',-.95,1.99,-3.15],
 ['Rear left',-.95,1.99,4.43],
 ['Rear right',.95,1.99,4.43],
 ['Rear middle',0,1.99,4.43]
].map(Object.freeze));
export const BUS_ASSET=new URL('./assets/task49/Task49_CityBus.glb.gz',import.meta.url);
export async function decodeCityBus(bytes){
 if(bytes[0]===0x1f&&bytes[1]===0x8b){
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  return new Response(stream).arrayBuffer();
 }
 return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength);
}
// Task 49 shell repair. The saved bus has rectangular cut-outs around
// its wheel arches. Close the corners with matching body paint and fit
// opaque, recessed wheel tubs behind the original black arch trim.
// Do not modify the glazing, doors, original GLB, or rotating wheel pivots.
export function sealCityBusWheelWells(T,scene){
 const body=scene.getObjectByName('Body_Warm_silver_body');
 const stripe=scene.getObjectByName('Body_Transit_red');
 const chassis=scene.getObjectByName('Chassis_plank');
 if(!body?.material||!stripe?.material||!chassis?.material)throw Error('City bus shell materials missing');
 const root=scene.getObjectByName('CityBus_Root')??scene;
 if(root.getObjectByName('Wheel well shell repair'))return;
 const group=new T.Group();group.name='Wheel well shell repair';root.add(group);
 const R=.615,outer=.705,face=1.263,back=.76;
 const liner=chassis.material.clone();liner.name='Opaque wheel well liner';liner.opacity=1;liner.transparent=false;liner.depthWrite=true;liner.side=T.DoubleSide;
 function mesh(name,positions,material){
  const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.computeVertexNormals();
  const m=new T.Mesh(geometry,material);m.name=name;group.add(m);return m;
 }
 const quad=(v,a,b,c,d)=>v.push(...a,...b,...c,...a,...c,...d);
 for(const name of ['front_left','front_right','rear_left','rear_right']){
  const wheel=root.getObjectByName('Wheel_'+name);
  if(!wheel)throw Error('City bus wheel pivot missing: '+name);
  const {x,y,z}=wheel.position,side=Math.sign(x);
  // Paint only outside the circular tyre opening. Use the existing paint
  // materials, tucked under the existing exterior trim and adjacent panels.
  for(const [label,lo,hi,material] of [['red',.52,.83,stripe.material],['silver',.83,1.17,body.material]]){
   const vertices=[];
   const edge=h=>Math.sqrt(Math.max(0,R*R-(h-y)**2));
   const bands=Array.from({length:33},(_,i)=>lo+(hi-lo)*i/32);
   if(y+R>lo&&y+R<hi)bands.push(y+R);bands.sort((a,b)=>a-b);
   for(let i=1;i<bands.length;i++){
    const a=bands[i-1],b=bands[i];
    for(const direction of [-1,1]){
     const p=(h,d)=>[side*face,h,z+direction*d];
     quad(vertices,p(a,edge(a)),p(a,outer),p(b,outer),p(b,edge(b)));
    }
   }
   mesh('Wheel arch '+name+' '+label,vertices,material);
  }
  const cap=[],tub=[],point=(angle,depth)=>[side*depth,y+R*Math.sin(angle),z+R*Math.cos(angle)];
  for(let i=0;i<48;i++){
   const a=Math.PI*i/48,b=Math.PI*(i+1)/48;
   cap.push(side*back,y,z,...point(a,back),...point(b,back));
   quad(tub,point(a,back),point(a,face),point(b,face),point(b,back));
  }
  mesh('Wheel well '+name+' backing',cap,liner);
  mesh('Wheel well '+name+' curved liner',tub,liner);
 }
}
export async function loadCityBus(){
 const response=await fetch(BUS_ASSET);
 if(!response.ok)throw new Error('City bus asset HTTP '+response.status);
 const data=await decodeCityBus(new Uint8Array(await response.arrayBuffer()));
 if(new DataView(data).getUint32(0,true)!==0x46546c67)throw new Error('Invalid city bus GLB');
 const {GLTFLoader}=await import('./vendor/loaders/GLTFLoader.js');
 const T=await import('./vendor/three.module.js');
 const {scene}=await new GLTFLoader().parseAsync(data,new URL('./assets/task49/',import.meta.url).href);
 sealCityBusWheelWells(T,scene);
 addBusWindowTrim(T,scene);
 rememberBusDoors(T,scene);
 const wheels=['front_left','front_right','rear_left','rear_right'].map(name=>scene.getObjectByName('Wheel_'+name));
 if(wheels.some(w=>!w))throw new Error('City bus wheel pivots missing');
 scene.userData.roll=distance=>{for(const wheel of wheels)wheel.rotation.x-=distance/.51;};
 scene.name='Task 49 City Bus';
 return scene;
}
// Separate articulated model; preserve the original standard bus asset.
export const ARTICULATED_BUS_ASSET=new URL('./assets/task49/Task49_ArticulatedBus.glb.gz',import.meta.url);
export const ARTICULATED_BUS_SEATS=Object.freeze([
 ['Behind driver',-.94,1.98,-6.55],['Rear left',-.94,1.98,7.45],
 ['Rear right',.94,1.98,7.45],['Rear middle',0,1.98,7.60]
].map(Object.freeze));
export async function loadArticulatedBus(){
 const response=await fetch(ARTICULATED_BUS_ASSET);
 if(!response.ok)throw Error('Articulated bus asset HTTP '+response.status);
 const data=await decodeCityBus(new Uint8Array(await response.arrayBuffer()));
 if(new DataView(data).getUint32(0,true)!==0x46546c67)throw Error('Invalid articulated bus GLB');
 const {GLTFLoader}=await import('./vendor/loaders/GLTFLoader.js');
 const {scene}=await new GLTFLoader().parseAsync(data,new URL('./assets/task49/',import.meta.url).href);
 const T=await import('./vendor/three.module.js');
 addBusWindowTrim(T,scene);
 rememberBusDoors(T,scene);
 const wheels=['front','middle','rear'].flatMap(axle=>['left','right'].map(side=>scene.getObjectByName('Wheel_'+axle+'_'+side)));
 if(wheels.some(w=>!w))throw Error('Articulated bus wheel pivots missing');
 scene.userData.roll=distance=>{for(const wheel of wheels)wheel.rotation.x-=distance/.51;};
 scene.name='Task 49 articulated trolleybus';return scene;
}
// Boarding and exits are allowed along the route wherever the curb is clear.
export function busCurbPoint(p,offset=4.2){
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw);
 return {x:p.x+offset*c,z:p.z-offset*s};
}
export function canBoardBus(bus,player,clear){
 if(!busInPassengerService(bus)||busAtTerminal(bus))return false;
 return Number.isFinite(busBoardDistance(bus,player,clear));
}
// Project onto the whole passenger-side flank, not only the vehicle center.
// A player at either door can board even if the bus is a long articulated one.
export function busBoardDistance(bus,player,clear){
 if(!busInPassengerService(bus)||busAtTerminal(bus))return Infinity;
 const pose=bus.pose??{x:bus.g.position.x,z:bus.g.position.z,yaw:bus.g.rotation.y};
 const sin=Math.sin(pose.yaw),cos=Math.cos(pose.yaw),length=bus.halfLength??6.25;
 const dx=player.x-pose.x,dz=player.z-pose.z;
 const along=Math.max(-length,Math.min(length,dx*sin+dz*cos));
 let best=Infinity;
 for(const offset of [3.2,4.2,5.2,6.2,7.2]){
  const curb={x:pose.x+along*sin+offset*cos,z:pose.z+along*cos-offset*sin};
  const d=Math.hypot(player.x-curb.x,player.z-curb.z);
  if(d<=4.5&&clear(curb))best=Math.min(best,d);
 }
 return best;
}

// A passenger never boards during an invisible street transfer or after the
// last usable corner of a leg. The bus may continue empty to its turnaround.
export function busInPassengerService(bus){
 if(bus.warpRemaining>0||bus.warpTargetDistance!=null||bus.g?.visible===false)return false;
 if(!bus.terminalStops?.length||!bus.route)return true;
 const leg=bus.route.segments.find(s=>bus.distance>=s.start&&bus.distance<s.start+s.l);
 return !leg||bus.terminalStops.some(d=>d>=bus.distance-.05&&d<leg.start+leg.l);
}
export function busAtTerminal(bus){
 return !!bus.atPassengerStop&&(bus.actualSpeed??0)<=.05&&!!bus.terminalStops?.some(d=>Math.abs(d-bus.distance)<.05);
}

// Add a narrow, opaque black gasket at the actual edges of each exported
// glass pane. GLB batches separate panes by material, so recover connected
// components rather than outlining an entire window wall or covering glass.
export function addBusWindowTrim(T,bus){
 if(bus.getObjectByName('Black bus window trim'))return;
 bus.updateMatrixWorld(true);
 const inv=new T.Matrix4().copy(bus.matrixWorld).invert(),panes=[];
 bus.traverse(obj=>{
  if(!obj.isMesh||!obj.geometry?.attributes.position)return;
  const mats=Array.isArray(obj.material)?obj.material:[obj.material];
  if(!mats.some(m=>/glass|glazing/i.test(m?.name??'')))return;
  const geo=obj.geometry,p=geo.attributes.position,idx=geo.index;
  const v=new T.Vector3(),transform=new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld);
  const roots=[],points=[],lookup=new Map(),ids=[];
  const find=i=>{while(roots[i]!==i){roots[i]=roots[roots[i]];i=roots[i];}return i;};
  const union=(a,b)=>{a=find(a);b=find(b);if(a!==b)roots[b]=a;};
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(transform);
   const key=[v.x,v.y,v.z].map(x=>Math.round(x*10000)).join(',');
   let id=lookup.get(key);
   if(id===undefined){id=roots.length;roots.push(id);points.push(v.clone());lookup.set(key,id);}
   ids.push(id);
  }
  const count=idx?.count??p.count,get=i=>ids[idx?idx.getX(i):i];
  for(let i=0;i+2<count;i+=3){union(get(i),get(i+1));union(get(i),get(i+2));}
  const groups=new Map();
  for(let i=0;i<points.length;i++){const root=find(i);if(!groups.has(root))groups.set(root,new T.Box3());groups.get(root).expandByPoint(points[i]);}
  for(const box of groups.values()){
   const size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
   const axis=size.x<size.z?'x':'z',across=axis==='x'?'z':'x';
   if(size[axis]>.25||size[across]<.28||size.y<.28)continue;
   panes.push({size,center,axis,across});
  }
 });
 const group=new T.Group();group.name='Black bus window trim';bus.add(group);
 const mat=new T.MeshStandardMaterial({color:0x090a0b,roughness:.76});
 const trim=.055,depth=.038;
 const bar=(size,center)=>{const m=new T.Mesh(new T.BoxGeometry(size.x,size.y,size.z),mat);m.position.copy(center);group.add(m);};
 for(const {size,center,axis,across} of panes){
  const face=center[axis]+Math.sign(center[axis]||1)*(size[axis]/2+.013);
  for(const side of [-1,1]){
   const w=size.clone(),c=center.clone();w[axis]=depth;w.y=trim;w[across]+=trim;c[axis]=face;c.y+=side*size.y/2;bar(w,c);
   const h=size.clone(),d=center.clone();h[axis]=depth;h[across]=trim;h.y=size.y;d[axis]=face;d[across]+=side*size[across]/2;bar(h,d);
  }
 }
}

// Bus-local free passenger movement. The central aisle and side door bays
// are walkable; seats and body panels are not. Local +X is curb side.
export function busInteriorPlan(bus){
 const long=bus.variant==='articulated';
 return {minZ:long?-8.25:-4.85,maxZ:long?7.85:4.65,eyeY:long?2.30:2.28,
  doors:bus.g?.userData?.passengerDoorZ??(long?[-8.12,-3.93,3.44]:[-4.4,.7])};
}
export function busNearDoor(bus,walk){
 if(!walk||walk.x<.42)return false;
 return busInteriorPlan(bus).doors.some(z=>Math.abs(walk.z-z)<=.85);
}
export function moveBusPassenger(bus,walk,{forward=0,side=0,yaw=0,run=false,dt=0}={}){
 const plan=busInteriorPlan(bus),speed=(run?3.4:1.9)*Math.min(.05,Math.max(0,dt))/Math.max(1,Math.hypot(forward,side));
 const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
 const z=clamp(walk.z+(-Math.cos(yaw)*forward-Math.sin(yaw)*side)*speed,plan.minZ,plan.maxZ);
 const door=plan.doors.some(d=>Math.abs(z-d)<=.78);
 const x=clamp(walk.x+(-Math.sin(yaw)*forward+Math.cos(yaw)*side)*speed,-.32,door?1.02:.32);
 return {x,z,y:plan.eyeY};
}
export function busDoorCurbPoint(p,offset=4.2,localZ=0){
 const curb=busCurbPoint(p,offset);
 return {x:curb.x+Math.sin(p.yaw)*localZ,z:curb.z+Math.cos(p.yaw)*localZ};
}
function rememberBusDoors(T,scene){
 const group=scene.getObjectByName('Door_assemblies');if(!group)return;
 scene.updateMatrixWorld(true);
 const doors=[];
 for(const child of group.children){
  const box=new T.Box3().setFromObject(child);if(box.isEmpty())continue;
  const size=box.getSize(new T.Vector3()),center=box.getCenter(new T.Vector3());
  if(center.x>.55&&size.y>.7&&size.z>.25&&size.z<2.5)doors.push(center.z);
 }
 if(doors.length){doors.sort((a,b)=>a-b);scene.userData.passengerDoorZ=doors.filter((z,i)=>i===0||Math.abs(z-doors[i-1])>.65);}
}
