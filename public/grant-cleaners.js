import {eastWest,GATE_X,STEP_Z,GRANT_ROAD_HALF} from './layout.js';
import {ewRules} from './road-rules.js';
export const CLEANER_HEIGHT=4*.3048;
export const CORNER_INSET=2*.3048;
export const CLEANER_POSES=5;
export const SWEEP_SECONDS=1;
export function cleanerPlacements(){
 return eastWest.map((street,row)=>({name:'Cleaner '+(row+1),street,row,x:GATE_X-GRANT_ROAD_HALF-CORNER_INSET,z:-row*STEP_Z+ewRules[row].half+CORNER_INSET,y:.17,phase:(row*.37)%1}));
}
export function sweepFrame(seconds,phase=0){
 const u=((seconds/SWEEP_SECONDS+phase)%1+1)%1;
 return Math.min(CLEANER_POSES-1,Math.floor(u*CLEANER_POSES));
}
// A small missing end-of-Grant sidewalk cap ensures the Sutter southwest robot stands on concrete.
export function sutterCornerCap(){return {x:GATE_X-GRANT_ROAD_HALF-2,z:ewRules[0].half+3.5,w:4,d:7};}
export async function createCornerCleaners(T,scene,loader=new T.TextureLoader()){
 const map=await loader.loadAsync(new URL('./walk/grant-cleaner.webp',import.meta.url).href);
 map.colorSpace=T.SRGBColorSpace;
 const height=CLEANER_HEIGHT*440/409;
 const mat=new T.MeshBasicMaterial({map,alphaTest:.35,side:T.DoubleSide});
 const frames=Array.from({length:CLEANER_POSES},(_,i)=>{
  const geo=new T.PlaneGeometry(height,height).translate(-height*.075,height*(.5-15/440),0);
  const uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,(i+uv.getX(j))/CLEANER_POSES,uv.getY(j));
  return geo;
 });
 const actors=cleanerPlacements().map(p=>{
  const mesh=new T.Mesh(frames[0],mat);mesh.name=p.name+' / Grant & '+p.street;
  mesh.position.set(p.x,p.y,p.z);scene.add(mesh);return {p,mesh};
 });
 const eye=new T.Vector3();
 return {actors,update(time,camera){
  camera.getWorldPosition(eye);
  for(const {p,mesh} of actors){
   mesh.rotation.y=Math.atan2(eye.x-p.x,eye.z-p.z);
   mesh.geometry=frames[sweepFrame(time,p.phase)];
  }
 }};
}
