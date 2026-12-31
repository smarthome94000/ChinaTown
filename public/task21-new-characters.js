import {northSouth,eastWest} from './layout.js';
import {sidewalkRoutes,randomSidewalkRoute,kingPose} from './king-routes.js';
import {longWalkerRoute,advanceLongWalker,walkerPose,advanceProtectedLongWalker} from './long-walker.js';
export const BABY_HEIGHT=28*.0254, RIDER_BODY_HEIGHT=69*.0254, RIDER_PLATFORM_HEIGHT=5*.0254;
export function newCharacterRoster(sidewalks=[],random=Math.random){
 const group=(names,kind,min,max)=>sidewalkRoutes(names,sidewalks,true).map((base,i)=>({
  id:kind+'-'+(i+1),kind,route:{...(kind==='Baby Number Three'?randomSidewalkRoute(base,sidewalks,random):base),start:base.lo+(base.hi-base.lo)*(.04+.92*random()),reverse:random()<.5,speed:min+(max-min)*random()},phase:random(),long:false
 }));
 const extra=(kind,count,min,max)=>{
  const route=longWalkerRoute(),speed=min+(max-min)*random();
  return {id:kind+'-'+count,kind,long:true,phase:random(),walker:{route,distance:random()*route.length,walkDistance:random()*1.5,speed}};
 };
 return [...group(eastWest,'Baby Number Three',.65,.85),extra('Baby Number Three',12,.65,.85),
 ...group(northSouth,'Black Rider',1.35,1.65),extra('Black Rider',8,1.35,1.65)];
}
export function advanceNewCharacter(agent,time,dt){
 // Existing sidewalk pose uses model-forward -Z; convert to +Z-facing sprite heading.
 const pose=agent.long?advanceLongWalker(agent.walker,dt):kingPose(agent.route,time);
 return {...pose,yaw:agent.long?pose.yaw+Math.PI:pose.yaw,frame:Math.floor((time*8+agent.phase*8)%8)};
}
function loadImg(path){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL('./task21/'+path,import.meta.url).href;});}
function cut(T,im,rect,mirror=false){
 const [x,y,w,h]=rect,c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d',{willReadFrequently:true});if(mirror){ctx.translate(w,0);ctx.scale(-1,1);}
 ctx.drawImage(im,x,y,w,h,0,0,w,h);
 const pixels=ctx.getImageData(0,0,w,h),d=pixels.data;
 // Key near-white studio backdrop; do not alter the dark suit or green costume.
 for(let i=0;i<d.length;i+=4){
  const lo=Math.min(d[i],d[i+1],d[i+2]),hi=Math.max(d[i],d[i+1],d[i+2]);
  if(lo>215&&hi-lo<18)d[i+3]=Math.round(d[i+3]*Math.max(0,(245-lo)/30));
 }
 ctx.putImageData(pixels,0,0);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
 const geo=new T.PlaneGeometry(w/h,1).translate(0,.5,0);
 return {geo,mat:new T.MeshBasicMaterial({map,transparent:true,alphaTest:.35,side:T.DoubleSide})};
}
export async function createNewCharacters(T,scene,sidewalks){
 const [baby,rider,walk]=await Promise.all(['baby-views.webp','black-rider-views.webp','baby-walk.webp'].map(loadImg));
 // Use reliable front, quarter, side, rear-quarter and rear views, mirrored for opposite side.
 const babyRects=[[65,30,158,307],[580,30,145,307],[1080,32,130,305],[65+0,375,150,300],[575,375,154,300]];
 const riderRects=[[87,7,138,330],[620,7,140,330],[1134,7,82,330],[75,347,145,332],[620,347,139,332]];
 const build=(im,rects)=>[...rects.map(r=>cut(T,im,r)),...rects.slice(1,4).reverse().map(r=>cut(T,im,r,true))];
 const babyViews=build(baby,babyRects),riderViews=build(rider,riderRects);
 const walkViews=[false,true].map(flip=>Array.from({length:8},(_,i)=>cut(T,walk,[(i%4)*256,Math.floor(i/4)*256+6,256,245],flip)));
 const agents=newCharacterRoster(sidewalks),eye=new T.Vector3();
 for(const a of agents){
  const {geo,mat}=(a.kind==='Black Rider'?riderViews:babyViews)[0];
  a.mesh=new T.Mesh(geo,mat);a.mesh.name=a.id;scene.add(a.mesh);
  a.mesh.userData.playerFrame=(relative,phase,moving)=>{const v=(Math.round((relative-Math.PI)*4/Math.PI)+16)%8,side=v===1||v===2||v===6||v===7;return {...(side&&moving?walkViews[v===1||v===2?1:0][Math.floor(phase)%8]:babyViews[v]),height:BABY_HEIGHT};};
 }
 let time=0;
 function update(dt,camera,controller){
  time+=dt;camera.getWorldPosition(eye);
  for(const a of agents){
   const p=controller?(a.long?(()=>{const q=advanceProtectedLongWalker(a.walker,dt,controller);if(a.walker.crossingState!=="waiting")a.motionTime=(a.motionTime??0)+dt;return {...q,yaw:q.yaw+Math.PI,frame:Math.floor(((a.motionTime??0)*8+a.phase*8)%8)};})():controller.clock(a,dt,t=>advanceNewCharacter(a,t,0))):advanceNewCharacter(a,time,dt),angle=Math.atan2(eye.x-p.x,eye.z-p.z);
   const rel=Math.atan2(Math.sin(angle-p.yaw),Math.cos(angle-p.yaw));
   const v=(Math.round(rel*4/Math.PI)+8)%8,isRider=a.kind==='Black Rider';
   // Baby walking frames show a three-quarter view; front/back use matching stills with a subtle gait bob.
   const motion=!isRider&&(v===1||v===2||v===6||v===7);
   const data=motion?walkViews[v===1||v===2?1:0][p.frame]:isRider?riderViews[(8-v)%8]:babyViews[v];
   a.mesh.geometry=data.geo;a.mesh.material=data.mat;
   const h=isRider?RIDER_BODY_HEIGHT+RIDER_PLATFORM_HEIGHT:BABY_HEIGHT;
   a.mesh.scale.setScalar(h);a.mesh.position.set(p.x,p.y+(!isRider&&!motion?.012*Math.sin((controller?a.motionTime??0:time)*16+a.phase*6.28):0),p.z);a.mesh.rotation.y=angle;
  }
 }
 return {agents,update};
}


