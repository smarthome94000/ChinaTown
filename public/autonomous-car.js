import {applyCandyWrap,CANDY_WRAP} from './candy-waymo-wrap.js';
// Original low-poly autonomous crossover. Front points toward -Z; metres, Y up.
export function makeAutonomousCar(T,color,name,wrap=null){
 const root=new T.Group(); root.name=name;
 const paint=new T.MeshStandardMaterial({color,roughness:.34,metalness:.24,side:T.DoubleSide});
 const rubber=new T.MeshStandardMaterial({color:0x191d22,roughness:.93});
 const trim=new T.MeshStandardMaterial({color:0x282f35,roughness:.48,metalness:.25,side:T.DoubleSide});
 const glass=new T.MeshStandardMaterial({color:0x182c39,roughness:.2,metalness:.32,side:T.DoubleSide});
 const alloy=new T.MeshStandardMaterial({color:0xb7c1c8,roughness:.3,metalness:.72});
 const blue=new T.MeshStandardMaterial({color:0x214f91,roughness:.3,metalness:.35});
 const lamp=new T.MeshStandardMaterial({color:0xf7f6df,emissive:0xf6f3de,emissiveIntensity:0,roughness:.3});
 const red=new T.MeshStandardMaterial({color:0xab2633,emissive:0x8c1222,emissiveIntensity:0,roughness:.36});
 function add(geo,mat,x=0,y=0,z=0,parent=root){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 function box(w,h,d,mat,x,y,z,parent=root){return add(new T.BoxGeometry(w,h,d),mat,x,y,z,parent)}
 function oval(x,y,z,sx,sy,sz,mat,parent=root){const m=add(new T.SphereGeometry(1,12,8),mat,x,y,z,parent);m.scale.set(sx,sy,sz);return m}
 // Closed longitudinal loft: every ring has matching vertices, capped at each end.
 function loft(rings,mat){const p=[],ix=[],n=rings[0].length;for(const ring of rings)for(const v of ring)p.push(...v);
  for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n,c=b+n,d=a+n;ix.push(a,b,d,b,c,d)}
  for(const k of [0,rings.length-1]){const ci=p.length/3,ring=rings[k];p.push(...[0,1,2].map(a=>ring.reduce((s,v)=>s+v[a],0)/n));for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n;ix.push(ci,k?b:a,k?a:b)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();return add(geo,mat);
 }
 // Sculpted body, raised side sill around the four wheel openings.
 const profile=[[-2.27,.68,.56],[-2.19,.85,.70],[-2.04,.94,.79],[-1.85,.98,.85],[-1.63,.99,.94],[-1.42,.99,.98],[-1.20,.98,1.00],[-.98,.96,1.03],[-.65,.94,1.06],[0,.95,1.07],[.67,.96,1.08],[1.03,.99,1.09],[1.29,1.00,1.09],[1.46,1.00,1.08],[1.68,.99,1.05],[1.90,.96,.99],[2.12,.86,.90],[2.22,.70,.84]];
 const body=loft(profile.map(([z,w,h])=>{const d=Math.min(Math.abs(z+1.42),Math.abs(z-1.42));const arch=d<.47?.60*Math.sqrt(1-(d/.47)**2):0;const lower=.22+arch;return [[-w*.58,.24,z],[-w*.90,lower,z],[-w,Math.max(.68,lower+.03),z],[-w*.91,h-.11,z],[-w*.60,h-.025,z],[0,h,z],[w*.60,h-.025,z],[w*.91,h-.11,z],[w,Math.max(.68,lower+.03),z],[w*.90,lower,z],[w*.58,.24,z]]}),paint);body.name='Sculpted body and wheel arches';
 const wrapped=wrap===CANDY_WRAP?applyCandyWrap(T,body,paint,profile.length,11):null;
 // Keep window tint independent of the opaque camera lenses and passenger cabin.
 const glazing=new T.MeshStandardMaterial({color:0x7497a8,roughness:.14,metalness:0,
  transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide});
 glazing.forceSinglePass=true;
 const cabinProfile=[[-1.03,.80,1.08],[-.86,.79,1.25],[-.55,.73,1.53],[-.30,.69,1.65],[.14,.68,1.68],[.72,.68,1.65],[1.08,.72,1.54],[1.48,.80,1.10]];
 const cabin=loft(cabinProfile.map(([z,w,h])=>[[-w,1.03,z],[-w*.97,1.07,z],[-w*.79,Math.max(1.08,h-.07),z],[-w*.45,h,z],[w*.45,h,z],[w*.79,Math.max(1.08,h-.07),z],[w*.97,1.07,z],[w,1.03,z]]),glazing);cabin.name='Panoramic glazing';
 // Exterior view only. Keep the low-detail cabin removable for later interior work.
 const inset=new T.InstancedMesh(new T.BoxGeometry(),trim,7);
 inset.name='Exterior cabin silhouettes';
 const part=new T.Object3D();let slot=0;
 function silhouette(x,y,z,w,h,d,lean=0){
  part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.z=lean;
  part.updateMatrix();inset.setMatrixAt(slot++,part.matrix);
 }
 for(const s of [-1,1]){
  silhouette(s*.647,1.32,.14,.052,.59,.078,s*.30);
  silhouette(s*.37,1.12,.29,.48,.18,.14);
  silhouette(s*.39,1.303,.344,.28,.249,.155);
 }
 silhouette(0,1.105,1.18,1.12,.13,.12);
 root.add(inset);
 // Contrasting roof shell, sill panels and subtle door handles.
 loft([[-.51,.57,1.58],[-.29,.66,1.69],[.12,.66,1.72],[.68,.65,1.69],[1.01,.57,1.58]].map(([z,w,h])=>[[-w,h-.045,z],[-w*.9,h,z],[w*.9,h,z],[w,h-.045,z]]),paint);
 for(const side of [-1,1]){
  box(.05,.10,1.70,trim,side*.965,.37,0);for(const z of [-.34,.57])box(.028,.038,.18,alloy,side*.954,.91,z);
  oval(side*1.04,1.12,-.78,.16,.07,.16,paint);oval(side*1.035,1.06,-1.43,.135,.115,.24,trim);oval(side*1.035,1.07,-1.61,.11,.095,.08,glass);
  oval(side*.74,.68,-2.085,.22,.068,.14,lamp);oval(side*.73,.77,2.105,.23,.065,.10,red);
 }
 oval(0,.50,-2.22,.56,.22,.045,trim);box(1.28,.07,.045,trim,0,.30,-2.24);box(1.23,.10,.055,trim,0,.36,2.20);
 box(.30,.12,.025,alloy,0,.62,2.24);
 // Full 3D roof-mounted lidar and camera housings.
 oval(0,1.75,.08,.72,.085,.64,trim);oval(0,1.80,.08,.65,.055,.57,paint);
 add(new T.CylinderGeometry(.27,.31,.13,16),trim,0,1.88,.08);add(new T.CylinderGeometry(.18,.23,.13,16),blue,0,1.98,.08);
 for(let a=0;a<8;a++){const ang=a*Math.PI/4;const lens=box(.10,.068,.025,glass,.28*Math.sin(ang),1.88,.08+.28*Math.cos(ang));lens.rotation.y=ang;}
 // Fully modeled wheel faces, hubs and rolling axle groups.
 const wheels=[];const tireG=new T.CylinderGeometry(.39,.39,.25,24),rimG=new T.CylinderGeometry(.29,.29,.26,20),hubG=new T.CylinderGeometry(.07,.07,.29,12);
 for(const side of [-1,1])for(const z of [-1.42,1.42]){const w=new T.Group();w.position.set(side*.86,.39,z);root.add(w);wheels.push(w);for(const [geo,mat] of [[tireG,rubber],[rimG,trim],[hubG,alloy]]){const m=add(geo,mat,0,0,0,w);m.rotation.z=Math.PI/2}
  for(let i=0;i<5;i++){const a=i*2*Math.PI/5,spoke=box(.018,.045,.25,alloy,side*.139,Math.sin(a)*.13,Math.cos(a)*.13,w);spoke.rotation.x=-a;}
 }
 // Undertray and axle detail make the bottom view complete.
 box(1.15,.10,2.65,trim,0,.21,0);for(const z of [-1.42,1.42])box(1.50,.08,.12,trim,0,.37,z);
 // Night-only color-matched fill makes the body legible without lighting the environment
 // or replacing the original white, turquoise and light-blue paint colors.
 const nightFill=[[paint,.25],[trim,.09],[glass,.04],[alloy,.10],[blue,.12],[rubber,.035]];
 if(wrapped){wrapped.emissiveMap=wrapped.map;nightFill.push([wrapped,.25]);}
 for(const [mat] of nightFill){mat.emissive.copy(mat.color);mat.emissiveIntensity=0;}
 root.userData.setNightLights=on=>{
  lamp.emissiveIntensity=on?3.5:0;red.emissiveIntensity=on?2.2:0;
  for(const [mat,strength] of nightFill)mat.emissiveIntensity=on?strength:0;
 };
 root.userData.wheels=wheels;root.userData.roll=distance=>{for(const wheel of wheels)wheel.rotation.x-=distance/.39};return root;
}
