import {kingRoutes,randomSidewalkRoute,kingPose,kingView,KING_HEIGHT} from './king-routes.js';

// Visible bounds in the 1536 x 1024 transparent sheet, clockwise from front.
const bounds=[[94,20,174,474],[404,22,155,473],[655,22,227,471],[986,21,152,472],
 [1273,20,179,475],[98,530,152,472],[355,530,235,468],[686,529,161,472],
 [961,603,203,364],[1261,560,205,427]];

export async function createKings(T,scene,sidewalks){
 const map=await new T.TextureLoader().loadAsync(new URL('./king.webp',import.meta.url).href);
 map.colorSpace=T.SRGBColorSpace;
 const material=new T.MeshBasicMaterial({map,alphaTest:.38,side:T.DoubleSide});
 const frames=bounds.map(([x,y,w,h],index)=>{
  const height=index<8?KING_HEIGHT:1.05;
  const geometry=new T.PlaneGeometry(height*w/h,height);
  const uv=geometry.attributes.uv;
  for(let i=0;i<uv.count;i++){
   // The sheet contains two left profiles. Reflect the first for rightward travel.
   const u=index===2?1-uv.getX(i):uv.getX(i);
   uv.setXY(i,(x+u*w)/1536,1-(y+(1-uv.getY(i))*h)/1024);
  }
  return geometry;
 });
 const walkers=kingRoutes(sidewalks).map(r=>randomSidewalkRoute(r,sidewalks)).map(route=>{
  const mesh=new T.Mesh(frames[0],material);
  mesh.name='King · '+route.name;
  mesh.userData.playerFrame=(relative)=>({geo:frames[(Math.round((relative-Math.PI)*4/Math.PI)+16)%8],height:1});
  scene.add(mesh);
  return {route,mesh};
 });
 const eye=new T.Vector3();
 let elapsed=0;
 return (dt,camera,controller)=>{
  elapsed+=dt;
  camera.getWorldPosition(eye);
  for(const agent of walkers){
   const {mesh,route}=agent;
   const {x,y,z,yaw}=controller?controller.clock(agent,dt,t=>kingPose(route,t)):kingPose(route,elapsed);
   const center=y+KING_HEIGHT/2,dx=eye.x-x,dz=eye.z-z;
   const frame=kingView(yaw,dx,eye.y-center,dz);
   mesh.geometry=frames[frame];
   mesh.position.set(x,center,z);
   if(frame<8)mesh.rotation.set(0,Math.atan2(dx,dz),0,'YXZ');
   else mesh.rotation.set(frame===8?-Math.PI/2:Math.PI/2,yaw+Math.PI,0,'YXZ');
  }
 };
}


