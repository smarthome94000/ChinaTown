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
 const wheels=['front','middle','rear'].flatMap(axle=>['left','right'].map(side=>scene.getObjectByName('Wheel_'+axle+'_'+side)));
 if(wheels.some(w=>!w))throw Error('Articulated bus wheel pivots missing');
 scene.userData.roll=distance=>{for(const wheel of wheels)wheel.rotation.x-=distance/.51;};
 scene.name='Task 49 articulated trolleybus';return scene;
}
// Door clearance is checked at passenger stops only, not at a crosswalk.
export function busCurbPoint(p,offset=4.2){
 const s=Math.sin(p.yaw),c=Math.cos(p.yaw);
 return {x:p.x+offset*c,z:p.z-offset*s};
}
export function canBoardBus(bus,player,clear){
 if(!bus.atPassengerStop||bus.actualSpeed>.05)return false;
 const curb=busCurbPoint(bus.pose??{x:bus.g.position.x,z:bus.g.position.z,yaw:bus.g.rotation.y});
 return Math.hypot(player.x-curb.x,player.z-curb.z)<3&&clear(curb);
}
