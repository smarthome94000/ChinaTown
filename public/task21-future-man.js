import {northSouth,eastWest,STEP_X,STEP_Z} from './layout.js';
import {nsRules,ewRules} from './road-rules.js';
import {sidewalkRoutes,kingPose} from './king-routes.js';
import {inRoad} from './task26-crossings.js';
export const FUTURE_MAN_HEIGHT=69*.0254, FUTURE_MAN_SPEED=1.25;
export const FUTURE_MAN_LOOPS=[
 ['Bush St','Grant Ave','Pine St','Stockton St'],
 ['Grant Ave','Washington St','Kearny St','Clay St']
];
const mod=(n,m)=>((n%m)+m)%m;
function loopFor(col,row,order){
 const left=col*STEP_X+nsRules[col].half+(nsRules[col].half===4?2:3.5);
 const right=(col+1)*STEP_X-nsRules[col+1].half-(nsRules[col+1].half===4?2:3.5);
 const south=-row*STEP_Z-ewRules[row].half-(ewRules[row].half===4?2:3.5);
 const north=-(row+1)*STEP_Z+ewRules[row+1].half+(ewRules[row+1].half===4?2:3.5);
 // The second loop starts at the southwest corner and proceeds north.
 const sw={x:left,z:south},se={x:right,z:south},ne={x:right,z:north},nw={x:left,z:north};
 const corners=order===0?[sw,se,ne,nw]:[sw,nw,ne,se];
 let length=0;
 const segments=corners.map((a,i)=>{
  const b=corners[(i+1)%4],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
  const s={a,dx,dz,l,start:length,street:FUTURE_MAN_LOOPS[order][i]};length+=l;return s;
 });
 return {length,segments};
}
export function futureManRoster(sidewalks=[],random=Math.random){
 const agents=sidewalkRoutes(northSouth,sidewalks,true).map((route,i)=>{
  const side=i===0?1:i===northSouth.length-1?-1:random()<.5?-1:1;
  const fixed=i*STEP_X+side*(nsRules[i].half+(nsRules[i].half===4?2:3.5));
  const slabs=sidewalks.filter(([x,y,z,w,h,d])=>Math.abs(y+h/2-.17)<.001&&Math.abs(x-fixed)<w/2)
    .map(([x,y,z,w,h,d])=>[-z-d/2,-z+d/2]);
  const start=route.lo+(route.hi-route.lo)*(.12+.76*random());
  return {id:i+1,name:'Character 39 — Future Man',route:{...route,fixed,slabs,speed:FUTURE_MAN_SPEED,start,reverse:random()<.5},phase:random()};
 });
 for(const [i,loop] of [loopFor(2,1,0),loopFor(3,5,1)].entries())
  agents.push({id:8+i,name:'Character 39 — Future Man',loop,phase:random()});
 return agents;
}
export function futureManPose(agent,t){
 const time=Math.max(0,t),frame=Math.floor((time*7+agent.phase*5)%5);
 if(agent.route){const p=kingPose(agent.route,time);return {...p,frame,street:agent.route.name};}
 const s=mod(time*FUTURE_MAN_SPEED,agent.loop.length);
 const seg=agent.loop.segments.find(q=>s<q.start+q.l)||agent.loop.segments.at(-1), f=(s-seg.start)/seg.l;
 const p={x:seg.a.x+seg.dx*f,z:seg.a.z+seg.dz*f};
 return {...p,y:inRoad(p,0)?0:.17,yaw:Math.atan2(seg.dx,seg.dz),street:seg.street,frame};
}
function sprite(T,im,i){
 // The provided transparent sheet contains five discrete walking poses.
 const x0=Math.floor(im.width*i/5),x1=Math.floor(im.width*(i+1)/5),w=x1-x0,h=im.height;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(im,x0,0,w,h,0,0,w,h);
 const pixels=ctx.getImageData(0,0,w,h).data;
 let l=w,r=-1,top=h,bottom=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)if(pixels[(y*w+x)*4+3]>64){l=Math.min(l,x);r=Math.max(r,x);top=Math.min(top,y);bottom=Math.max(bottom,y);}
 if(r<l||bottom<top)throw Error('Empty Future Man frame '+i);
 const crop=document.createElement('canvas');crop.width=r-l+1;crop.height=bottom-top+1;
 crop.getContext('2d').drawImage(c,l,top,crop.width,crop.height,0,0,crop.width,crop.height);
 const map=new T.CanvasTexture(crop);map.colorSpace=T.SRGBColorSpace;
 return {geo:new T.PlaneGeometry(crop.width/crop.height,1).translate(0,.5,0),mat:new T.MeshBasicMaterial({map,transparent:true,alphaTest:.25,side:T.DoubleSide})};
}
export async function createFutureMen(T,scene,sidewalks){
 const im=await new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=reject;i.src=new URL('./task21/future-man-walk.webp',import.meta.url).href;});
 const frames=Array.from({length:5},(_,i)=>sprite(T,im,i));
 const agents=futureManRoster(sidewalks),eye=new T.Vector3();let time=0;
 for(const a of agents){
  const mesh=new T.Mesh(frames[0].geo,frames[0].mat),p=futureManPose(a,0);
  mesh.name=a.name+' / '+a.id+' / '+(a.route?.name??FUTURE_MAN_LOOPS[a.id-8].join(' → '));
  mesh.scale.setScalar(FUTURE_MAN_HEIGHT);mesh.position.set(p.x,p.y,p.z);scene.add(mesh);a.mesh=mesh;
 }
 function update(dt,camera,controller){
  time+=dt;camera.getWorldPosition(eye);
  for(const a of agents){
   const p=controller?controller.clock(a,dt,t=>futureManPose(a,t)):futureManPose(a,time);
   const angle=Math.atan2(eye.x-p.x,eye.z-p.z),flip=Math.sin(p.yaw-angle)<0?-1:1;
   const frame=frames[a.crossingState==='waiting'?0:p.frame];
   a.mesh.geometry=frame.geo;a.mesh.material=frame.mat;a.mesh.position.set(p.x,p.y,p.z);
   a.mesh.rotation.y=angle;a.mesh.scale.set(flip*FUTURE_MAN_HEIGHT,FUTURE_MAN_HEIGHT,FUTURE_MAN_HEIGHT);
  }
 }
 return {agents,update};
}
