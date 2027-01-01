// Task 40: refined Black Boy, loaded only in browser. No vendor imports at
// module evaluation time; guest-online.mjs can continue to import avatar IDs.
export const BLACK_AVATAR_ID=40;
export const DEFAULT_AVATAR_ID=BLACK_AVATAR_ID;
let assetPromise;
function loadAsset(){
 if(!assetPromise){
  assetPromise=Promise.all([
   import('./vendor/loaders/GLTFLoader.js'),
   import('./vendor/utils/SkeletonUtils.js')
  ]).then(async ([{GLTFLoader},{clone}])=>{
   const gltf=await new GLTFLoader().loadAsync(new URL('./assets/task40-avatars/BlackBoy_Refined.glb',import.meta.url).href);
   return {gltf,clone};
  }).catch(e=>{assetPromise=null;throw e;});
 }
 return assetPromise;
}
export function motionState(speed,previous='Idle',stance='stand'){
 if(stance==='sit')return 'Idle';
 // Hysteresis keeps tiny remote position jitter from triggering footsteps.
 if(previous==='Run'&&speed>=4.6)return 'Run';
 if(speed>=5.2)return 'Run';
 if(previous==='Walk'&&speed>=.12)return 'Walk';
 return speed>=.22?'Walk':'Idle';
}
export async function createBlackAvatar(T){
 const {gltf,clone}=await loadAsset();
 // SkeletonUtils clones each skeleton, so multiple online guests can animate
 // independently while sharing the immutable geometry/material resources.
 const model=clone(gltf.scene);model.rotation.y=Math.PI;
 const mixer=new T.AnimationMixer(model),actions=new Map();
 for(const clip of gltf.animations)actions.set(clip.name,mixer.clipAction(clip));
 let current=null,state='Idle',pace=0;
 function tick(speed,dt,stance='stand'){
  dt=Math.min(.1,Math.max(0,Number.isFinite(dt)?dt:0));
  speed=Number.isFinite(speed)?Math.max(0,Math.min(9,speed)):0;
  pace+=(speed-pace)*(1-Math.exp(-12*dt));
  const desired=motionState(pace,state,stance);
  if(desired!==state||!current){
   const next=actions.get(desired)||actions.get('Idle');
   if(next&&next!==current){next.reset().setEffectiveWeight(1).fadeIn(.16).play();current?.fadeOut(.16);current=next;}
   state=desired;
  }
  if(current)current.setEffectiveTimeScale(state==='Walk'?Math.max(.65,Math.min(1.5,pace/3.7)):state==='Run'?Math.max(.8,Math.min(1.55,pace/7)):1);
  mixer.update(dt);
 }
 function dispose(){
  mixer.stopAllAction();mixer.uncacheRoot(model);
  // Only clone-owned skeleton GPU textures may be disposed here.
  const skeletons=new Set();model.traverse(o=>{if(o.isSkinnedMesh&&o.skeleton)skeletons.add(o.skeleton);});
  for(const skeleton of skeletons)skeleton.dispose?.();
 }
 return {model,tick,dispose};
}
