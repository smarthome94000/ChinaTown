import {shift} from './walking-lanes.js';
import {WAYMO_WAYPOINTS} from './traffic.js';
import {STEP_X,STEP_Z} from './layout.js';
import {nsRules,ewRules,isCrossing} from './road-rules.js';

// Follow the long white/turquoise Waymo street sequence, on its right-side sidewalk.
// The pedestrian is independent of cars and of the existing Task 21 roster.
export const BLUE_WALKER_SPEED=1.25;
export const BLUE_WALKER_HEIGHT=1.75;
export const BLUE_WALKER_POSES=5;
export function longWalkerRoute(nodes=WAYMO_WAYPOINTS,lateral=0){
 const legs=nodes.map(([c,r],i)=>{
  const [nc,nr]=nodes[(i+1)%nodes.length];
  const dx=Math.sign(nc-c),dz=-Math.sign(nr-r);
  const half=dx?ewRules[r].half:nsRules[c].half;
  return {dx,dz,offset:half+(half===4?2:3.5)+lateral};
 });
 const points=nodes.map(([c,r],i)=>{
  const a=legs[(i+legs.length-1)%legs.length],b=legs[i];
  return {x:c*STEP_X-a.dz*a.offset-b.dz*b.offset,z:-r*STEP_Z+a.dx*a.offset+b.dx*b.offset};
 });
 let length=0;
 const segments=points.map((a,i)=>{
  const b=points[(i+1)%points.length],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
  const segment={a,dx,dz,l,start:length};length+=l;return segment;
 });
 return {points,segments,length};
}
export function createLongWalker(random=Math.random,lateral=0){
 const route=longWalkerRoute(undefined,lateral);
 return {name:'Blue Boy One',route,distance:random()*route.length,walkDistance:random()*1.5,speed:BLUE_WALKER_SPEED};
}
export function walkerPose(walker){
 const {route,distance,walkDistance}=walker;
 const s=((distance%route.length)+route.length)%route.length;
 const p=route.segments.find(q=>s<q.start+q.l)||route.segments.at(-1);
 const t=(s-p.start)/p.l,x=p.a.x+p.dx*t,z=p.a.z+p.dz*t;
 const yaw=Math.atan2(-p.dx,-p.dz);
 const frame=Math.floor(((walkDistance%1.5)+1.5)%1.5/1.5*BLUE_WALKER_POSES);
 return {x,y:isCrossing(x,z)?0:.17,z,yaw,frame};
}
export function advanceLongWalker(walker,dt){
 const travel=walker.speed*Math.max(0,Number.isFinite(dt)?dt:0);
 walker.distance=(walker.distance+travel)%walker.route.length;
 walker.walkDistance=(walker.walkDistance+travel)%1.5;
 return walkerPose(walker);
}

export function advanceProtectedLongWalker(walker,dt,controller){
 const next={...walker},p=advanceLongWalker(next,dt);
 if(controller.allow(walker,walkerPose(walker),p)){Object.assign(walker,next);}
 return walkerPose(walker);
}

export async function createLongWalkerAnimation(T,scene,loader=new T.TextureLoader()){
 const walker=createLongWalker(Math.random,shift(false));
 const map=await loader.loadAsync(new URL('./walk/cobalt-walker.webp',import.meta.url).href);
 map.colorSpace=T.SRGBColorSpace;
 const w=map.image.width/5,h=map.image.height/3;
 const frames=Array.from({length:15},(_,i)=>{
  const geo=new T.PlaneGeometry(w/h,1).translate(0,.5,0),uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++)uv.setXY(j,(i%5+uv.getX(j))/5,(2-Math.floor(i/5)+uv.getY(j))/3);
  return geo;
 });
 const mat=new T.MeshBasicMaterial({map,alphaTest:.90,side:T.DoubleSide});
 const mesh=new T.Mesh(frames[0],mat),eye=new T.Vector3();
 mesh.name=walker.name+' / long Waymo route';scene.add(mesh);
 function update(dt,camera,controller){
  const a=controller?advanceProtectedLongWalker(walker,dt,controller):advanceLongWalker(walker,dt);
  camera.getWorldPosition(eye);
  const angle=Math.atan2(eye.x-a.x,eye.z-a.z);
  const relative=a.yaw+Math.PI-angle,dot=Math.cos(relative);
  const row=dot>.67?1:dot<-.67?2:0;
  mesh.geometry=frames[row*5+a.frame];
  mesh.position.set(a.x,a.y,a.z);
  mesh.rotation.y=angle;
  mesh.scale.set((row===0&&Math.sin(relative)<0?-1:1)*BLUE_WALKER_HEIGHT,BLUE_WALKER_HEIGHT,BLUE_WALKER_HEIGHT);
 }
 return {walker,mesh,update};
}
