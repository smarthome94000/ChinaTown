import {kingPose} from './king-routes.js';
import {STEP_Z} from './layout.js';

async function addJedi(T,scene,agents,loader){
 const base=agents.find(a=>a.route.name==='Grant Ave');
 if(!base)return;
 const route={...base.route,start:STEP_Z+18,speed:1.2,reverse:true};
 const map=await loader.loadAsync(new URL('./walk/jedi.webp',import.meta.url).href);
 map.colorSpace=T.SRGBColorSpace;
 map.generateMipmaps=false;
 map.minFilter=T.LinearFilter;
 const frames=Array.from({length:48},(_,i)=>{
  const geo=new T.PlaneGeometry(208/286,1).translate(0,.5,0);
  const uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++){
   uv.setXY(j,(i%6+uv.getX(j))/6,(7-Math.floor(i/6)+(9+286*uv.getY(j))/300)/8);
  }
  return geo;
 });
 const mesh=new T.Mesh(frames[0],new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide}));
 mesh.name='Jedi Man / Grant Ave';
 mesh.userData.playerFrame=(relative,phase,moving)=>({geo:frames[((Math.round((-relative+Math.PI)*4/Math.PI)&7)*6)+(moving?Math.floor(phase)%6:0)],height:1.88});
 mesh.scale.set(1.88,1.88,1.88);
 scene.add(mesh);
 return (time,eye,controller,dt)=>{
  const {x,y,z,yaw}=controller?controller.clock(route,dt,t=>kingPose(route,t)):kingPose(route,time);
  const angle=Math.atan2(eye.x-x,eye.z-z);
  const view=Math.round((yaw-angle)*4/Math.PI)&7;
  const step=Math.floor((controller?route.motionTime??0:time)*route.speed*6/1.2)%6;
  mesh.geometry=frames[view*6+step];
  mesh.position.set(x,y,z);
  mesh.rotation.y=angle;
 };
}

// Each 224 x 320 frame has 310 visible pixels with five pixels of padding.
export const walkerHeight = design => (design.startsWith('Boy') ? 54 : 64)*.0254;

export async function createStreetAnimation(T,scene,agents,loader=new T.TextureLoader()){
 const materials=new Map(),eye=new T.Vector3();
 await Promise.all([...new Set(agents.map(a=>a.design))].map(async design=>{
  const id=design.toLowerCase().replace(' ','');
  const map=await loader.loadAsync(new URL('./walk/'+id+'.webp',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;
  materials.set(design,new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide}));
 }));
 const frames=Array.from({length:12},(_,i)=>{
  const geo=new T.PlaneGeometry(224/310,1).translate(0,.5,0);
  const uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++){
   uv.setXY(j,(i%4+uv.getX(j))/4,(2-Math.floor(i/4)+(5+310*uv.getY(j))/320)/3);
  }
  return geo;
 });
 const actors=agents.map((a,index)=>{
  const mesh=new T.Mesh(frames[0],materials.get(a.design));
  mesh.name=a.design+' / '+a.route.name;
  mesh.userData.playerFrame=(relative,phase,moving)=>{const facing=Math.PI-relative,away=Math.cos(facing)<-.22,step=moving?Math.floor(phase)%8:0;return {geo:frames[away?8+Math.floor(step/2):step],height:walkerHeight(a.design),flip:Math.sin(facing)<0?-1:1};};
  scene.add(mesh);
  return {mesh,a,index,height:walkerHeight(a.design)};
 });
 const jedi=await addJedi(T,scene,agents,loader).catch(e=>console.warn('Jedi Man unavailable',e));
 return (time,camera,controller,dt=0)=>{
  camera.getWorldPosition(eye);
  jedi?.(time,eye,controller,dt);
  for(const {mesh,a,index,height} of actors){
   const dx=eye.x-a.x,dz=eye.z-a.z,angle=Math.atan2(dx,dz);
   const relative=a.yaw+Math.PI-angle;
   const away=Math.cos(relative)<-.22;
   const step=Math.floor((controller?a.motionTime??0:time)*a.route.speed/1.26/.12+index*3.71)%8;
   mesh.geometry=frames[away?8+Math.floor(step/2):step];
   mesh.position.set(a.x,a.y,a.z);
   mesh.rotation.y=angle;
   mesh.scale.set(Math.sin(relative)<0?-height:height,height,height);
  }
 };
}

