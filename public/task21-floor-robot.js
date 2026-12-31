// An original low-profile tracked exploration robot, using the user's second
// reference for broad mechanical proportions, not a scan or branded replica.
export const FLOOR_ROBOT_DIMENSIONS=Object.freeze({length:3*.0254,width:2*.0254,height:2*.0254,clearance:.25*.0254});
export const FLOOR_ROBOT_HEIGHT=FLOOR_ROBOT_DIMENSIONS.height;
// The human floor datum is zero, but the asphalt mesh ends at -5 cm.
// On roads only, place the bottom of the tracks exactly two inches above asphalt.
export const ROAD_SURFACE_Y=-.05;
export const FLOOR_ROBOT_ROAD_CLEARANCE=2*.0254;
export const floorRobotBase=y=>y===0?ROAD_SURFACE_Y+FLOOR_ROBOT_ROAD_CLEARANCE-FLOOR_ROBOT_DIMENSIONS.clearance:y;
// One approved transparent rear view. Crop only by UV coordinates, without altering the source image.
export function loadFloorRobotRear(T){
 return new T.TextureLoader().loadAsync(new URL('./task21/floor-robot-rear.png',import.meta.url).href).then(map=>{
  map.colorSpace=T.SRGBColorSpace;
  map.offset.set(114/1286,1-(49+1126)/1223);map.repeat.set(1058/1286,1126/1223);
  const sprite=new T.Sprite(new T.SpriteMaterial({map,transparent:true,alphaTest:.12,depthWrite:false,toneMapped:false}));
  sprite.name='Approved straight rear view';sprite.center.set(.5,0);
  sprite.position.set(0,FLOOR_ROBOT_DIMENSIONS.clearance,0);
  sprite.scale.set(FLOOR_ROBOT_DIMENSIONS.width,FLOOR_ROBOT_DIMENSIONS.height,1);
  return sprite;
 });
}
export function createFloorRobot(T){
 const group=new T.Group();group.name='Hidden floor-mode rover';
 const colors={shell:'#456bd6',trim:'#212d48',rubber:'#24272e',metal:'#bbc7d8',visor:'#0a2535',light:'#57f6ea',rear:'#ffb64a'};
 const material=(color,metalness=.1,roughness=.45)=>new T.MeshStandardMaterial({color,metalness,roughness});
 const mats={shell:material(colors.shell,.42,.30),trim:material(colors.trim,.35),rubber:material(colors.rubber,0,.9),metal:material(colors.metal,.65,.32),visor:material(colors.visor,.45,.16),light:new T.MeshStandardMaterial({color:colors.light,emissive:colors.light,emissiveIntensity:1.5}),rear:new T.MeshStandardMaterial({color:colors.rear,emissive:colors.rear,emissiveIntensity:.8})};
 function mesh(geo,mat,x,y,z,parent=group){const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);parent.add(obj);return obj;}
 function box(w,h,d,mat,x,y,z,parent=group){return mesh(new T.BoxGeometry(w,h,d),mat,x,y,z,parent);}
 function round(w,h,d,mat,x,y,z){const m=mesh(new T.SphereGeometry(1,24,16),mat,x,y,z);m.scale.set(w/2,h/2,d/2);return m;}
 function rod(a,b,r,mat){const v=new T.Vector3(...a),u=new T.Vector3(...b),d=u.clone().sub(v);const m=mesh(new T.CylinderGeometry(r,r,d.length(),12),mat,...v.clone().addScaledVector(d,.5).toArray());m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return m;}
 const wheels=[],treads=[];
 const radius=.045,half=.063,cy=.052,perimeter=4*half+2*Math.PI*radius;
 function path(distance){let d=((distance%perimeter)+perimeter)%perimeter;
  if(d<2*half)return {z:-half+d,y:cy+radius,a:0};
  d-=2*half;if(d<Math.PI*radius){const a=d/radius;return {z:half+radius*Math.sin(a),y:cy+radius*Math.cos(a),a};}
  d-=Math.PI*radius;if(d<2*half)return {z:half-d,y:cy-radius,a:Math.PI};
  d-=2*half;const a=d/radius;return {z:-half-radius*Math.sin(a),y:cy-radius*Math.cos(a),a:a+Math.PI};
 }
 box(.17,.065,.19,mats.trim,0,.061,.006);
 for(const side of [-1,1]){
  const x=side*.100;
  for(const z of [-half,half,0]){
   const r=z===0?.027:.040;
   const wheel=mesh(new T.CylinderGeometry(r,r,.045,24),mats.metal,x,cy,z);wheel.rotation.z=Math.PI/2;wheels.push({wheel,side});
   const hub=mesh(new T.CylinderGeometry(r*.48,r*.48,.048,12),mats.trim,x,cy,z);hub.rotation.z=Math.PI/2;
  }
  const belt=new T.Group();group.add(belt);
  for(let i=0;i<30;i++){const tread=box(.053,.010,.015,mats.rubber,x,0,0,belt);treads.push({tread,side,offset:i*perimeter/30});}
  // Separate angular protective rails, front tow points and small contrasting inserts.
  const points=[[side*.088,.16,.065],[side*.137,.139,.005],[side*.137,.097,-.083],[side*.125,.046,-.123]];
  for(let i=0;i<points.length-1;i++)rod(points[i],points[i+1],.010,mats.metal);
  box(.018,.034,.023,mats.metal,side*.125,.053,-.122);
 }
 round(.175,.155,.204,mats.shell,0,.145,.014);
 round(.155,.108,.077,mats.visor,0,.163,-.072);
 box(.104,.011,.008,mats.light,0,.166,-.109);
 box(.032,.012,.006,mats.light,0,.141,-.107);
 box(.066,.011,.083,mats.trim,0,.222,.020);
 // Two rear cooling slots and center marker make the rear view recognizable.
 for(let i=0;i<3;i++)box(.079,.005,.005,mats.trim,0,.108+i*.012,.108);
 box(.035,.007,.006,mats.rear,0,.151,.111);
 rod([-.12,.047,-.123],[.12,.047,-.123],.012,mats.metal);
 let left=0,right=0;
 group.userData.updateTracks=(distance=0,turn=0)=>{
  left+=distance-turn*.1;right+=distance+turn*.1;
  for(const {tread,side,offset} of treads){const p=path(offset+(side<0?left:right));tread.position.y=p.y;tread.position.z=p.z;tread.rotation.x=p.a;}
  for(const {wheel,side} of wheels)wheel.rotation.y=(side<0?left:right)/radius;
 };
 group.userData.updateTracks();
 // Normalize the physical world-space model to the user's exact dimensions.
 const bounds=new T.Box3().setFromObject(group),size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3()),d=FLOOR_ROBOT_DIMENSIONS;
 group.scale.set(d.width/size.x,d.height/size.y,d.length/size.z);
 group.position.set(-center.x*group.scale.x,d.clearance-bounds.min.y*group.scale.y,-center.z*group.scale.z);
 return group;
}
