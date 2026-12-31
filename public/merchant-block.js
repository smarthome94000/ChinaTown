// Merchant Street block, first-pass exterior massing only.
import {HILTON_WINDOW_GLASS,HILTON_STAIR_GLASS} from './district-window-lighting.js?v=2';
import {PYRAMID} from './transamerica-pyramid.js';
import {STEP_X,STEP_Z,northSouth,eastWest} from './layout.js';
import {BUILDING3_FRONT} from './merchant-building3-front.js';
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
// Building 3: approximate photo-based heights and split, within the original collider.
export function buildingThreePlan(p){
 const w=p.w-.5,d=p.d-1,creamD=d*.33,blueD=d-creamD;
 return {w,d,creamD,blueD,creamH:p.h,blueH:p.h*.74,
  north:p.z-d/2,south:p.z+d/2,west:p.x-w/2,east:p.x+w/2,
  creamZ:p.z-d/2+creamD/2,blueZ:p.z+d/2-blueD/2};
}

function buildThree(T,p,ground,{box,rect,mesh,label}){
 const s=buildingThreePlan(p),{w,d,creamD,blueD,creamH,blueH,north,south,west,east,creamZ,blueZ}=s;
 const cream='#e0d3ba',creamTrim='#c5b591',blue='#77838b',white='#e6e3d8',glass='#526b80';
 const B=(x,y,z,W,H,D,c)=>box(x,ground+y,z,W,H,D,c);
 const strip=(zz,dd,y,hh,cc,over=.12)=>B(p.x,y,zz,w+over*2,hh,dd+over*2,cc);
 B(p.x,creamH/2,creamZ,w,creamH,creamD,cream);
 B(p.x,blueH/2,blueZ,w,blueH,blueD,blue);
 // Projecting cornice profiles and the belt between the stores and upper windows.
 for(const [zz,dd,h,c] of [[creamZ,creamD,creamH,creamTrim],[blueZ,blueD,blueH,white]]){
  strip(zz,dd,h-.50,.26,c,.20);strip(zz,dd,h-.30,.18,c,.29);
  strip(zz,dd,h-.12,.18,c,.38);
  strip(zz,dd,3.68,.24,c,.15);strip(zz,dd,3.88,.18,c,.25);
  for(let z=zz-dd/2+.4;z<zz+dd/2-.3;z+=.57)B(west-.12,3.54,z,.24,.15,.23,c);
 }
 // Plane orientation: west windows run north/south; north/south windows run east/west.
 function windowAt(face,a,y,width,height,trim,brackets=false){
  const westFace=face==='west',outer=face==='north'?north:south,delta=face==='north'?-1:1;
  const part=(u,v,ww,hh,dep,color)=>westFace?B(west-dep/2,v,u,dep,hh,ww,color):B(u,v,outer+delta*dep/2,ww,hh,dep,color);
  part(a,y,width+.18,height+.22,.09,trim);
  part(a,y,width,height,.12,glass);
  part(a,y,.055,height,.15,trim);part(a,y+.08,width,.06,.15,trim);
  part(a,y-height/2-.13,width+.30,.11,.22,trim);
  if(brackets){part(a-width/2-.11,y+height/2-.05,.13,.42,.21,trim);part(a+width/2+.11,y+height/2-.05,.13,.42,.21,trim);}
 }
 for(const y of [5.50,8.55]){
  for(let i=0;i<3;i++)windowAt('west',north+(i+.5)*creamD/3,y,1.03,1.50,creamTrim);
  for(let i=0;i<6;i++)windowAt('north',west+(i+.5)*w/6,y,1.12,1.5,creamTrim);
 }
 for(let i=0;i<6;i++)windowAt('west',north+creamD+(i+.5)*blueD/6,5.83,.93,1.68,white,true);
 for(let i=0;i<8;i++)windowAt('south',west+(i+.5)*w/8,5.83,.94,1.68,white,true);
 // Street-level west storefronts with separate sign and entrance bays.
 function shop(z,width,background,name,sub,h=3.40){
  const k=h/3.40;
  B(west-.08,1.35*k,z,.16,2.65*k,width-.1,background);
  B(west-.19,1.62*k,z-width*.13,.10,1.83*k,width*.55,'#25383e');
  B(west-.20,1.27*k,z+width*.30,.12,2.42*k,width*.26,'#36494c');
  B(west-.22,3.04*k,z,.26,.72*k,width-.06,background);
  label(name,sub,west-.37,ground+3.04*k,z,width-.12,.60*k,-Math.PI/2,background);
 }
 const creamPhotoW=creamD-.08,creamPhotoH=creamPhotoW*493/1330,officeW=3.95,officeH=officeW*445/553;
 shop(north+creamD*.30,creamD*.60,'#79513d','Garden Restaurant','花園食坊',creamPhotoH);
 shop(north+creamD*.80,creamD*.40,'#79513d','BOBA BUTT','TEA HOUSE',creamPhotoH);
 const names=[['Noodle House','麵館','#446b4a'],['Tea & Snacks','','#a09546'],['Asian Palace','SPA','#792b36'],['Cookie Chuan','','#c17c5c'],['ICAN LAW OFFICE','安凱律師樓','#253657']];
 let shopEdge=north+creamD;
 names.forEach(([name,sub,c],i)=>{
  const width=i<3?(blueD-officeW)/3:officeW/2;
  shop(shopEdge+width/2,width,c,name,sub,i<3?3.40:officeH);
  shopEdge+=width;
 });
 // Photo panels are independent crops of the supplied composite, not one stretched strip.
 // The geometric façade is also the fallback when a texture cannot be loaded.
 if(T.TextureLoader&&T.PlaneGeometry&&T.MeshStandardMaterial){
  new T.TextureLoader().load(BUILDING3_FRONT,texture=>{
   texture.colorSpace=T.SRGBColorSpace;
   const panel=(crop,width,z)=>{
    const [l,t,r,b]=crop,h=width*(b-t)/(r-l),g=new T.PlaneGeometry(width,h),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(l+uv.getX(i)*(r-l))/2048,1-(b-uv.getY(i)*(b-t))/641);
    uv.needsUpdate=true;
    const m=mesh(g,'#ffffff',west-.39,ground+h/2+.10,z);
    m.rotation.y=-Math.PI/2;
    m.material=new T.MeshStandardMaterial({map:texture,roughness:1});
    m.name='Building 3 proportional storefront photo';
   };
   panel([120,72,1450,565],creamPhotoW,creamZ);
   panel([1480,121,2033,566],officeW,south-officeW/2);
  },undefined,()=>{});
 }
 // Merchant side: wraparound restaurant sign, side door, high service windows and fire escape.
 B(west+2.1,1.47,north-.08,3.65,2.86,.16,'#79513d');
 B(west+2.1,1.64,north-.20,2.98,1.82,.10,'#25383e');
 B(west+2.1,3.04,north-.17,4.05,.72,.34,'#a43d36');
 label('Garden Restaurant','花園食坊',west+2.1,ground+3.04,north-.36,3.90,.64,Math.PI,'#a43d36');
 B(west+5.2,1.27,north-.10,.92,2.54,.2,'#36494c');
 for(const x of [west+9,west+12,west+15])B(x,2.65,north-.08,1.25,.52,.16,'#47575a');
 label('The Garden Restaurant','花園海鮮酒家',west+8.35,ground+3.08,north-.13,4.6,.62,Math.PI,'#a43d36');
 for(const y of [4.85,7.85]){
  B(east-2.2,y,north-.36,2.60,.13,.72,'#777879');
  for(let i=0;i<9;i++)B(east-3.4+i*.30,y+.41,north-.69,.035,.80,.035,'#777879');
  B(east-2.2,y+.82,north-.69,2.6,.06,.06,'#777879');
 }
 for(let i=0;i<12;i++)B(east-1.1,5.1+i*.24,north-.45,.47,.035,.04,'#777879');
 for(const x of [east-1.34,east-.86])B(x,6.45,north-.45,.045,3.1,.045,'#777879');
 B(east-4,3.45,north-.14,.43,2.4,.28,'#7d7e7c');
 // Clay side: office corner, mostly solid gray wall with low service openings.
 B(west+1.25,1.35,south+.10,1.90,2.65,.20,'#25383e');
 label('ICAN LAW OFFICE','安凱律師樓',west+1.3,ground+3.04,south+.20,2.4,.63,0,'#253657');
 for(const x of [west+4.3,west+7.1])B(x,1.20,south+.08,2.35,2.40,.16,'#939a98');
 for(const x of [west+4.3,west+7.1,west+10.5,west+12.3])B(x,2.94,south+.10,1.02,.66,.20,'#47575a');
 B(west+14.4,1.30,south+.10,.90,2.60,.20,'#56616a');
 rect(p.x,p.z,w,d);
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
  if(p.id===3){buildThree(T,p,ground,{box,mesh,rect,label});continue;}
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
