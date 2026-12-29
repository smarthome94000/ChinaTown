// The Kearny side of Walter U Lum Place, between Clay and Washington.
import {ewRules,facadeSetback} from './road-rules.js';
import {STEP_Z} from './layout.js';
const row=5;
export const parkNorth=-row*STEP_Z-facadeSetback(ewRules[row]);
export const parkSouth=-(row+1)*STEP_Z+facadeSetback(ewRules[row+1]);
export const park={x:328.5,z:(parkNorth+parkSouth)/2,width:33,depth:parkNorth-parkSouth,ground:.18};
export const parkLot=(row,col,k)=>row===5&&col===3&&k>0;
export function addPark(T,scene){
 const {x,z,width,depth,ground}=park;
 let seed=42;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // One continuous texture avoids repeating patches, with fine directional leaf strokes.
 const cv=document.createElement('canvas');cv.width=1344;cv.height=2048;
 const ctx=cv.getContext('2d');
 const tone=(u,v)=>Math.sin(u*1.25+v*.62)*3+Math.sin(u*.44-v*.35)*5+Math.cos(u*2.7-v*1.63)*2;
 for(let j=0;j<cv.height;j+=4)for(let i=0;i<cv.width;i+=4){
  const t=Math.round(tone(width*i/cv.width,depth*j/cv.height)+random()*9);
  ctx.fillStyle='rgb('+(70+t)+','+(119+t)+','+(44+t)+')';ctx.fillRect(i,j,4,4);
 }
 const shades=['#aaca6277','#314e2677','#b0bc5577','#5d913b99','#385d2899','#8cac5088'];
 for(const shade of shades){
  ctx.strokeStyle=shade;ctx.lineWidth=.85;
  for(let batch=0;batch<60;batch++){
   ctx.beginPath();
   for(let i=0;i<1000;i++){
    const u=random()*cv.width,v=random()*cv.height;
    ctx.moveTo(u,v);ctx.lineTo(u+random()*4-2,v-1-random()*3);
   }
   ctx.stroke();
  }
 }
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const lawn=new T.Mesh(new T.PlaneGeometry(width,depth),new T.MeshStandardMaterial({map,roughness:1}));
 lawn.rotation.x=-Math.PI/2;lawn.position.set(x,ground,z);lawn.name='Clay Street lawn';scene.add(lawn);
 // One batched mesh of short tapered tufts, inset so no blades spill onto the sidewalks.
 const count=40000,pos=new Float32Array(count*27),rgb=new Float32Array(pos.length);
 let n=0;
 for(let i=0;i<count;i++){
  const u=.05+random()*(width-.1),v=.05+random()*(depth-.1);
  const green=(.16+random()*.12+tone(u,v)*.002);
  for(let b=0;b<3;b++){
   const a=random()*Math.PI*2,dx=Math.cos(a)*.006,dz=Math.sin(a)*.006;
   const h=.025+random()*.035;
   for(const [px,py,pz,k] of [[u-dx,0,v-dz,.55],[u+dx,0,v+dz,.55],[u+dz*4,h,v-dx*4,1.45]]){
    pos[n]=px-width/2;rgb[n++]=green*.48*k;
    pos[n]=py;rgb[n++]=green*k;
    pos[n]=pz-depth/2;rgb[n++]=green*.18*k;
   }
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(rgb,3));
 geo.computeVertexNormals();
 const grass=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
 grass.name='Short meadow grass';grass.position.copy(lawn.position);scene.add(grass);
}
