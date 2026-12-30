// Original procedural exterior of San Francisco's Transamerica Pyramid.
// Coordinates are in the city's existing metre-scale street grid.
export const PYRAMID=Object.freeze({row:5,col:5,x:485,z:-440,height:260,base:44.196,bodyTop:195.4,spireBase:12.192,plinth:0.23});
export const isPyramidLot=(row,col)=>row===PYRAMID.row&&col===PYRAMID.col;

export function buildTransamericaPyramid(T,scene,rect=()=>{}){
 const p=PYRAMID, root=new T.Group();root.name='Transamerica Pyramid';root.position.set(p.x,p.plinth,p.z);scene.add(root);
 const ivory=new T.MeshStandardMaterial({color:0xe1dfd3,roughness:.82});
 const pale=new T.MeshStandardMaterial({color:0xf3f1e6,roughness:.72});
 const glass=new T.MeshStandardMaterial({color:0x293a43,roughness:.38,metalness:.18});
 const lit=new T.MeshStandardMaterial({color:0x34444c,roughness:.4,emissive:0xffcc83,emissiveIntensity:0});
 const crown=new T.MeshStandardMaterial({color:0xf3eee0,roughness:.65,emissive:0xffe7b4,emissiveIntensity:0});
 const plaza=new T.MeshStandardMaterial({color:0xb3afa2,roughness:1});
 const add=(geo,mat,x,y,z)=>{const mesh=new T.Mesh(geo,mat);mesh.position.set(x,y,z);root.add(mesh);return mesh;};
 const box=(w,h,d,x,y,z,mat)=>add(new T.BoxGeometry(w,h,d),mat,x,y,z);
 const taper=(bottom,top,y0,y1,mat)=>{
  const m=add(new T.CylinderGeometry(top/Math.SQRT2,bottom/Math.SQRT2,y1-y0,4,1,false),mat,0,(y0+y1)/2,0);
  m.rotation.y=Math.PI/4;return m;
 };
 // Ground-floor plaza remains pedestrian-accessible; only the tower has collision.
 box(54,.045,49,3,.025,0,plaza);
 const podiumTop=17, podiumWidth=42;
 box(podiumWidth,podiumTop, podiumWidth,0,podiumTop/2,0,glass);
 // Pale ground-floor structural lattice, with a visible slanted brace at each bay.
 const beam=(a,b,width,mat)=>{
  const from=new T.Vector3(...a),to=new T.Vector3(...b),v=to.clone().sub(from),mid=from.clone().add(to).multiplyScalar(.5);
  const mesh=add(new T.BoxGeometry(width,v.length(),width),mat,mid.x,mid.y,mid.z);
  mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 };
 const faces=[[0,1],[1,0],[0,-1],[-1,0]];
 for(const [nx,nz] of faces){
  const at=(u,y,r)=>[nx*r+nz*u,y,nz*r-nx*u];
  for(let j=-3;j<=3;j++){
   const u=j*6;
   beam(at(u,0,21.35),at(u,17,22.1),.8,ivory);
   if(j<3){beam(at(u,0,21.35),at(u+6,17,22.1),.52,pale);}
  }
  beam(at(-21,4.2,21.45),at(21,4.2,21.45),.8,pale);
  beam(at(-22,16.9,22.2),at(22,16.9,22.2),.85,pale);
 }
 taper(p.base,p.spireBase,podiumTop,p.bodyTop,ivory);
 const slope=(p.base-p.spireBase)/2/(p.bodyTop-podiumTop);
 const half=y=>p.base/2-(y-podiumTop)*slope;
 // Flush, individually sized facade windows, instanced into just two draw calls.
 const darkMatrices=[],litMatrices=[],scratch=new T.Object3D();
 for(let f=0;f<faces.length;f++){
  const [nx,nz]=faces[f],right=new T.Vector3(nz,0,-nx),up=new T.Vector3(-nx*slope,1,-nz*slope).normalize(),normal=right.clone().cross(up).normalize();
  const q=new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(right,up,normal));
  for(let floor=0;floor<44;floor++){
   const y=podiumTop+(floor+.5)*(p.bodyTop-podiumTop)/44,r=half(y);
   const count=Math.max(3,Math.floor((2*r-2.6)/1.86));
   for(let j=0;j<count;j++){
    const u=(j-(count-1)/2)*1.86;
    scratch.position.set(nx*r+nz*u,y,nz*r-nx*u).addScaledVector(normal,.055);
    scratch.quaternion.copy(q);scratch.scale.set(1.42,2.08,1);scratch.updateMatrix();
    const warm=((floor*37+j*17+f*13)%11)<7;
    (warm?litMatrices:darkMatrices).push(scratch.matrix.clone());
   }
  }
 }
 const install=(name,mat,matrices)=>{
  const m=new T.InstancedMesh(new T.PlaneGeometry(1,1),mat,matrices.length);m.name=name;
  matrices.forEach((matrix,i)=>m.setMatrixAt(i,matrix));m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere();root.add(m);return m;
 };
 const windows=install('Pyramid windows',glass,darkMatrices),warmWindows=install('Pyramid illuminated windows',lit,litMatrices);
 // The distinctive opposing upper elevator/service wings.
 for(const sign of [-1,1]){
  const shape=new T.Shape();shape.moveTo(sign*half(111),111);shape.lineTo(sign*18,130);shape.lineTo(sign*18,171);shape.lineTo(sign*half(183),183);shape.lineTo(sign*half(111),111);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:6.2,bevelEnabled:false});
  add(geo,pale,0,0,-3.1);
  box(.20,34,2.1,sign*18.03,150,0,glass);
 }
 // The long, slender white spire and its luminous crown.
 taper(p.spireBase,1.219,p.bodyTop,p.height,pale);
 taper(1.65,1.219,p.height-2.7,p.height,crown);
 rect(p.x,p.z,p.base,p.base);
 return {root,windows,warmWindows,windowCount:darkMatrices.length+litMatrices.length,
  setNight(on){lit.emissiveIntensity=on?1.12:0;crown.emissiveIntensity=on?2.1:0;}
 };
}
