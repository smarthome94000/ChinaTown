// Merchant Street block, first-pass exterior massing only.
import {HILTON_WINDOW_GLASS,HILTON_STAIR_GLASS} from './district-window-lighting.js?v=2';
import {PYRAMID} from './transamerica-pyramid.js';
import {STEP_X,STEP_Z,northSouth,eastWest} from './layout.js';
const col=northSouth.indexOf('Kearny St'),row=eastWest.indexOf('Clay St');
export const isMerchantBlock=(r,c)=>r===row&&c===col;
// User-approved map proportion: 35% of the Transamerica Pyramid height (~298 ft).
export const HILTON_HEIGHT=PYRAMID.height*.35;
export function merchantBlockPlan(){
 const x0=col*STEP_X+15,x1=(col+1)*STEP_X-15,z=-(row+.5)*STEP_Z,w=(x1-x0)/3;
 const lots=[{id:1,x:x0+w,z:z-17,w:2*w,d:24,h:HILTON_HEIGHT},
 {id:2,x:x0+2.5*w,z:z-17,w,d:24,h:18},
 ...[3,4,5].map((id,i)=>({id,x:x0+(i+.5)*w,z:z+17,w,d:24,h:id===3?11:10}))];
 return {lots,x:(x0+x1)/2,z,roadW:6,ground:PYRAMID.plinth};
}
export function buildMerchantBlock(T,{box,mesh,rect,label,streetNamePole,arrow=()=>{}}){
 const {lots,x,z,roadW,ground}=merchantBlockPlan();
 // The central street stays at road level and open from Kearny to Montgomery.
 const span=STEP_X-16;
 box(x,-.025,z,span,.05,roadW,'#53595a');
 // One-way eastbound pavement arrows and white crossings on both ends.
 for(const offset of [-22,0,22])arrow(x+offset,z,'east');
 for(const end of [-1,1])for(let stripe=0;stripe<8;stripe++)
  box(x+end*(span/2-4),.045,z-2.625+stripe*.75,2.8,.025,.42,'#f0f0eb');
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
  // Remove one bay at its original pitch, keeping the east edge fixed to free the Kearny forecourt.
  const bayPitch=(p.w-14)/6,bays=5,w=8+bays*bayPitch,cx=p.x+bayPitch/2;
  const parkingW=p.w/4,west=p.x-p.w/2;
  // Reserve one quarter of the lot for the paved front parking/drop-off area.
  box(west+parkingW/2,ground+.01,p.z,parkingW,.02,p.d,'#777a79');
  const stallX=west+parkingW-2.65;
  for(const side of [-1,1]){
   for(let i=0;i<3;i++)box(stallX,ground+.025,p.z+side*(6+i*2.5),5,.012,.10,'#f0f0eb');
   box(stallX+2.5,ground+.025,p.z+side*8.5,.10,.012,5,'#f0f0eb');
  }
  const h=p.h,baseD=20,towerD=13,baseH=h*.17,top=h-3;
  // Flared concrete base transitions into the narrow slab tower above.
  const geo=new T.BoxGeometry(w,baseH,baseD);
  const a=geo.attributes.position;
  for(let i=0;i<a.count;i++)if(a.getY(i)>0)a.setZ(i,a.getZ(i)*towerD/baseD);
  a.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere();
  mesh(geo,'#b9b5aa',cx,ground+baseH/2,p.z).name='Hilton flared base';
  const mid=ground+(baseH+top)/2,towerH=top-baseH;
  box(cx,mid,p.z,w-8,towerH,towerD-1.3,'#44515b');
  // Tall concrete end cores and repeating structural frame; no finished window detail.
  for(const side of [-1,1]){
   box(cx+side*(w/2-2),mid,p.z,4,towerH,towerD,'#bab6ad');
   for(let i=0;i<=bays;i++)box(cx+(i-bays/2)*bayPitch,mid,p.z+side*(towerD/2-.25),.62,towerH,.75,'#c5c1b7');
   for(let i=0;i<=30;i++)box(cx,ground+baseH+i*towerH/30,p.z+side*(towerD/2-.25),w-7,.45,.75,'#c5c1b7');
   // Recessed panes between the existing concrete ribs, using the city's window light batches.
   for(let floor=0;floor<30;floor++)for(let bay=0;bay<bays;bay++)box(cx+(bay+.5-bays/2)*bayPitch,ground+baseH+(floor+.5)*towerH/30,p.z+side*(towerD/2-.42),bayPitch-.78,towerH/30-.62,.16,HILTON_WINDOW_GLASS);
  }
  // Single aligned column of stairwell windows facing Kearny.
  for(let floor=0;floor<30;floor++)
   box(cx-w/2-.08,ground+baseH+(floor+.5)*towerH/30,p.z,.16,1.75,.85,HILTON_STAIR_GLASS);
  box(cx,ground+(top+h)/2,p.z,w,3,towerD,'#b9b5aa');
  // Simple lit entrance glazing, no changes to the canopy or driveway footprint.
  for(let bay=0;bay<5;bay++)box(cx-w/2-.08,ground+3,p.z+(bay-2)*1.65,.16,3.8,1.45,HILTON_WINDOW_GLASS);
  // Simple Kearny-facing entrance canopy and terrace slab, not a bridge or interior.
  box(cx-w/2-1.4,ground+5.9,p.z,2.8,.45,10,'#777b7c');
  for(const side of [-1,1]){
   box(cx-w/2-2.5,ground+2.85,p.z+side*4.65,.38,5.7,.38,'#8e8e89');
   rect(cx-w/2-2.5,p.z+side*4.65,.38,.38);
  }
  rect(cx,p.z,w,baseD);
 }
 return {lots};
}

