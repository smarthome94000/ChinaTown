import {applyCandyWrap,CANDY_WRAP} from './candy-waymo-wrap.js';
// Task 72 Phase 12. Share immutable wheel buffers across the fleet.
const wheelSets=new WeakMap();
function wheelSet(T){
 if(wheelSets.has(T))return wheelSets.get(T);
 const tire=new T.LatheGeometry([[.29,-.115],[.365,-.115],[.39,-.088],[.39,.088],[.378,.116],[.342,.129],[.29,.125]]
  .map(([r,x])=>new T.Vector2(r,x)),28).rotateZ(-Math.PI/2);
 const vertices=[],colors=[],indices=[];
 const point=(r,a,x)=>[x,r*Math.cos(a),r*Math.sin(a)];
 function quad(a,b,c,d,tint){
  const n=vertices.length/3,col=new T.Color(tint);
  vertices.push(...a,...b,...c,...d);
  for(let i=0;i<4;i++)colors.push(col.r,col.g,col.b);
  indices.push(n,n+1,n+2);if(a[1]||a[2])indices.push(n,n+2,n+3);
 }
 // Recessed barrel, diamond-cut rim, centre cap and swept twin-finish vanes.
 for(let i=0;i<30;i++){
  const a=i*Math.PI/15,b=(i+1)*Math.PI/15;
  for(const [r,x,R,X,tint] of [[0,.098,.296,.098,0x222831],[.274,.128,.294,.13,0xbcc6ce],
    [.267,.104,.274,.128,0x424e5b],[0,.144,.048,.144,0x515965],[.048,.144,.063,.131,0xbac3cb]]){
   quad(point(r,a,x),point(R,a,X),point(R,b,X),point(r,b,x),tint);
  }
 }
 for(let i=0;i<10;i++){
  const a=i*Math.PI/5;
  const base=point(.046,a-.27,.134),ridge=point(.055,a-.02,.143),end=point(.058,a+.27,.133);
  const lip=point(.275,a+.08,.129),tip=point(.275,a+.135,.134);
  quad(base,lip,tip,ridge,0xc7d0da);
  quad(ridge,tip,point(.275,a+.38,.127),end,0x535e6a);
 }
 const face=new T.BufferGeometry();
 face.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 face.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 face.setIndex(indices);face.computeVertexNormals();
 const result={tire,face};wheelSets.set(T,result);return result;
}
// Original autonomous fastback. Front points toward -Z; metres, Y up.
export function makeAutonomousCar(T,color,name,wrap=null){
 const root=new T.Group(); root.name=name;
 const paint=new T.MeshStandardMaterial({color,roughness:.22,metalness:.28,side:T.DoubleSide});
 const rubber=new T.MeshStandardMaterial({color:0x191d22,roughness:.93});
 const trim=new T.MeshStandardMaterial({color:0x282f35,roughness:.48,metalness:.25,side:T.DoubleSide});
 const glass=new T.MeshStandardMaterial({color:0x182c39,roughness:.2,metalness:.32,side:T.DoubleSide});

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
 // Follow the actual door skin from sill to shoulder, including the inward bevel.
 function skin(z,y){
  const i=profile.findIndex(row=>row[0]>=z),[a,w,h]=profile[i-1],[b,W,H]=profile[i];
  const f=(z-a)/(b-a),width=w+(W-w)*f,top=h+(H-h)*f;
  const fraction=y<top-.24 ? 1-.025*(top-.24-y)/(top-.43) :
   y<top-.095 ? 1-.027*(y-top+.24)/.145 : .973-.183*(y-top+.095)/.07;
  return width*fraction+.006;
 }
 const doors=[[-.914,-.91,-.902],[.122,.136,.152],[.79,.864,.942]].map(([low,mid,high])=>{
  const top=1.003+.037*high;
  const i=profile.findIndex(row=>row[0]>=high),[a,,h]=profile[i-1],[b,,H]=profile[i];
  const shoulder=h+(H-h)*(high-a)/(b-a);
  return [[low,.292],[mid,.61],[high,shoulder-.24],[high,shoulder-.095],[high,top-.01],[high,top]]
   .map(([z,y])=>[skin(z,y),y,z,0,0,.009]);
 });
 const sill=[[-.914,.292],[-.89,.265],[-.81,.254],[-.65,.254],[0,.254],[.65,.254],[.75,.264],[.79,.292]]
  .map(([z,y])=>[skin(z,y),y,z,0,.009,0]);
 const trunk=[[0,.74],[.475,.74],[.545,.751],[.582,.778],[.602,.83]]
  .map(([x,y])=>[x,y,2.223,.006*(x>.55?1:0),x>.55?.003:.006,0]);
 // The light housing turns up over the shoulder. The light guides sit just above it.
 const lens=[[.447,.611,-2.274,0,.012,0],[.604,.618,-2.274,0,.041,.023],
  [.728,.625,-2.257,.012,.063,.045],[.804,.646,-2.209,.016,.066,.055],
  [.872,.693,-2.112,.017,.06,.065],[.933,.761,-1.943,.006,.015,.024]];
 const led=(start,end)=>lens.map(([x,y,z,dx,dy,dz])=>[x+dx*start+.003,y+dy*start+.003,z+dz*start-.004,dx*(end-start),dy*(end-start),dz*(end-start)]);
 bands(trim,[...doors,sill,trunk,lens,roof.map(([z,w])=>[.858,1.003+.037*z,z,0,.025,0]),
  [[.86,1.025,.13,0,0,.085],[.694,1.638,.21,0,0,.084]]]);
 lamp.side=red.side=T.DoubleSide;
 const projector=led(.45,.9);
 bands(lamp,[led(.09,.32),projector.slice(1,3),projector.slice(3,5)]);
 // Continuous tapered light guides. Each station spans the inner and outer edges.
 const guide=[
  [.43,.966,.43,.971],[.48,.961,.49,.982],[.67,.958,.67,.993],[.762,.957,.762,.994],
  [.783,.954,.796,.989],[.797,.946,.819,.976],[.805,.932,.836,.954],
  [.81,.91,.845,.923],[.815,.883,.851,.885],[.814,.875,.852,.859],
  [.81,.871,.849,.847],[.80,.87,.84,.841],[.77,.87,.818,.84],
  [.644,.868,.66,.841],[.603,.865,.615,.857]];
 function ribbon(margin,z){
  return guide.map(([x,y,u,v])=>{
   const dx=u-x,dy=v-y,k=margin/Math.hypot(dx,dy);
   return [x-k*dx,y-k*dy,z,dx*(1+2*k),dy*(1+2*k),0];
  });
 }
 bands(trim,[ribbon(.012,2.226),[[.799,.926,2.225,0,.076,0],[.886,.927,2.201,0,.082,0],[.956,.966,2.065,0,.064,0],[.971,1.016,2,0,.019,0]]]);
 bands(red,[ribbon(0,2.233),[[.831,.943,2.232,0,.023,0],[.89,.953,2.207,0,.026,0],[.963,.997,2.061,0,.009,0]]]);
 for(const side of [-1,1]){
  box(.033,.055,1.85,trim,side*.936,.215,0);
  for(const z of [-.055,.737])box(.035,.028,.175,trim,side*skin(z,.913+.037*z),.913+.037*z,z);
  oval(side*.944,1.066,-.79,.178,.032,.116,trim);
  oval(side*1.009,1.108,-.79,.123,.065,.114,paint);
  oval(side*.979,.899,-1.12,.046,.04,.083,glass);
 }
 loft([[-2.278,.59],[-2.23,.62]].map(([z,w])=>[[-w,.273,z],[-w*.84,.343,z],[w*.84,.343,z],[w,.273,z]]),trim);
 loft([[2.16,.77],[2.23,.729]].map(([z,w])=>[[-w,.196,z],[-w*.86,.388,z],[w*.86,.388,z],[w,.196,z]]),trim);
 // Fictional California fleet registration, drawn once per car.
 const serial='9SFC'+(String(name).match(/\d+$/)?.[0]||'0').padStart(3,'0');
 box(.344,.178,.024,trim,0,.62,2.226);
 const face=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false});
 if(typeof document!=='undefined'){
  const canvas=document.createElement('canvas');canvas.width=256;canvas.height=128;
  const ctx=canvas.getContext('2d');
  if(ctx){
   ctx.fillStyle='#f6f6ef';ctx.fillRect(0,0,256,128);
   ctx.strokeStyle='#a0a6ac';ctx.lineWidth=2;ctx.strokeRect(4,4,248,120);
   ctx.textAlign='center';ctx.fillStyle='#c52435';ctx.font='italic bold 31px "Brush Script MT", cursive';
   ctx.fillText('California',128,33,166);
   ctx.fillStyle='#142e5d';ctx.font='bold 76px sans-serif';ctx.fillText(serial,128,103,220);
   ctx.fillStyle='#616c79';
   for(const x of [32,224])for(const y of [14,114]){ctx.beginPath();ctx.arc(x,y,3,0,2*Math.PI);ctx.fill();}
   face.map=new T.CanvasTexture(canvas);face.map.colorSpace=T.SRGBColorSpace;
  }
 }
 add(new T.PlaneGeometry(.324,.162),face,0,.62,2.239).name='California '+serial;
 // Group the cosmetic sensor hardware into one draw per vehicle.
 const parts=[],shell=0xe7ebed,black=0x16202b,optics=0x355574;
 for(const s of [-1,1]){
  parts.push([s*.936,1.004,-1.42,.228,.168,.398,shell],
   [s*.936,1.009,-1.614,.172,.112,.026,black],
   [s*.936,1.01,-1.628,.076,.074,.012,optics],
   [s*1.05,1.007,-1.43,.018,.104,.245,black],
   [s*1.06,1.007,-1.49,.012,.066,.071,optics],
   [s*.985,.934,1.825,.173,.147,.314,shell],
   [s*1.07,.934,1.824,.023,.092,.197,black],
   [s*1.082,.934,1.87,.012,.063,.064,optics],
   [s*1.017,.935,1.98,.084,.094,.025,black]);
  for(const z of [-.245,.445])parts.push([s*.51,1.677,z,.077,.158,.115,shell,s*.36]);
 }
 parts.push([0,.821,2.235,.126,.066,.043,black],[0,.821,2.258,.045,.045,.012,optics]);
 const unit=new T.BoxGeometry(1,1,1,2,2,3),pos=unit.attributes.position;
 const vertex=new T.Vector3(),core=new T.Vector3();
 for(let i=0;i<pos.count;i++){
  vertex.fromBufferAttribute(pos,i);
  core.copy(vertex).multiplyScalar(2).clampScalar(-.35,.35);
  vertex.sub(core).setLength(.15).add(core);pos.setXYZ(i,vertex.x,vertex.y,vertex.z);
 }
 unit.computeVertexNormals();
 const sensors=new T.InstancedMesh(unit,new T.MeshStandardMaterial({roughness:.32,metalness:.18}),parts.length);
 const mount=new T.Object3D();
 parts.forEach(([x,y,z,w,h,d,tint,angle=0],i)=>{
  mount.position.set(x,y,z);mount.scale.set(w,h,d);mount.rotation.z=angle;mount.updateMatrix();
  sensors.setMatrixAt(i,mount.matrix);sensors.setColorAt(i,new T.Color(tint));
 });
 sensors.name='Fender pods, rear cameras and lidar supports';root.add(sensors);
 // Full 3D roof-mounted lidar and camera housings.
 oval(0,1.75,.08,.72,.085,.64,trim);oval(0,1.80,.08,.65,.055,.57,paint);
 add(new T.CylinderGeometry(.27,.31,.13,16),trim,0,1.88,.08);add(new T.CylinderGeometry(.18,.23,.13,16),blue,0,1.98,.08);
 for(let a=0;a<8;a++){const ang=a*Math.PI/4;const lens=box(.10,.068,.025,glass,.28*Math.sin(ang),1.88,.08+.28*Math.cos(ang));lens.rotation.y=ang;}
 // Fully modeled wheel faces, hubs and rolling axle groups.
 const wheels=[],kit=wheelSet(T);
 const machined=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.52,side:T.DoubleSide,emissive:0x20252c});
 for(const side of [-1,1])for(const z of [-1.42,1.42]){
  const wheel=new T.Group();wheel.position.set(side*.86,.39,z);root.add(wheel);wheels.push(wheel);
  add(kit.tire,rubber,0,0,0,wheel);
  const rim=add(kit.face,machined,0,0,0,wheel);rim.scale.x=side;rim.name='Swept alloy';
 }
 // Undertray and axle detail make the bottom view complete.
 box(1.15,.10,2.65,trim,0,.21,0);for(const z of [-1.42,1.42])box(1.50,.08,.12,trim,0,.37,z);
 // Night-only color-matched fill makes the body legible without lighting the environment
 // or replacing the original white, turquoise and light-blue paint colors.
 const nightFill=[[paint,.25],[trim,.09],[glass,.04],[blue,.12],[rubber,.035]];
 if(wrapped){wrapped.emissiveMap=wrapped.map;nightFill.push([wrapped,.25]);}
 for(const [mat] of nightFill){mat.emissive.copy(mat.color);mat.emissiveIntensity=0;}
 root.userData.setNightLights=on=>{
  machined.emissiveIntensity=on?.45:0;
  face.color.setScalar(on?.55:1);
  lamp.emissiveIntensity=on?3.5:0;red.emissiveIntensity=on?2.2:0;
  for(const [mat,strength] of nightFill)mat.emissiveIntensity=on?strength:0;
 };
 root.userData.wheels=wheels;root.userData.roll=distance=>{for(const wheel of wheels)wheel.rotation.x-=distance/.39};return root;
}
