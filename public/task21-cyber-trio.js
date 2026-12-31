import {northSouth,STEP_X,STEP_Z,CITY_DEPTH} from './layout.js';
import {nsRules,ewRules} from './road-rules.js';
import {sidewalkRoutes,kingPose} from './king-routes.js';

export const TRIO=[
 {id:1,name:'Character 1 — Cyber Rider',height:69*.0254,speed:1.55,atlas:'cyber.webp',reverseViews:true},
 {id:2,name:'Character 2 — Blue Walker',height:69*.0254,speed:1.25,atlas:'blue.webp',reverseViews:true,walk:true},
 {id:3,name:'Character 3 — Robot Cowboy',height:65*.0254,speed:1.55,atlas:'robot.webp',reverseViews:false}
];
export const LOOP_STREETS=['Bush St','Stockton St','Pine St','Grant Ave'];
const mod=(x,n)=>((x%n)+n)%n;
// Inner sidewalks of the Bush/Stockton/Pine/Grant rectangle.
export function trioLoop(){
 const west=2*STEP_X+nsRules[2].half+3.5,east=3*STEP_X-nsRules[3].half-2;
 const south=-STEP_Z-ewRules[1].half-3.5,north=-2*STEP_Z+ewRules[2].half+3.5;
 const corners=[{x:east,z:south},{x:west,z:south},{x:west,z:north},{x:east,z:north}];
 let length=0;
 const segments=corners.map((a,i)=>{
  const b=corners[(i+1)%corners.length],dx=b.x-a.x,dz=b.z-a.z,l=Math.hypot(dx,dz);
  const s={a,dx,dz,l,start:length,street:LOOP_STREETS[i]};length+=l;return s;
 });
 return {corners,segments,length};
}
export function trioRoster(sidewalks=[],random=Math.random){
 const bases=sidewalkRoutes(northSouth,sidewalks,true),loop=trioLoop();
 const agents=bases.flatMap((base,col)=>TRIO.map((spec,i)=>{
  const side=(col===0?1:col===northSouth.length-1?-1:(spec.walk?(random()<.5?-1:1):((i+col)%2?1:-1)));
  const center=col*STEP_X,half=nsRules[col].half,offset=half+(half===4?2:3.5);
  const fixed=center+side*offset+(i===2?side*.65:i===0?-side*.65:0);
  const slabs=[];
  for(const [x,y,z,w,h,d] of sidewalks){
   if(Math.abs(y+h/2-.17)<.001&&Math.abs(x-fixed)<w/2)slabs.push([-z-d/2,-z+d/2]);
  }
  const start=col===3?[92,118,146][i]:base.lo+(base.hi-base.lo)*(.12+.76*((col*.17+i/3)%1));
  return {id:'trio-'+spec.id+'-'+col,spec,route:{...base,fixed,slabs,start,speed:spec.speed,reverse:(i+col)%2===1},phase:(col*.29+i*.37)%1};
 }));
 for(const [i,spec] of TRIO.entries()){
  agents.push({id:'trio-'+spec.id+'-loop',spec,loop,start:loop.length*i/3,phase:i/3});
 }
 return agents;
}
export function trioPose(agent,time){
 if(!agent.loop){
  const p=kingPose(agent.route,time);
  return {...p,frame:mod(Math.floor((time*agent.spec.speed/1.25+agent.phase)*8),8)};
 }
 const s=mod(agent.start+time*1.35,agent.loop.length),seg=agent.loop.segments.find(q=>s<q.start+q.l)||agent.loop.segments.at(-1);
 const t=(s-seg.start)/seg.l;
 return {x:seg.a.x+seg.dx*t,y:.17,z:seg.a.z+seg.dz*t,yaw:Math.atan2(seg.dx,seg.dz),street:seg.street,frame:mod(Math.floor((time*1.35/1.25+agent.phase)*8),8)};
}
export function trioView(relative,reverse=false){return mod(Math.round(relative*4/Math.PI)*(reverse?-1:1),8);}

function loadImg(path){return new Promise((resolve,reject)=>{const im=new Image();im.onload=()=>resolve(im);im.onerror=reject;im.src=new URL('./task21-late/'+path,import.meta.url).href;});}
// Split the 4x2 reference into trimmed, transparent sprites. Match real height
// using measured silhouette bounds rather than the source cell's white margins.
function sprite(T,im,index,mirror=false){
 const col=index%4,row=Math.floor(index/4),x=Math.round(col*im.width/4),y=Math.round(row*im.height/2);
 const w=Math.round((col+1)*im.width/4)-x,h=Math.round((row+1)*im.height/2)-y;
 const c=document.createElement('canvas');c.width=w;c.height=h;
 const ctx=c.getContext('2d',{willReadFrequently:true});
 if(mirror){ctx.translate(w,0);ctx.scale(-1,1);}
 ctx.drawImage(im,x,y,w,h,0,0,w,h);
 const image=ctx.getImageData(0,0,w,h),d=image.data;
 let minX=w,minY=h,maxX=0,maxY=0;
 for(let py=0;py<h;py++)for(let px=0;px<w;px++){
  const j=4*(py*w+px),lo=Math.min(d[j],d[j+1],d[j+2]),hi=Math.max(d[j],d[j+1],d[j+2]);
  // Studio background and light shadows are neutral; retain silver clothing.
  if(lo>220&&hi-lo<15)d[j+3]=Math.round(255*Math.max(0,(243-lo)/23));
  if(d[j+3]>180&&lo<205){minX=Math.min(minX,px);maxX=Math.max(maxX,px);minY=Math.min(minY,py);maxY=Math.max(maxY,py);}
 }
 if(minX>=maxX||minY>=maxY)throw new Error('Invalid sprite cell '+index);
 ctx.putImageData(image,0,0);ctx.setTransform(1,0,0,1,0,0);
 const tw=maxX-minX+1,th=maxY-minY+1,trim=document.createElement('canvas');trim.width=tw;trim.height=th;
 trim.getContext('2d').drawImage(c,minX,minY,tw,th,0,0,tw,th);
 const map=new T.CanvasTexture(trim);map.colorSpace=T.SRGBColorSpace;
 return {geo:new T.PlaneGeometry(tw/th,1).translate(0,.5,0),mat:new T.MeshBasicMaterial({map,transparent:true,alphaTest:.45,side:T.DoubleSide})};
}
export async function createCyberTrio(T,scene,sidewalks){
 const imgs=await Promise.all([...TRIO.map(a=>a.atlas),'walk.webp'].map(loadImg));
 const views=imgs.slice(0,3).map(im=>Array.from({length:8},(_,i)=>sprite(T,im,i)));
 const walk=[false,true].map(flip=>Array.from({length:8},(_,i)=>sprite(T,imgs[3],i,flip)));
 const agents=trioRoster(sidewalks),eye=new T.Vector3();let time=0;
 for(const a of agents){
  const first=views[a.spec.id-1][0],mesh=new T.Mesh(first.geo,first.mat);
  mesh.name=a.spec.name+' / '+(a.loop?'Bush-Stockton-Pine-Grant Loop':a.route.name);
  mesh.scale.setScalar(a.spec.height);const p=trioPose(a,0);mesh.position.set(p.x,p.y,p.z);
  mesh.userData.playerFrame=(relative,phase,moving)=>{const rel=relative-Math.PI,side=Math.abs(Math.sin(rel))>.55&&Math.cos(rel)>-.55;return {...(a.spec.walk&&side&&moving?walk[rel>0?1:0][Math.floor(phase)%8]:views[a.spec.id-1][trioView(rel,a.spec.reverseViews)]),height:a.spec.height};};
  a.mesh=mesh;scene.add(mesh);
 }
 function update(dt,camera,controller){
  time+=Number.isFinite(dt)?Math.max(0,dt):0;camera.getWorldPosition(eye);
  for(const a of agents){
   const p=controller?controller.clock(a,dt,t=>trioPose(a,t)):trioPose(a,time),angle=Math.atan2(eye.x-p.x,eye.z-p.z),relative=Math.atan2(Math.sin(angle-p.yaw),Math.cos(angle-p.yaw));
   const side=Math.abs(Math.sin(relative))>.55&&Math.cos(relative)>-.55;
   const frame=a.spec.walk&&side?walk[relative>0?1:0][p.frame]:views[a.spec.id-1][trioView(relative,a.spec.reverseViews)];
   a.mesh.geometry=frame.geo;a.mesh.material=frame.mat;
   a.mesh.position.set(p.x,p.y+(a.spec.walk&&!side?.012*Math.sin((controller?a.motionTime??0:time)*16+a.phase*2*Math.PI):0),p.z);
   a.mesh.rotation.y=angle;
  }
 }
 return {agents,update};
}

