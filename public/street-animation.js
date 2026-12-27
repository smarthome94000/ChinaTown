// Each 224 x 320 frame has 310 visible pixels with five pixels of padding.
export const walkerHeight = design => (design.startsWith('Boy') ? 54 : 64)*.0254;

export async function createStreetAnimation(T,scene,agents,loader=new T.TextureLoader()){
 const materials=new Map(),eye=new T.Vector3();
 await Promise.all([...new Set(agents.map(a=>a.design))].map(async design=>{
  const id=design.toLowerCase().replace(' ','');
  const map=await loader.loadAsync(new URL('./walk/'+id+'.webp',import.meta.url).href);
  map.colorSpace=T.SRGBColorSpace;
  materials.set(design,new T.MeshBasicMaterial({map,alphaTest:.42,side:T.DoubleSide}));
 }));
 const frames=Array.from({length:12},(_,i)=>{
  const geo=new T.PlaneGeometry(224/310,1).translate(0,.5,0);
  const uv=geo.attributes.uv;
  for(let j=0;j<uv.count;j++){
   uv.setXY(j,(i%4+uv.getX(j))/4,(2-Math.floor(i/4)+(5+310*uv.getY(j))/320)/3);
  }
  return geo;
 });
 const actors=agents.map((a,index)=>{
  const mesh=new T.Mesh(frames[0],materials.get(a.design));
  mesh.name=a.design+' / '+a.route.name;
  scene.add(mesh);
  return {mesh,a,index,height:walkerHeight(a.design)};
 });
 return (time,camera)=>{
  camera.getWorldPosition(eye);
  for(const {mesh,a,index,height} of actors){
   const dx=eye.x-a.x,dz=eye.z-a.z,angle=Math.atan2(dx,dz);
   const relative=a.yaw+Math.PI-angle;
   const away=Math.cos(relative)<-.22;
   const step=Math.floor(time*a.route.speed/1.26/.12+index*3.71)%8;
   mesh.geometry=frames[away?8+Math.floor(step/2):step];
   mesh.position.set(a.x,a.y,a.z);
   mesh.rotation.y=angle;
   mesh.scale.set(Math.sin(relative)<0?-height:height,height,height);
  }
 };
}
