import test from 'node:test';
import assert from 'node:assert/strict';
import {kingRoutes,kingPose,kingView,KING_HEIGHT} from '../public/king-routes.js';

test('Ten King sidewalk routes including the one-block Commercial St',()=>{
 const routes=kingRoutes();
 assert.equal(new Set(routes.map(r=>r.name)).size,10);
 assert.ok(Math.abs(KING_HEIGHT-1.7526)<1e-9);
 assert.deepEqual(routes.map(r=>r.fixed),[276,-486,-394,-566,191.5,-251.5,-354,348.5,-634,-731.5]);
 assert.deepEqual([routes[6].lo,routes[6].hi],[280,346]);
});
test('Two full round trips without jumps or lateral drift',()=>{
 for(const r of kingRoutes()){
  let last=r.start,direction=r.reverse?-1:1,turns=0;
  for(let t=0;t<4*((r.hi-r.lo)/r.speed+.65);t+=.1){
   const {x,z}=kingPose(r,t),s=r.ns?-z:x;
   assert.equal(r.ns?x:z,r.fixed);
   assert.ok(s>=r.lo-1e-8&&s<=r.hi+1e-8);
   assert.ok(Math.abs(s-last)<=r.speed*.1+1e-8);
   if((s-last)*direction< -1e-8){
    assert.ok(Math.abs(last-(direction>0?r.hi:r.lo))<1e-8);
    direction*=-1;turns++;
   }
   last=s;
  }
  assert.equal(turns,4);
 }
});
test('Foot height follows pavement and all views are reachable',()=>{
 const r=kingRoutes([[276,.07,-90,4,.2,10]])[0];
 assert.ok(Math.abs(kingPose(r,0).y-.17)<1e-8);
 assert.equal(kingPose(r,10).y,.05);
 for(let i=0;i<8;i++)assert.equal(kingView(i*Math.PI/4,0,0,5),i);
 assert.equal(kingView(0,0,4,0),8);
 assert.equal(kingView(0,0,-4,0),9);
});
