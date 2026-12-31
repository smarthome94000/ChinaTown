import {CARPET_SURFACE_HEIGHT} from './park-vr-chess-table.js';
// Desktop avatar stances and a gravity-shaped, three-foot jump in world metres.
export const STANCE_KEYS=Object.freeze({KeyZ:'stand',KeyX:'sit',KeyC:'prone'});
export const RESERVED_PLAYER_KEYS=Object.freeze([...Object.keys(STANCE_KEYS),'Space']);
// Floor mode is movement-only. A nonwalking, nonstance key exits without
// firing its normal gameplay action; other stance keys are handled normally.
export const floorRobotActive=stance=>stance==='prone';
export function floorRobotExitKey(stance,code,keys){return floorRobotActive(stance)&&!RESERVED_PLAYER_KEYS.includes(code)&&![keys.forward,keys.back,keys.left,keys.right,keys.run].includes(code);}

export const EYE_HEIGHT=Object.freeze({stand:1.67,sit:.90,prone:.0254});
export const JUMP_HEIGHT=.9144, GRAVITY=9.81, JUMP_DURATION=2*Math.sqrt(2*JUMP_HEIGHT/GRAVITY);
export const jumpOffset=t=>{const progress=Math.max(0,Math.min(1,t/JUMP_DURATION));return JUMP_HEIGHT*4*progress*(1-progress);};
// Local positions and X rotations of the existing torso, head and two legs.
export const POSES=Object.freeze({
 stand:[[0,1.10,0,0],[0,1.75,0,0],[-.14,.36,0,0],[.14,.36,0,0]],
 sit:[[0,.57,0,0],[0,.98,0,0],[-.14,.14,-.25,Math.PI/2],[.14,.14,-.25,Math.PI/2]],
 prone:[[0,.24,0,Math.PI/2],[0,.20,-.65,0],[-.14,.13,.55,Math.PI/2],[.14,.13,.55,Math.PI/2]]
});
export function applyPlayerPose(player,stance){
 POSES[stance].forEach(([x,y,z,rx],i)=>{const limb=player.children[i];limb.position.set(x,y,z);limb.rotation.x=rx;});
}
export function floorForPlayer(x,z,sidewalks,park,deckLift,carpetOffset,carpetSpan){
 let y=0;
 for(const [cx,cy,cz,w,h,d,ry=0] of sidewalks){
  const dx=x-cx,dz=z-cz,c=Math.cos(ry),s=Math.sin(ry);
  if(Math.abs(dx*c-dz*s)<=w/2&&Math.abs(dx*s+dz*c)<=d/2)y=Math.max(y,cy+h/2);
 }
 if(Math.abs(x-park.x)<=park.width/2&&Math.abs(z-park.z)<=park.depth/2){
  y=Math.max(y,park.ground+deckLift);
  if(Math.abs(x-park.x)<=carpetSpan/2&&Math.abs(z-park.z-carpetOffset)<=carpetSpan/2)y=Math.max(y,park.ground+CARPET_SURFACE_HEIGHT);
 }
 return y;
}
