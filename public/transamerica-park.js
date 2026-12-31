// Separate Sansome-side park, behind the Transamerica Pyramid.
import {createParkPigeons} from './park-pigeons.js?v=3';
export const pyramidPark=Object.freeze({x:517.5,z:-440,width:15,depth:58,ground:.29});
export const inPyramidPark=(x,z)=>Math.abs(x-pyramidPark.x)<=pyramidPark.width/2&&Math.abs(z-pyramidPark.z)<=pyramidPark.depth/2;
export const benchPositions=Object.freeze([[512.8,-430],[522.2,-430],[512.8,-460],[522.2,-460]]);
export function pyramidPigeonPlan(){
 const birds=[];
 // Four rows of five evenly scattered birds, with deterministic small offsets.
 for(let j=0;j<4;j++)for(let i=0;i<5;i++){
  const phase=(birds.length+1)*2.399963;
  birds.push({x:512.9+i*2.3+.24*Math.sin(phase),z:[-465,-441,-423,-415][j]+.5*Math.cos(phase),phase,
   speed:.78+.42*(.5+.5*Math.sin(phase*3)),scale:.91+.16*(.5+.5*Math.cos(phase)),flight:0,cooldown:0});
 }
 return birds;
}
export function buildPyramidPark(T,scene,rect=()=>{}){
 const p=pyramidPark,root=new T.Group();root.name='Transamerica Sansome-side playground park';scene.add(root);
 const mat=color=>new T.MeshStandardMaterial({color,roughness:.85});
 const green=mat(0x609b43),wood=mat(0x996137),metal=mat(0x39494b),blue=mat(0x2989bd),yellow=mat(0xf4c647),red=mat(0xd65543);
 const lawn=new T.Mesh(new T.PlaneGeometry(p.width,p.depth),green);lawn.rotation.x=-Math.PI/2;lawn.position.set(p.x,p.ground,p.z);lawn.name='Transamerica green lawn';root.add(lawn);
 const box=(parent,w,h,d,x,y,z,m)=>{const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),m);mesh.position.set(x,y,z);parent.add(mesh);return mesh;};
 for(const [x,z] of benchPositions){
  const b=new T.Group();b.name='Park bench';b.position.set(x,p.ground,z);b.rotation.y=x<p.x?Math.PI/2:-Math.PI/2;root.add(b);
  for(const dx of [-.7,.7]){box(b,.1,.43,.47,dx,.215,0,metal);box(b,.08,.62,.08,dx,.62,-.2,metal);}
  for(let j=0;j<3;j++)box(b,1.8,.07,.14,0,.45,-.15+j*.15,wood);
  for(let j=0;j<3;j++)box(b,1.8,.11,.06,0,.63+j*.13,-.23,wood);
  rect(x,z,.65,1.8);
 }
 const gym=new T.Group();gym.name='Children climbing gym and slide';gym.position.set(p.x,p.ground,-451);root.add(gym);
 // Low rubber play surface, platform with stairs and rails, and a gentle slide.
 box(gym,9,.025,10,0,.01,0,mat(0xc6ad7a));
 for(const x of [-1.3,1.3])for(const z of [-1.3,1.3])box(gym,.13,2.45,.13,x,1.225,z,blue);
 box(gym,2.75,.14,2.75,0,1.4,0,yellow);
 for(const x of [-1.3,1.3]){box(gym,.1,.08,2.65,x,2.05,0,red);for(const z of [-.65,0,.65])box(gym,.055,.6,.055,x,1.75,z,red);}
 box(gym,2.9,.12,.12,0,2.05,-1.3,red);
 for(let i=0;i<6;i++)box(gym,1.05,.12,.36,-.7,.16+i*.23,-3.1+i*.31,blue);
 const slide=box(gym,1,.10,3.5,.7,.78,2.94,yellow);slide.rotation.x=.40;
 for(const dx of [-.48,.48]){const rail=box(gym,.09,.23,3.5,.7+dx,.88,2.94,red);rail.rotation.x=.40;}
 // Decorative equipment occupies only the small gym footprint; open grass is walkable.
 rect(p.x,-451,2.75,2.75);rect(p.x+.7,-448.1,1.1,3.5);rect(p.x-.7,-453.3,1.1,1.8);
 const pigeons=createParkPigeons(T,scene,p,pyramidPigeonPlan(),'Transamerica park pigeons');
 return {root,lawn,gym,pigeons};
}
