import {createFloorRobot,floorRobotBase} from './task21-floor-robot.js';
// Year One playable subset, retaining the original numbered character IDs.
export const PLAYER_AVATARS=Object.freeze([
 [2,'Blue Walker','Character 2 — Blue Walker'],[4,'Boy 1','Boy 1 /'],[5,'Girl 3','Girl 3 /'],[6,'Girl 4','Girl 4 /'],
 [7,'Girl 1','Girl 1 /'],[8,'Boy 2','Boy 2 /'],[9,'Girl 2','Girl 2 /'],[10,'Blue Boy One','Blue Boy One /'],
 [11,'Jedi Man','Jedi Man /'],[12,'Baby Number Three','Baby Number Three-'],[14,'King','King ·'],[18,'Blue Block Walker','']
].map(([id,name,prefix])=>Object.freeze({id,name,prefix})));
export const validAvatar=id=>PLAYER_AVATARS.some(a=>a.id===id);
export function createAvatarView(T,scene,sourceGroup,blockFactory,rearFactory){
 const root=new T.Group();root.visible=false;scene.add(root);
 let id=null,source=null,visual=null,robot=null,rear=null,phase=0,prev=null;
 const clear=()=>{if(visual)root.remove(visual);source=null;visual=null;prev=null;};
 function select(next){if(next!==id){id=next;clear();}}
 function tick({x,y,z,yaw,stance='stand',visible=true,camera,dt=0}){
  root.visible=false;if(robot)robot.visible=false;if(rear)rear.visible=false;if(visual)visual.visible=false;
  if(!visible||!validAvatar(id)){prev=null;return false;}
  // C is the floor stance, not the X seated stance. The selected avatar ID
  // stays unchanged, so standing, sitting or jumping restores that character.
  if(stance==='prone'){
   if(!robot){robot=createFloorRobot(T);root.add(robot);}
   const last=prev?.floor?prev:null;
   const travel=last?-(x-last.x)*Math.sin(yaw)-(z-last.z)*Math.cos(yaw):0;
   const turn=last?Math.atan2(Math.sin(yaw-last.yaw),Math.cos(yaw-last.yaw)):0;
   prev={x,z,yaw,floor:true};root.position.set(x,floorRobotBase(y),z);root.rotation.set(0,yaw,0);root.scale.setScalar(1);
   if(!rear&&rearFactory){rear=rearFactory();if(rear)root.add(rear);}
   // Local third-person floor view uses one centered camera-facing rear sprite;
   // guests and an unloaded/missing texture use physical 3D geometry.
   if(rear){rear.visible=true;robot.visible=false;}else{robot.userData.updateTracks(travel/robot.scale.z,turn);robot.visible=true;}
   root.visible=true;return true;
  }
  const def=PLAYER_AVATARS.find(a=>a.id===id);
  if(!visual){
   if(id===18){visual=blockFactory?.();if(visual)root.add(visual);}
   else{
    source=sourceGroup.children.find(m=>m.isMesh&&m.name.startsWith(def.prefix));
    if(source){visual=new T.Mesh(source.geometry,source.material);root.add(visual);}
   }
  }
  if(!visual)return false;visual.visible=true;
  const moving=prev&&!prev.floor&&Math.hypot(x-prev.x,z-prev.z)>.002;prev={x,z};
  if(moving)phase+=dt*9;
  root.position.set(x,y,z);
  root.rotation.set(0,yaw,0);
  if(source){
   const eye=new T.Vector3();camera.getWorldPosition(eye);
   const angle=Math.atan2(eye.x-x,eye.z-z);
   const frame=source.userData.playerFrame?.(angle-yaw,phase,moving);
   visual.geometry=frame?.geo??source.geometry;visual.material=frame?.mat??source.material;
   const h=frame?.height??Math.abs(source.scale.y);visual.scale.set((frame?.flip??1)*h,h,h);
   visual.geometry.computeBoundingBox();
   visual.position.set(0,-visual.geometry.boundingBox.min.y*h,0);
   root.rotation.y=angle;
  }else{
   visual.rotation.y=Math.PI;
   const wave=moving?Math.sin(phase):0;
   for(const [name,sign,amp] of [['RightLeg',1,.35],['LeftLeg',-1,.35],['RightArm',-1,.31],['LeftArm',1,.31]]){
    const part=visual.getObjectByName(name);if(part)part.rotation.x=wave*sign*amp;
   }
  }
  root.scale.set(1,1,1);
  if(stance==='sit')root.scale.y=.65;
  root.visible=true;return true;
 }
 return {root,select,tick,remove(){scene.remove(root);clear();if(robot){const geometry=new Set(),materials=new Set();robot.traverse(m=>{if(m.isMesh){geometry.add(m.geometry);materials.add(m.material);}});for(const g of geometry)g.dispose();for(const m of materials)m.dispose();root.remove(robot);robot=null;}if(rear){root.remove(rear);rear=null;}}};
}
