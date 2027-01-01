import test from 'node:test';
import assert from 'node:assert/strict';
import {kearnyClaySignalPlan,SIGNAL_POLE,SIGNAL_SETBACK,renderKearnyClaySignals} from '../public/task26-traffic-lights.js';
import {SIGN_HEIGHT,intersectionSigns} from '../public/street-signs.js';

test('Kearny and Clay only: three corners, four heads, southeast sign stays separate',()=>{
 const p=kearnyClaySignalPlan();
 assert.deepEqual(p.map(a=>[a.corner,a.heads.map(h=>h.facing)]),[['NE',['west','south']],['NW',['west']],['SW',['west']]]);
 assert.equal(p.flatMap(a=>a.heads).length,4);
 const sign=intersectionSigns(4,5).pole;
 assert.ok(sign.x>360&&sign.z>-400);
 assert.ok(p.every(a=>Math.hypot(a.x-sign.x,a.z-sign.z)>4));
});
test('pole centers are two feet inside both curb edges and match street-sign dimensions',()=>{
 for(const p of kearnyClaySignalPlan()){
  assert.ok(Math.abs(Math.abs(p.x-360)-8-SIGNAL_SETBACK)<1e-9);
  assert.ok(Math.abs(Math.abs(p.z+400)-4-SIGNAL_SETBACK)<1e-9);
 }
 assert.equal(SIGNAL_SETBACK,.6096);
 assert.deepEqual(SIGNAL_POLE,{height:SIGN_HEIGHT,topRadius:.095,bottomRadius:.12,color:'#26523f'});
});
test('signal faces point in the diagram directions and have one static aspect each',()=>{
 const heads=kearnyClaySignalPlan().flatMap(p=>p.heads);
 for(const h of heads){
  assert.ok(Math.abs(Math.sin(h.yaw)-(h.facing==='west'?-1:0))<1e-9);
  assert.ok(Math.abs(Math.cos(h.yaw)-(h.facing==='south'?1:0))<1e-9);
  assert.equal(h.aspect,h.facing==='west'?'red':'green');
 }
});
