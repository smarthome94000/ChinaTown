import {park} from './clay-park.js';
import {POINTS} from './park-vr-chess-core.js';
import {mountParkVRChess} from './park-vr-chess-table.js';
const ft=.3048;
export const half=15*ft,eave=20*ft,pillarHeight=30*ft;
const rise=pillarHeight-(3.18-.32);
export const peak=20*ft+rise;
export function gardenLift(x,z){
 const u=x-park.x,v=Math.abs(z-park.z);
 if(v<=half&&Math.abs(u)<=half)return .32;
 if(v>1.22)return 0;
 if(u>=5.524&&u<=12.524)return .06+.78*Math.sin((u-5.524)*Math.PI/7);
 return Math.max(0,.32*(1-(Math.abs(u)-half)/.96));
}

// Four-player park table dimensions in metres; height is measured from pavilion deck.
export const parkChessTablePlan=()=>{
 const width=4*ft,height=3*ft,deck=.32,span=3.5*ft;
 const cell=span*(900-64)/900/26;
 const points=POINTS.map(p=>({...p,x:(p.c-13)*cell,z:(p.r-13)*cell}));
 return{width,height,deck,span,cell,points};
};

export function teaGarden(T,scene,rect){
 const group=new T.Group();group.name='Clay Garden · East West Pavilion';
 group.position.set(park.x,park.ground,park.z);scene.add(group);
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,12,8),tube=new T.CylinderGeometry(.5,.5,1,12);
 const batches=new Map(),up=new T.Vector3(0,1,0),v=(...a)=>new T.Vector3(...a);
 const lacquer=0xa12b21,shadow=0x601d16,brass=0xd9a34f,cedar=0x924932,trim=0x24514c;
 let seed=82;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function part(geo,c,x,y,z,w,h,d,q){
  const key=geo===ball&&c===0xffce70?'glow':geo;
  if(!batches.has(key))batches.set(key,[]);
  const o=new T.Object3D();o.position.set(x,y,z);o.scale.set(w,h,d);if(q)o.quaternion.copy(q);o.updateMatrix();
  batches.get(key).push([o.matrix,c]);
 }
 const box=(...a)=>part(cube,...a),oval=(...a)=>part(ball,...a);
 function rod(c,a,b,r){
  const p=v(...a),end=v(...b),delta=end.clone().sub(p),mid=p.lerp(end,.5);
  part(tube,c,mid.x,mid.y,mid.z,r,delta.length()+.008,r,new T.Quaternion().setFromUnitVectors(up,delta.normalize()));
 }
 const wall=(x,z,w,d)=>rect(park.x+x,park.z+z,w,d);
 box(0xafa79a,0,.12,0,2*half,.24,2*half);
 for(let i=0;i<32;i++)box([0x985035,0x9e5738,0x8d462b][i%3],0,.28,(i-15.5)*half/16,2*half,.08,half/16-.006);

// Centered four-by-four-foot chess table, exactly three feet above the deck.
 const table=parkChessTablePlan(),tw=table.width,top=table.deck+table.height;
 const tableGreen=0x17614d,edgeGreen=0x104838,leg=.105;
 box(tableGreen,0,top-.044,0,tw,.080,tw);
 for(const sx of [-1,1])for(const sz of [-1,1]){
  const x=sx*(tw/2-.105),z=sz*(tw/2-.105),h=table.height-.085;
  box(edgeGreen,x,table.deck+h/2,z,leg,h,leg);
 }
 for(const s of [-1,1]){
  box(edgeGreen,s*(tw/2-.055),top-.145,0,.055,.14,tw-.12);
  box(edgeGreen,0,top-.145,s*(tw/2-.055),tw-.12,.14,.055);
 }
 const chess=typeof document!=='undefined'?mountParkVRChess(T,group,{top,span:table.span}):null;
 wall(0,0,tw,tw);
 for(const s of [-1,1]){
  for(let j=0;j<3;j++)box(0xb9ac96,s*(half+.16+j*.32),.04*(3-j),0,.32,.08*(3-j),2.44);
  for(const t of [-1,1]){
   const x=s*4.22,z=t*4.22;
   wall(x,z,.49,.49);
   for(const [lo,hi,r,c] of [[.32,.57,.54,0xaaa395],[.57,.68,.46,brass],[.68,3.18+rise,.32,lacquer],[.77,.86,.35,brass],[2.65+rise,2.74+rise,.36,brass],[2.74+rise,3.05+rise,.46,shadow]])
    rod(c,[x,lo,z],[x,hi,z],r);
   for(let i=0;i<3;i++){
    box(i===1?brass:lacquer,x,2.89+rise+.17*i,z,.78+i*.45,.16,.45);
    box(i===1?brass:lacquer,x,2.91+rise+.17*i,z,.45,.16,.78+i*.45);
   }
   for(const [dx,dz] of [[-s,0],[0,-t]])rod(shadow,[x,2.01+rise,z],[x+dx*1.07,2.95+rise,z+dz*1.07],.14);
   const a=4.91*s,b=4.91*t;
   rod(brass,[a,2.65+rise,b],[a,4.1+rise,b],.032);
   oval(0xffce70,a,2.33+rise,b,.51,.7,.51);
   for(const y of [2.0,2.66])box(shadow,a,y+rise,b,.39,.09,.39);
   for(let k=0;k<6;k++){
    const angle=k*Math.PI/3,dx=Math.cos(angle),dz=Math.sin(angle);
    rod(0xb64a22,[a+.16*dx,2.01+rise,b+.16*dz],[a+.26*dx,2.33+rise,b+.26*dz],.018);
    rod(0xb64a22,[a+.26*dx,2.33+rise,b+.26*dz],[a+.16*dx,2.65+rise,b+.16*dz],.018);
   }
   rod(lacquer,[a,1.97+rise,b],[a,1.67+rise,b],.055);
  }
  for(const [h,c] of [[3.11,lacquer],[3.31,trim],[3.47,brass]]){
   box(c,0,h+rise,4.22*s,9.93,.19,.25);box(c,4.22*s,h+rise,0,.25,.19,9.93);
  }
  wall(0,s*4.28,8.54,.14);
  for(const y of [.48,1.17])box(lacquer,0,y,s*4.28,8.48,.12,.15);
  for(let j=-16;j<=16;j++)box(cedar,j*.25,.82,s*4.28,.07,.67,.07);
 }
 // A raised east-west ridge with four swept, tiled hip surfaces.
 const vertices=[],faces=[];
 for(let side=0;side<4;side++){
  const corner=[[-1,-1],[1,-1],[1,1],[-1,1]],a=corner[side],b=corner[(side+1)%4];
  const point=(u,t)=>{
   const r=1-t,xx=a[0]+(b[0]-a[0])*u,zz=a[1]+(b[1]-a[1])*u;
   return [xx*eave*r,3.65+rise+(peak-.72-3.65-rise)*t**1.72+0.78*Math.abs(2*u-1)**5*r*r,zz*eave*r];
  };
  for(let i=0;i<=36;i++)for(let j=0;j<=12;j++){
   const p=point(i/36,j/12),n=vertices.length/3;vertices.push(...p);
   if(i&&j)faces.push(n-14,n-13,n,n-14,n,n-1);
   if(j&&i<36){
    const q=point(i/36,(j-1)/12);
    rod(i?0x3f6861:brass,q,p,i?.052:.135);
    if(i%4===0)rod(cedar,[q[0],q[1]-.14,q[2]],[p[0],p[1]-.14,p[2]],.145);
   }
   if(i&&!j){const q=point((i-1)/36,0);rod(lacquer,q,p,.22);rod(brass,[q[0],q[1]-.105,q[2]],[p[0],p[1]-.105,p[2]],.047);}
  }
 }
 const roof=new T.BufferGeometry();roof.setAttribute('position',new T.Float32BufferAttribute(vertices,3));roof.setIndex(faces);roof.computeVertexNormals();
 const roofMaterial=new T.MeshStandardMaterial({color:0x214c49,side:T.DoubleSide,roughness:.52,emissive:0x38be72,emissiveIntensity:0});
 const roofMesh=new T.Mesh(roof,roofMaterial);roofMesh.name='Pavilion jade roof';group.add(roofMesh);
 // Subtle, local warm architectural fill, with the green effect restricted to the roof.
 const pavilionLights=[];
 for(const x of [-3.1,3.1]){const light=new T.PointLight(0xffdfbb,0,9,2);light.name='Pavilion soft architectural fill';light.position.set(x,5.2,0);group.add(light);pavilionLights.push(light);}
 rod(trim,[0,peak-.78,0],[0,peak-.6,0],.54);
 oval(trim,0,peak-.48,0,.39,.36,.39);
 rod(brass,[0,peak-.33,0],[0,peak-.3,0],.23);
 for(let j=0;j<10;j++)rod(trim,[0,peak-.3+j*.0295,0],[0,peak-.3+(j+1)*.0295,0],.19-.018*j);
 // East approach over the pond. Raised water covers the lawn below it.
 const water=new T.Mesh(new T.CircleGeometry(1,80),new T.MeshStandardMaterial({color:0x428e83,transparent:true,opacity:.45,roughness:.18,metalness:.22}));
 water.rotation.x=-Math.PI/2;water.position.set(9.024,.135,0);water.scale.set(3.22,6.7,1);group.add(water);
 oval(0x193f36,9.024,.066,0,6.46,.03,13.44);
 for(let i=0;i<68;i++){
  const a=i*Math.PI/34,x=9.024+3.22*Math.cos(a),z=6.7*Math.sin(a);
  if(Math.abs(z)<1.33)continue;
  oval([0x77766b,0x938c7c,0x616662][i%3],x,.11,z,.52+rnd()*.46,.34+rnd()*.49,.8+rnd()*.42);
 }
 for(let i=0;i<14;i++){
  const z=1.18+i*.42,w=6.55*Math.sqrt(Math.max(0,1-(z/6.9)**2));
  for(const sign of [-1,1])wall(9.024,sign*(z+.21),w,.42);
 }
 const arch=x=>.06+.78*Math.sin((x-5.524)*Math.PI/7);
 for(let i=0;i<35;i++){
  const x=5.624+i*.2,angle=Math.atan(.78*Math.PI/7*Math.cos((x-5.524)*Math.PI/7));
  box(i%2?cedar:0xad6241,x,arch(x)-.05,0,.208,.1,2.42,new T.Quaternion().setFromAxisAngle(v(0,0,1),angle));
 }
 for(const sign of [-1,1]){
  const z=sign*1.12;
  wall(9.024,z,7,.1);
  for(let i=0;i<=10;i++){
   const x=5.524+i*.7,y=arch(x);
   box(lacquer,x,y+.46,z,.12,1.03,.12);oval(brass,x,y+1,z,.17,.19,.17);
   if(i)for(const h of [.1,.48,.91])rod(h===.91?lacquer:cedar,[x-.7,arch(x-.7)+h,z],[x,y+h,z],h===.91?.13:.08);
  }
 }
 // Soft contact shadows for the eaves and tree canopies.
 if(typeof document!=="undefined"){const cv=document.createElement('canvas');cv.width=cv.height=128;
 const ctx=cv.getContext('2d'),grad=ctx.createRadialGradient(64,64,0,64,64,64);
 grad.addColorStop(0,'#000a');grad.addColorStop(.65,'#0007');grad.addColorStop(1,'#0000');
 ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const shadeMat=new T.MeshBasicMaterial({map:new T.CanvasTexture(cv),transparent:true,depthWrite:false});
 function shade(x,z,w,d){
  const m=new T.Mesh(new T.PlaneGeometry(w,d),shadeMat);m.rotation.x=-Math.PI/2;m.position.set(x,.065,z);group.add(m);
 }
 shade(-.8,1,16,16);group.userData.shade=shade;}
 const koi=[];
 for(let i=0;i<10;i++){
  const fish=new T.Group();
  for(const [dx,w,c] of [[0,.61,i%3?0xff8934:0xfff2cf],[.15,.17,0xf84b20],[-.31,.16,0xffdd95]]){
   const m=new T.Mesh(ball,new T.MeshBasicMaterial({color:c}));m.position.x=dx;m.scale.set(w,.043,dx<0?.19:.145);fish.add(m);
  }
  group.add(fish);koi.push(fish);
 }
 for(const sign of [-1,1])for(let i=0;i<10;i++){
  const x=sign>0?12.95+i*.33:-5.84-i*1.09;
  for(const s of [-1,1])oval(0xaaa598,x,.035,s*.38,.85,.11,.71);
 }
 // Layered pine crowns, low flowering shrubs and mossy stones.
 for(const [x,z] of [[-9,7],[-11,-7],[5,10],[11,-9],[-4,17],[11,8]]){
  group.userData.shade?.(x-.5,z+.5,6,5);wall(x,z,.55,.55);
  rod(0x65432d,[x,0,z],[x+.38,2,z],.34);
  rod(0x65432d,[x+.38,2,z],[x-.25,3.22,z],.24);
  for(let j=0;j<6;j++){
   const u=x+Math.cos(j*2.4)*(1.7-j*.24),w=z+Math.sin(j*2.4)*(1.7-j*.24),h=1.85+j*.36;
   rod(0x62432b,[x+.15,h-.59,z],[u,h,w],.122);
   for(let k=0;k<9;k++)oval([0x244f33,0x396732,0x537d36][k%3],u+rnd()-.5,h+rnd()*.3,w+rnd()-.5,1.34,.52,1.23);
  }
  for(let j=0;j<22;j++){
   const u=x+rnd()*4-2,w=z+rnd()*3-1.5;
   oval(j%4?0x568034:0x747669,u,.16,w,.85,.62,.81);
   if(j%4)for(let k=0;k<4;k++)oval(k%2?0xffc7bd:0xffeee1,u+rnd()*.4-.2,.45,w+rnd()*.4-.2,.12,.105,.12);
  }
 }
 for(const [key,items] of batches){
  const glow=key==='glow',m=new T.InstancedMesh(glow?ball:key,glow?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.68}),items.length);
  items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,new T.Color(color));});group.add(m);
 }
 const update=time=>koi.forEach((f,i)=>{
  const a=time*(.28+i*.013)+i*2.4,r=.40+.046*i;
  f.position.set(9.024+3*r*Math.cos(a),.109,6*r*Math.sin(a));
  f.rotation.y=Math.atan2(-2*Math.cos(a),-Math.sin(a))+.09*Math.sin(time*5+i);
 });
 update.chess=chess;
 update.setNight=on=>{roofMaterial.emissiveIntensity=on?.32:0;for(const light of pavilionLights)light.intensity=on?12:0;};
 return update;
}
