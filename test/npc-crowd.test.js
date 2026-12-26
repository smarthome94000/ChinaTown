import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {npcStyle,npcParts,advanceNpc,createNpcCrowd} from '../public/npc-crowd.js';
test('24 outfit palettes and varied hair and skin',()=>{
 const styles=Array.from({length:90},(_,i)=>npcStyle(i));
 assert.equal(new Set(styles.map(s=>[s.top,s.bottom,s.kind].join('/'))).size,24);
 assert.equal(new Set(styles.map(s=>s.skin)).size,6);
 assert.ok(styles.some(s=>s.glasses));assert.ok(styles.some(s=>s.kind==='skirt'));
});
test('complete characters with animated limb groups and valid dimensions',()=>{
 for(let i=0;i<98;i++){
  const parts=npcParts(npcStyle(i));assert.ok(parts.length>=20);
  for(const j of ['armL','armR','legL','legR'])assert.ok(parts.filter(p=>p.joint===j).length>=3);
  for(const p of parts){assert.ok([p.w,p.h,p.d].every(n=>Number.isFinite(n)&&n>0));assert.ok(p.y>=0&&p.y<2);}
 }
});
test('walking routes maintain direction and wrap around map; clerks stationary',()=>{
 const p={x:11.5,z:-3,d:1,s:1,phase:0};advanceNpc(p,1,800);assert.equal(p.z,-2);assert.equal(p.y,0);
 advanceNpc(p,10,800);assert.equal(p.z,-795);
 p.d=-1;advanceNpc(p,10,800);assert.equal(p.z,6);
 p.z=-20;advanceNpc(p,0,800);assert.equal(p.y,.17);
 const clerk={role:'clerk',x:1,z:2,y:.15};advanceNpc(clerk,1,800);assert.deepEqual(clerk,{role:'clerk',x:1,z:2,y:.15});
});
test('98 NPCs render with two instanced batches and independent animation',()=>{
 const agents=Array.from({length:98},(_,i)=>({role:i<90?'pedestrian':'clerk',x:i*5,y:.17,z:-25,d:1,s:1,phase:i*.4}));
 const scene=new T.Scene(),crowd=createNpcCrowd(T,scene,agents);
 assert.equal(scene.children.length,2);assert.equal(crowd.descriptors.length,98);
 const mesh=crowd.batches.box, before=mesh.instanceMatrix.array.slice();
 assert.equal(mesh.instanceColor.count,mesh.count);assert.ok(before.every(Number.isFinite));
 for(const a of agents)advanceNpc(a,.1,800);crowd.update();
 assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
 assert.notDeepEqual(mesh.instanceMatrix.array,before);
 const clerk=crowd.descriptors[97],part=clerk.parts.find(p=>p.shape==='box'),offset=part.slot*16;
 assert.deepEqual(mesh.instanceMatrix.array.slice(offset,offset+16),before.slice(offset,offset+16));
});

test('every NPC has a male or female face with visible individual features',()=>{
 const styles=Array.from({length:90},(_,i)=>npcStyle(i)).concat(Array.from({length:8},(_,i)=>npcStyle(i,'clerk')));
 assert.deepEqual(new Set(styles.map(s=>s.gender)),new Set(['woman','man']));
 for(const s of styles){
  const parts=npcParts(s);
  for(const [feature,count] of [['eye',2],['pupil',2],['brow',2],['nose',1],['mouth',1],['ear',2]])assert.equal(parts.filter(p=>p.feature===feature).length,count);
  for(const p of parts.filter(p=>['pupil','mouth','nose'].includes(p.feature)))assert.ok(p.z-p.d/2<-.15);
  if(s.glasses)assert.ok(parts.filter(p=>p.feature==='glasses').length===8);
  assert.ok(parts.every(p=>p.rz===undefined||Number.isFinite(p.rz)));
 }
});
test('all NPCs have full sleeve and leg coverage with contrasting clothing colors',()=>{
 for(let i=0;i<98;i++){
  const s=npcStyle(i,i<90?'pedestrian':'clerk'),parts=npcParts(s);
  for(const joint of ['legL','legR']){
   const legs=parts.filter(p=>p.joint===joint);
   assert.ok(legs.every(p=>p.color!==s.skin));
   assert.ok(legs.some(p=>p.y+p.h/2>=.88));assert.ok(legs.some(p=>p.y-p.h/2<=.10));
  }
  for(const joint of ['armL','armR']){
   const limbs=parts.filter(p=>p.joint===joint);
   assert.equal(limbs.filter(p=>p.color===s.skin).length,1);
   assert.ok(limbs.some(p=>p.y>1&&p.y-p.h/2<.96&&p.color===s.top));
  }
 }
});
