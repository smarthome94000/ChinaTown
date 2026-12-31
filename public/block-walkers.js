import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {makeBlueSkin} from './blue-walker-skin.js';
import {AVATAR_NAMES,makeBlueWalkers,makeAdditionalWalkers,advanceBlockWalker} from './block-walker-routes.js';
const partNames=['Head','Torso','RightArm','LeftArm','RightLeg','LeftLeg'];
function makeBatches(T,scene,model,agents,materialOverride){
 const root=new T.Object3D(),part=new T.Object3D(),matrix=new T.Matrix4();
 const parts=partNames.map(name=>{
  const source=model.getObjectByName(name);
  if(!source?.isMesh)throw Error('Missing movable part '+name);
  const batch=new T.InstancedMesh(source.geometry,materialOverride??source.material,agents.length);
  batch.name='Block avatar '+agents[0].design+' '+name;
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage);batch.frustumCulled=false;scene.add(batch);
  return {name,batch,pivot:source.position.clone()};
 });
 return {update(){
  agents.forEach((a,i)=>{
   const wave=Math.sin(a.phase),swing=wave*.35;
   root.position.set(a.x,a.y+Math.max(0,.11*Math.abs(Math.sin(swing))-.66*(1-Math.cos(swing))),a.z);
   root.rotation.set(0,a.yaw,0);root.updateMatrix();
   for(const {name,batch,pivot} of parts){
    const angle=name==='RightLeg'?swing:name==='LeftLeg'?-swing:name==='RightArm'?-wave*.31:name==='LeftArm'?wave*.31:0;
    part.position.copy(pivot);part.rotation.set(angle,0,0);part.updateMatrix();matrix.multiplyMatrices(root.matrix,part.matrix);batch.setMatrixAt(i,matrix);
   }
  });
  for(const {batch} of parts)batch.instanceMatrix.needsUpdate=true;
 }};
}
export async function createBlockWalkers(T,scene){
 const blues=makeBlueWalkers(),others=makeAdditionalWalkers(),all=[...blues,...others],loader=new GLTFLoader(),models=new Map();
 await Promise.all(AVATAR_NAMES.map(async name=>{
  try{
   const gltf=await loader.loadAsync('./assets/block-avatars/models/'+name+'.glb');
   if(!partNames.every(n=>gltf.scene.getObjectByName(n)?.isMesh))throw Error('Invalid avatar parts');
   models.set(name,gltf.scene);
  }catch(e){console.warn('Block avatar unavailable: '+name,e);}
 }));
 const template=models.get('M01_Wei')??models.values().next().value;
 if(!template)throw Error('No block-avatar models loaded');
 const blueMaterial=new T.MeshStandardMaterial({map:makeBlueSkin(T),roughness:1,metalness:0});
 const batches=[makeBatches(T,scene,template,blues,blueMaterial)];
 for(const name of AVATAR_NAMES){
  const model=models.get(name);
  batches.push(makeBatches(T,scene,model??template,others.filter(a=>a.design===name),model?undefined:blueMaterial));
 }
 const update=(dt,controller)=>{for(const a of all){if(controller)controller.mutable(a,dt,advanceBlockWalker);else advanceBlockWalker(a,dt);}for(const b of batches)b.update();};
 update(0);return {update,blues,others,createBlueAvatar(){const group=new T.Group();for(const name of partNames){const source=template.getObjectByName(name);const mesh=new T.Mesh(source.geometry,blueMaterial);mesh.name=name;mesh.position.copy(source.position);group.add(mesh);}return group;}};
}

