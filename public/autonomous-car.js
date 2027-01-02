import {applyCandyWrap,CANDY_WRAP} from './candy-waymo-wrap.js';
// Original autonomous fastback. Front points toward -Z; metres, Y up.
export function makeAutonomousCar(T,color,name,wrap=null){
 const root=new T.Group(); root.name=name;
 const paint=new T.MeshStandardMaterial({color,roughness:.22,metalness:.28,side:T.DoubleSide});
 const rubber=new T.MeshStandardMaterial({color:0x191d22,roughness:.93});
 const trim=new T.MeshStandardMaterial({color:0x282f35,roughness:.48,metalness:.25,side:T.DoubleSide});
 const glass=new T.MeshStandardMaterial({color:0x182c39,roughness:.2,metalness:.32,side:T.DoubleSide});
 const alloy=new T.MeshStandardMaterial({color:0x626973,roughness:.3,metalness:.72});
 const blue=new T.MeshStandardMaterial({color:0x214f91,roughness:.3,metalness:.35});
 const lamp=new T.MeshStandardMaterial({color:0xf7f6df,emissive:0xf6f3de,emissiveIntensity:0,roughness:.3});
 const red=new T.MeshStandardMaterial({color:0xe41629,emissive:0x8c1222,emissiveIntensity:0,roughness:.36});
 function add(geo,mat,x=0,y=0,z=0,parent=root){const m=new T.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m}
 function box(w,h,d,mat,x,y,z,parent=root){return add(new T.BoxGeometry(w,h,d),mat,x,y,z,parent)}
 function oval(x,y,z,sx,sy,sz,mat,parent=root){const m=add(new T.SphereGeometry(1,12,8),mat,x,y,z,parent);m.scale.set(sx,sy,sz);return m}
 // Closed longitudinal loft: every ring has matching vertices, capped at each end.
 function loft(rings,mat,omit=null){const p=[],ix=[],n=rings[0].length;for(const ring of rings)for(const v of ring)p.push(...v);
  for(let k=0;k<rings.length-1;k++)for(let j=0;j<n;j++){if(omit?.(k,j))continue;const a=k*n+j,b=k*n+(j+1)%n,c=b+n,d=a+n;ix.push(a,b,d,b,c,d)}
  for(const k of [0,rings.length-1]){const ci=p.length/3,ring=rings[k];p.push(...[0,1,2].map(a=>ring.reduce((s,v)=>s+v[a],0)/n));for(let j=0;j<n;j++){const a=k*n+j,b=k*n+(j+1)%n;ix.push(ci,k?b:a,k?a:b)}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);geo.computeVertexNormals();return add(geo,mat);
 }
 // Sculpted body, raised side sill around the four wheel openings.
 // Keep the original wheelbase, wrap UV layout and traffic envelope.
 const profile=[[-2.27,.72,.64],[-2.23,.82,.70],[-2.13,.90,.77],[-2,.95,.82],[-1.87,.98,.87],[-1.82,.99,.90],[-1.72,1,.94],[-1.58,1,.97],[-1.42,1,.99],[-1.26,.99,1],[-1.12,.98,1.01],[-1.02,.98,1.02],[-.97,.97,1.03],[-.65,.96,1.04],[0,.96,1.065],[.65,.97,1.09],[.97,.99,1.11],[1.02,1,1.12],[1.12,1,1.13],[1.26,1,1.14],[1.42,1,1.15],[1.58,1,1.16],[1.72,1,1.16],[1.82,.99,1.15],[1.87,.98,1.14],[2.02,.96,1.13],[2.16,.92,1.12],[2.22,.83,1.10]];
 const body=loft(profile.map(([z,w,h])=>{
  const d=Math.abs(Math.abs(z)-1.42);
  const lower=d<.45?.39+Math.sqrt(.45**2-d*d):.19;
  const crease=Math.max(lower+.014,h-.24);
  return [[-w*.58,.20,z],[-w*.975,lower,z],[-w,crease,z],[-w*.973,h-.095,z],[-w*.79,h-.025,z],[0,h,z],[w*.79,h-.025,z],[w*.973,h-.095,z],[w,crease,z],[w*.975,lower,z],[w*.58,.20,z]];
 }),paint);body.name='Sculpted body and wheel arches';
 const wrapped=wrap===CANDY_WRAP?applyCandyWrap(T,body,paint,profile.length,11):null;
 // Cut the two painted center strips out of the passenger compartment.
 // Filter after wrap assignment so the artwork keeps its original side UVs.
 const hull=body.geometry,triangles=hull.index.array,kept=[];
 const groups=hull.groups.length?hull.groups.slice():[{start:0,count:triangles.length,materialIndex:0}];
 hull.clearGroups();
 for(const group of groups){
  const start=kept.length;
  for(let i=group.start;i<group.start+group.count;i+=3){
   const a=triangles[i],b=triangles[i+1],c=triangles[i+2];
   const ring=Math.floor(Math.min(a,b,c)/11);
   if(Math.max(a,b,c)<profile.length*11&&profile[ring][0]>=-1.12&&profile[ring][0]<1.58&&
      [a,b,c].every(v=>v%11>=4&&v%11<=6))continue;
   kept.push(a,b,c);
  }
  if(wrapped)hull.addGroup(start,kept.length-start,group.materialIndex);
 }
 hull.setIndex(kept);hull.computeVertexNormals();
 // Keep window tint independent of the opaque camera lenses and passenger cabin.
 const glazing=new T.MeshStandardMaterial({color:0x7497a8,roughness:.14,metalness:0,
  transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide});
 glazing.forceSinglePass=true;
 // Sweep the windshield into the existing sensor mount and taper into a short deck.
 const roof=[[-1.21,.854,1.018],[-.98,.82,1.175],[-.68,.77,1.39],[-.42,.72,1.54],[-.18,.69,1.635],[.08,.685,1.68],[.37,.69,1.68],[.66,.70,1.646],[.97,.72,1.568],[1.25,.745,1.465],[1.52,.78,1.335],[1.86,.83,1.135]];
 const cabin=loft(roof.map(([z,w,h])=>[[-.855,.955,z],[-.855,1+.037*z,z],[-w,h-.045,z],[-w*.58,h,z],[w*.58,h,z],[w,h-.045,z],[.855,1+.037*z,z],[.855,.955,z]]),glazing,(_,edge)=>edge===7);
 cabin.name='Panoramic glazing';
 loft(roof.slice(3,9).map(([z,w,h])=>[[-w,h-.045,z],[-w*.83,h+.01,z],[0,h+.026,z],[w*.83,h+.01,z],[w,h-.045,z]]),glass);
 // Sweep paired trim and lens strips as single meshes.
 function bands(mat,paths,sides=[-1,1]){
  // Leave the four active lamps individually addressable by the lighting system.
  if(sides.length===2&&(mat===lamp||mat===red)){
   for(const side of sides)bands(mat,paths,[side]);
   return;
  }
  const points=[],indices=[];
  for(const s of sides)for(const path of paths){
   let prev;
   for(const [x,y,z,dx,dy,dz] of path){
    const i=points.length/3;
    points.push(s*x,y,z,s*(x+dx),y+dy,z+dz);
    if(prev!==undefined)indices.push(prev,prev+1,i,i,i-1,i+1);
    prev=i;
   }
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setIndex(indices);geo.computeVertexNormals();return add(geo,mat);
 }
 bands(paint,[roof.map(([z,w,h])=>[w-.036,h+.006,z,.069,-.065,0]),
  [[.85,1.08,1.17,0,.015,.64],[.759,1.405,1.25,.068,-.105,.36],[.755,1.445,1.25,.02,-.029,.047]]]);
 bands(trim,[roof.map(([z,w])=>[.858,1.003+.037*z,z,0,.025,0]),
  [[.86,1.025,.13,0,0,.085],[.694,1.638,.21,0,0,.084]],
  [[.49,.681,-2.259,0,.01,0],[.68,.697,-2.248,0,.073,0],[.837,.72,-2.203,0,.081,0],[.939,.81,-1.97,0,.01,0]],
  [[.58,.826,2.227,.044,.051,0],[.815,.822,2.227,0,.056,0],[.874,.824,2.196,-.066,.06,.031]],
  [[.874,.824,2.196,-.066,.06,.031],[.874,.98,2.196,-.066,0,.031]],
  [[.405,.955,2.228,0,.02,0],[.80,.923,2.228,0,.084,0],[.892,.923,2.192,0,.095,0],[.958,.99,2.03,0,.055,0]]]);
 lamp.side=red.side=T.DoubleSide;
 bands(lamp,[[[.515,.689,-2.266,0,.006,0],[.698,.71,-2.255,0,.039,0],[.829,.733,-2.21,0,.047,0],[.927,.809,-2.004,0,.005,0]]]);
 bands(red,[[[.43,.961,2.234,0,.008,0],[.79,.963,2.234,0,.032,0],[.86,.95,2.218,0,.043,0],[.949,1.003,2.064,0,.024,0]],
  [[.86,.979,2.217,-.047,0,.016],[.867,.831,2.211,-.047,.034,.023]],
  [[.867,.831,2.211,-.047,.034,.023],[.81,.831,2.235,0,.034,0],[.61,.838,2.235,.028,.026,0]]]);
 for(const side of [-1,1]){
  box(.033,.055,1.85,trim,side*.936,.215,0);
  for(const z of [-.2,.8])box(.035,.028,.175,trim,side*(z>0?.967:.947),.913+.037*z,z);
  oval(side*.944,1.066,-.79,.178,.032,.116,trim);
  oval(side*1.009,1.108,-.79,.123,.065,.114,paint);
  oval(side*.979,.899,-1.12,.046,.04,.083,glass);
 }
 loft([[-2.278,.59],[-2.23,.62]].map(([z,w])=>[[-w,.273,z],[-w*.84,.343,z],[w*.84,.343,z],[w,.273,z]]),trim);
 loft([[2.16,.77],[2.23,.729]].map(([z,w])=>[[-w,.196,z],[-w*.86,.388,z],[w*.86,.388,z],[w,.196,z]]),trim);
 box(.30,.12,.025,alloy,0,.62,2.224);
 // Full 3D roof-mounted lidar and camera housings.
 oval(0,1.75,.08,.72,.085,.64,trim);oval(0,1.80,.08,.65,.055,.57,paint);
 add(new T.CylinderGeometry(.27,.31,.13,16),trim,0,1.88,.08);add(new T.CylinderGeometry(.18,.23,.13,16),blue,0,1.98,.08);
 for(let a=0;a<8;a++){const ang=a*Math.PI/4;const lens=box(.10,.068,.025,glass,.28*Math.sin(ang),1.88,.08+.28*Math.cos(ang));lens.rotation.y=ang;}
 // Fully modeled wheel faces, hubs and rolling axle groups.
 const wheels=[];const tireG=new T.CylinderGeometry(.39,.39,.25,24),rimG=new T.CylinderGeometry(.29,.29,.26,20),hubG=new T.CylinderGeometry(.07,.07,.29,12);
 for(const side of [-1,1])for(const z of [-1.42,1.42]){const w=new T.Group();w.position.set(side*.86,.39,z);root.add(w);wheels.push(w);for(const [geo,mat] of [[tireG,rubber],[rimG,trim],[hubG,alloy]]){const m=add(geo,mat,0,0,0,w);m.rotation.z=Math.PI/2}
  const blades=new T.InstancedMesh(new T.BoxGeometry(.014,.046,.232),alloy,10);
  const pose=new T.Object3D();
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5;pose.position.set(side*.137,.171*Math.sin(a),.171*Math.cos(a));
   pose.rotation.x=-a+.19*side;pose.updateMatrix();blades.setMatrixAt(i,pose.matrix);
  }
  w.add(blades);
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
