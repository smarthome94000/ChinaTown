// Merchant Street block, first-pass exterior massing only.
import {HILTON_WINDOW_GLASS} from './district-window-lighting.js';
import {PYRAMID} from './transamerica-pyramid.js';
import {STEP_X,STEP_Z,northSouth,eastWest} from './layout.js';
const col=northSouth.indexOf('Kearny St'),row=eastWest.indexOf('Clay St');
export const isMerchantBlock=(r,c)=>r===row&&c===col;
export const HILTON_HEIGHT=PYRAMID.height/2;
export function merchantBlockPlan(){
 const x0=col*STEP_X+15,x1=(col+1)*STEP_X-15,z=-(row+.5)*STEP_Z,w=(x1-x0)/3;
 const lots=[{id:1,x:x0+w,z:z-17,w:2*w,d:24,h:HILTON_HEIGHT},
 {id:2,x:x0+2.5*w,z:z-17,w,d:24,h:18},
 ...[3,4,5].map((id,i)=>({id,x:x0+(i+.5)*w,z:z+17,w,d:24,h:id===3?11:10}))];
 return {lots,x:(x0+x1)/2,z,roadW:6,ground:PYRAMID.plinth};
}
export function buildMerchantBlock(T,{box,mesh,rect,label,streetNamePole}){
 const {lots,x,z,roadW,ground}=merchantBlockPlan();
 // The central street stays at road level and open from Kearny to Montgomery.
 const span=STEP_X-16;
 box(x,-.025,z,span,.05,roadW,'#53595a');
 for(const side of [-1,1]){
  const depth=(STEP_Z-16-roadW)/2;
  box(x,.07,z+side*(roadW/2+depth/2),span,.20,depth,'#a7a39b');
  box(x,ground-.04,z+side*17,60,.08,24,'#a49887');
 }
 const sx=col*STEP_X+11;
 streetNamePole(sx,z+4.5);label('Merchant St','',sx,3.45,z+4.5,3,.6,Math.PI/2);
 for(const p of lots){
  if(p.id!==1){
   box(p.x,ground+p.h/2,p.z,p.w-.5,p.h,p.d-1,'#b5afa4');
   rect(p.x,p.z,p.w-.5,p.d-1);continue;
  }
  const h=p.h,w=p.w-6,baseD=20,towerD=13,baseH=h*.17,top=h-3;
  // Flared concrete base transitions into the narrow slab tower above.
  const geo=new T.BoxGeometry(w,baseH,baseD);
  const a=geo.attributes.position;
  for(let i=0;i<a.count;i++)if(a.getY(i)>0)a.setZ(i,a.getZ(i)*towerD/baseD);
  a.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  mesh(geo,'#b9b5aa',p.x,ground+baseH/2,p.z).name='Hilton flared base';
  const mid=ground+(baseH+top)/2,towerH=top-baseH;
  box(p.x,mid,p.z,w-8,towerH,towerD-1.3,'#44515b');
  // Tall concrete end cores and repeating structural frame; no finished window detail.
  for(const side of [-1,1]){
   box(p.x+side*(w/2-2),mid,p.z,4,towerH,towerD,'#bab6ad');
   for(let i=0;i<=6;i++)box(p.x+(i-3)*(w-8)/6,mid,p.z+side*(towerD/2-.25),.62,towerH,.75,'#c5c1b7');
   for(let i=0;i<=30;i++)box(p.x,ground+baseH+i*towerH/30,p.z+side*(towerD/2-.25),w-7,.45,.75,'#c5c1b7');
   // Recessed panes between the existing concrete ribs, using the city's window light batches.
   for(let floor=0;floor<30;floor++)for(let bay=0;bay<6;bay++)box(p.x+(bay-2.5)*(w-8)/6,ground+baseH+(floor+.5)*towerH/30,p.z+side*(towerD/2-.42),(w-8)/6-.78,towerH/30-.62,.16,HILTON_WINDOW_GLASS);
  }
  box(p.x,ground+(top+h)/2,p.z,w,3,towerD,'#b9b5aa');
  // Simple lit entrance glazing, no changes to the canopy or driveway footprint.
  for(let bay=0;bay<5;bay++)box(p.x-w/2-.08,ground+3,p.z+(bay-2)*1.65,.16,3.8,1.45,HILTON_WINDOW_GLASS);
  // Simple Kearny-facing entrance canopy and terrace slab, not a bridge or interior.
  box(p.x-w/2-1.4,ground+5.9,p.z,2.8,.45,10,'#777b7c');
  for(const side of [-1,1]){
   box(p.x-w/2-2.5,ground+2.85,p.z+side*4.65,.38,5.7,.38,'#8e8e89');
   rect(p.x-w/2-2.5,p.z+side*4.65,.38,.38);
  }
  rect(p.x,p.z,w,baseD);
 }
 return {lots};
}
