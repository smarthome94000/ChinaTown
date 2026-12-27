import test from 'node:test';
import assert from 'node:assert/strict';
import {task21Roster,advanceStreetWalkers} from '../public/task21-pedestrian-roster.js';
import {kingRoutes} from '../public/king-routes.js';
import {CITY_WIDTH,CITY_DEPTH} from '../public/layout.js';
test('one per street, six looks, opposite King, two round trips',()=>{
 const agents=task21Roster();
 assert.equal(agents.length,19);
 assert.equal(new Set(agents.map(a=>a.route.name)).size,19);
 assert.equal(new Set(agents.map(a=>a.design)).size,6);
 for(const a of agents){
  const r=a.route,k=kingRoutes().find(k=>k.name===r.name);
  if(k)assert.notEqual(k.fixed,r.fixed);
  let last=r.start,sign=r.reverse?-1:1,turns=0;
  for(let t=0;t<4*((r.hi-r.lo)/r.speed+.65);t+=.25){
   advanceStreetWalkers([a],t);
   assert.ok(a.x>0&&a.x<CITY_WIDTH&&a.z<0&&a.z>-CITY_DEPTH);
   assert.equal(r.ns?a.x:a.z,r.fixed);
   const s=r.ns?-a.z:a.x;
   assert.ok(Math.abs(s-last)<=r.speed*.25+1e-7);
   if(sign*(s-last)<-1e-7){turns++;sign*=-1;}
   last=s;
  }
  assert.equal(turns,4);
 }
});
