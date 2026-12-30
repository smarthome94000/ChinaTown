// Game-only visual effect; no real light projection or external hardware.
// The second window row from the top is floor index 42 of 44.
export const LASER_FLOOR=42,LASER_LENGTH=1100;
export const LASER_COLORS=Object.freeze([0x9658ff,0x426cff,0x38ff70,0xffd634]);
export function laserWindowPlan(p){
 const y=17+(LASER_FLOOR+.5)*(p.bodyTop-17)/44;
 const slope=(p.base-p.spireBase)/2/(p.bodyTop-17),r=p.base/2-(y-17)*slope;
 return [-1,1].flatMap(sign=>LASER_COLORS.map((color,i)=>({x:(i-1.5)*1.86,y,z:sign*(r+.14),color,direction:[0,0,sign],side:sign<0?'North':'South',index:i+1})));
}
export function buildPyramidLasers(T,root,p){
 const rig=new T.Group();rig.name='North and south four-window laser banks';root.add(rig);rig.visible=false;
 const plan=laserWindowPlan(p),emitters=[];
 // Cylindrical glow around a crisp colored core; vertices fade smoothly at the far end.
 const tube=(radius,opacity,color)=>{
  const geometry=new T.CylinderGeometry(radius,radius,LASER_LENGTH,10,20,true);
  geometry.rotateX(Math.PI/2);geometry.translate(0,0,LASER_LENGTH/2);
  const positions=geometry.attributes.position,colors=new Float32Array(positions.count*3);
  for(let i=0;i<positions.count;i++){
   const fade=Math.max(0,Math.min(1,(LASER_LENGTH-positions.getZ(i))/(LASER_LENGTH*.2)));
   colors.fill(fade,i*3,i*3+3);
  }
  geometry.setAttribute('color',new T.BufferAttribute(colors,3));
  return new T.Mesh(geometry,new T.MeshBasicMaterial({color,vertexColors:true,transparent:true,opacity,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false,fog:false}));
 };
 for(const o of plan){
  const emitter=new T.Group();emitter.name=o.side+' window laser '+o.index;emitter.position.set(o.x,o.y,o.z);
  emitter.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...o.direction));rig.add(emitter);emitters.push(emitter);
  const dot=new T.Mesh(new T.SphereGeometry(.27,12,8),new T.MeshBasicMaterial({color:o.color,toneMapped:false}));dot.name='Laser window dot';emitter.add(dot);
  const core=tube(.14,.96,o.color);core.name='Laser core';emitter.add(core);
  const halo=tube(.32,.24,o.color);halo.name='Laser halo';emitter.add(halo);
  const glow=tube(.57,.08,o.color);glow.name='Laser outer glow';emitter.add(glow);
 }
 return {rig,emitters,plan,setNight(on){rig.visible=Boolean(on);}};
}
