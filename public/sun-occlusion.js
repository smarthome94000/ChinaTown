// Project 71. A camera-to-sun visibility test for the ray artwork, independent
// of GPU shadow maps (especially in VR). Static opaque geometry is indexed once.
const opaque=m=>!!m&&m.visible!==false&&!m.transparent&&m.opacity!==0;
function buildTree(T,objects){
 if(!objects.length)return null;
 const bounds=new T.Box3();for(const o of objects)bounds.union(o.bounds);
 if(objects.length<=8)return {bounds,objects};
 const span=bounds.getSize(new T.Vector3()),axis=span.x>=span.y&&span.x>=span.z?'x':span.y>=span.z?'y':'z';
 objects.sort((a,b)=>(a.bounds.min[axis]+a.bounds.max[axis])-(b.bounds.min[axis]+b.bounds.max[axis]));
 const mid=objects.length>>1;return {bounds,left:buildTree(T,objects.slice(0,mid)),right:buildTree(T,objects.slice(mid))};
}
export function createSunOcclusion(T,batches,scene){
 const objects=[],ray=new T.Ray(),localRay=new T.Ray(),point=new T.Vector3(),raycaster=new T.Raycaster();
 for(const items of batches.values())for(const [x,y,z,w,h,d,rotation=0] of items){
  if(y+h/2<=.25||Math.min(w,h,d)<=.015)continue;
  const c=Math.cos(rotation),s=Math.sin(rotation),rx=(Math.abs(c)*w+Math.abs(s)*d)/2,rz=(Math.abs(s)*w+Math.abs(c)*d)/2;
  objects.push({bounds:new T.Box3(new T.Vector3(x-rx,y-h/2,z-rz),new T.Vector3(x+rx,y+h/2,z+rz)),
   box:new T.Box3(new T.Vector3(-w/2,-h/2,-d/2),new T.Vector3(w/2,h/2,d/2)),x,y,z,c,s});
 }
 // Meshes authored separately (imported towers, roofs, furniture) retain actual
 // geometry intersection after a cheap bounding-box test; transparent glass
 // and batched signs/geometry are skipped.
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh||o.isInstancedMesh||!o.visible||![].concat(o.material).some(opaque))return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  const bounds=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
  if(bounds.isEmpty()||bounds.max.y<=.25)return;
  objects.push({bounds,mesh:o});
 });
 const tree=buildTree(T,objects);
 function hit(o){
  if(o.mesh){
   if(!o.mesh.visible)return false;
   const hits=raycaster.intersectObject(o.mesh,false);
   return hits.some(h=>opaque(Array.isArray(h.object.material)?h.object.material[h.face?.materialIndex??0]:h.object.material));
  }
  const dx=ray.origin.x-o.x,dz=ray.origin.z-o.z;
  localRay.origin.set(dx*o.c-dz*o.s,ray.origin.y-o.y,dx*o.s+dz*o.c);
  localRay.direction.set(ray.direction.x*o.c-ray.direction.z*o.s,ray.direction.y,ray.direction.x*o.s+ray.direction.z*o.c);
  return !!localRay.intersectBox(o.box,point)&&point.distanceTo(localRay.origin)>.025&&point.distanceTo(localRay.origin)<1600;
 }
 function scan(node){
  if(!node||!ray.intersectsBox(node.bounds))return false;
  if(node.objects)return node.objects.some(o=>ray.intersectsBox(o.bounds)&&hit(o));
  return scan(node.left)||scan(node.right);
 }
 return (eye,direction)=>{
  if(direction.y<-.018)return false;
  ray.set(eye,direction);raycaster.set(eye,direction);raycaster.near=.025;raycaster.far=1600;
  return scan(tree);
 };
}
