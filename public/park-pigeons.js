// Project 3 — Clay Street Park pigeons. +Z is south (Clay Street),
// -Z is north (Washington Street), from the game's Sutter-to-Vallejo street order.
export const SOUTH_PER_CORNER=6,NORTH_PER_CORNER=4;
export const PIGEON_PARTS=11;
const OFFSETS=[[-1.62,-1.24],[.23,-1.58],[1.43,-.44],[-1.10,.65],[.58,1.36],[1.78,1.47]];
export function parkPigeonPlan(park){
 const birds=[];
 for(const side of ['south','north'])for(const edge of ['west','east']){
  const sx=edge==='west'?-1:1,sz=side==='south'?1:-1,n=side==='south'?SOUTH_PER_CORNER:NORTH_PER_CORNER;
  const cx=park.x+sx*(park.width/2-5.1),cz=park.z+sz*(park.depth/2-5.4);
  for(let i=0;i<n;i++){
   const [dx,dz]=OFFSETS[i],phase=(birds.length+1)*2.399963;
   birds.push({side,edge,x:cx+sx*dx+.13*Math.sin(phase),z:cz+sz*dz+.16*Math.cos(phase),phase,
    speed:.78+.42*(.5+.5*Math.sin(phase*3)),scale:.91+.16*(.5+.5*Math.cos(phase)),flight:0,cooldown:0});
  }
 }
 return birds;
}
export function pigeonPose(b,t){
 const u=t*b.speed+b.phase,f=b.flight>0?b.flight/5.4:0;
 const rawLift=b.flightHeight??Math.sin(Math.PI*Math.min(1,f)),lift=rawLift*rawLift*(3-2*rawLift);
 const walking=.25*Math.cos(u*.76),wanderX=.28*Math.sin(u*.67),wanderZ=.29*Math.cos(u*.81);
 const dx=1.05*lift*Math.sin(2*Math.PI*f)*Math.cos(b.phase),dz=1.05*lift*Math.sin(2*Math.PI*f)*Math.sin(b.phase);
 return {x:b.x+wanderX+dx,z:b.z+wanderZ+dz,y:1.7*lift,yaw:b.phase+.6*Math.sin(u*.7)+Math.sin(f*Math.PI*2)*lift,
 peck:Math.pow(Math.max(0,Math.sin(u*3)),6)*(1-lift),wing:Math.min(1,lift*5),flap:Math.sin(u*29),step:walking,lift};
}
export function advancePigeon(b,dt,player){
 b.cooldown=Math.max(0,b.cooldown-dt);
 const disturbed=!!player&&Math.hypot(player.x-b.x,player.z-b.z)<2.6;
 if(!b.flight&&!b.cooldown&&disturbed){b.flight=.001;b.flightHeight=0;}
 if(b.flight){b.flight+=dt;b.flightHeight=Math.max(0,Math.min(1,(b.flightHeight??0)+dt*(disturbed?1/1.2:-1/1.5)));if(!disturbed&&b.flightHeight<=0){b.flight=0;b.cooldown=2.5;}}
}
export function createParkPigeons(T,scene,park,birds=parkPigeonPlan(park),name='Project 3 · Clay Street Park pigeons'){
 const mesh=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshStandardMaterial({roughness:.82}),birds.length*PIGEON_PARTS);
 mesh.name=name;mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(mesh);
 const partObj=new T.Object3D(),root=new T.Object3D(),color=new T.Color();let count=0,elapsed=0;
 const soundPoints=birds.map(b=>({x:b.x,y:park.ground,z:b.z,flying:false}));
 function part(c,x,y,z,w,h,d,roll=0,pitch=0){
  partObj.position.set(x,y,z);partObj.rotation.set(pitch,0,roll);partObj.scale.set(w,h,d);partObj.updateMatrix();partObj.matrix.premultiply(root.matrix);
  mesh.setMatrixAt(count,partObj.matrix);mesh.setColorAt(count++,color.set(c));
 }
 function update(dt,player,night){
  mesh.visible=!night&&(!player||Math.hypot(player.x-park.x,player.z-park.z)<80);
  if(!mesh.visible)return;
  elapsed+=dt;count=0;let birdIndex=0;
  for(const b of birds){
   advancePigeon(b,dt,player);const p=pigeonPose(b,elapsed),{peck,wing,flap,step,lift}=p;
   const soundPoint=soundPoints[birdIndex++];soundPoint.x=p.x;soundPoint.y=park.ground+p.y;soundPoint.z=p.z;soundPoint.flying=!!b.flight;
   root.position.set(p.x,park.ground+p.y,p.z);root.rotation.y=p.yaw;root.scale.setScalar(b.scale);root.updateMatrix();
   // Reuse the city's existing small grey pigeon silhouette and color palette.
   part(0x838da2,0,.172,0,.102,.108,.171);
   part(0x404757,0,.163,-.17,.072,.026,.112,0,-.16);
   part(0x35635f,0,.25-.09*peck,.104+.05*peck,.066,.087,.065,0,.38+peck);
   part(0x454d62,0,.327-.24*peck,.125+.1*peck,.069,.068,.07);
   part(0x322d30,0,.308-.26*peck,.2+.1*peck,.021,.015,.04,0,.24+peck*.5);
   for(const side of [-1,1]){
    part(0xffab30,side*.06,.337-.24*peck,.147+.1*peck,.01,.011,.011);
    part(0xb85b54,side*.045,.052+(1-lift)*Math.max(0,side*step)*.045,side*step*.05,.012,.053,.012);
    const a=wing*flap;
    part(0x58637a,side*(.083+.126*wing*Math.cos(a)),.185+.14*Math.sin(a),-.04,.034+.155*wing,.064-.043*wing,.142-.05*wing,side*a);
   }
  }
  mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 }
 update(0,null,false);return {birds,mesh,soundPoints,update};
}
