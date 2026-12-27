import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetPlan,trafficPose,advanceTraffic,WAYMO_WAYPOINTS,METRES_PER_MILE} from '../public/traffic.js';
import {nsRules,roadAtRow,allows} from '../public/road-rules.js';
import {STEP_X,STEP_Z,CITY_WIDTH,CITY_DEPTH,gateColliders,northSouth,eastWest} from '../public/layout.js';

test('forty autonomous cars, requested color mix, one shared route with approximately tenth-mile gaps',()=>{
 const cars=fleetPlan(),r=cars[0].route;
 assert.equal(cars.length,40);
 assert.equal(new Set(cars.map(c=>c.name)).size,40);
 assert.equal(cars[0].name,'Waymo 1');assert.equal(cars[1].name,'Waymo 2');
 assert.equal(cars.filter(c=>c.color==='#f4f4f1').length,20);
 assert.equal(cars.filter(c=>c.color==='#a7cde2').length,10);
 assert.equal(cars.filter(c=>c.color==='#a7e4cf').length,10);
 assert.ok(cars.every(c=>c.route===r&&c.speed===cars[0].speed&&c.speed>0));
 for(let i=0;i<cars.length;i++){
  const d=(cars[(i+1)%cars.length].distance-cars[i].distance+r.length)%r.length;
  assert.ok(Math.abs(d-r.length/40)<1e-8);
  assert.ok(Math.abs(d/METRES_PER_MILE-.1)<.002);
 }
});
test('ordered Powell/Bush circuit includes Stockton connector, every turn is left, and all directions are legal',()=>{
 const r=fleetPlan()[0].route;
 const actual=r.legs.map(l=>(l.axis==='ns'?northSouth[l.index]:eastWest[l.index])+' '+l.direction);
 assert.deepEqual(actual,['Bush St east','Kearny St north','Broadway west','Stockton St south','Jackson St east','Montgomery St north','Pacific Ave west','Powell St south','Clay St east','Grant Ave north','Washington St west','Powell St south','California St east','Montgomery St north','Sacramento St west','Powell St south','Bush St east','Kearny St north','Pine St west','Powell St south','Bush St east','Grant Ave north','Broadway west','Powell St south']);
 assert.deepEqual(WAYMO_WAYPOINTS[0],[1,1]);
 const left={north:'west',west:'south',south:'east',east:'north'};
 for(let i=0;i<r.legs.length;i++){const l=r.legs[i];assert.ok(allows(l.axis==='ns'?nsRules[l.index]:roadAtRow(l.index),l.direction));assert.equal(r.legs[(i+1)%r.legs.length].direction,left[l.direction]);}
});
test('entire route stays on paved roads and clears Dragon Gate pillars',()=>{
 const r=fleetPlan()[0].route;
 for(let d=0;d<r.length;d+=.4){
  const p=trafficPose(r,d);
  assert.ok(p.x>=0&&p.x<=CITY_WIDTH&&p.z<=0&&p.z>=-CITY_DEPTH);
  assert.ok(Math.min(Math.abs(p.x-Math.round(p.x/STEP_X)*STEP_X),Math.abs(p.z-Math.round(p.z/STEP_Z)*STEP_Z))<=5);
  for(const b of gateColliders())assert.ok(Math.abs(p.x-b.x)>=b.w/2+1||Math.abs(p.z-b.z)>=b.d/2+2.5);
 }
});
test('one complete lap preserves route spacing and physical clearance at self-crossings',()=>{
 const cars=fleetPlan(),r=cars[0].route,dt=.05,steps=Math.ceil(r.length/(cars[0].speed*dt));
 let min=Infinity;
 for(let i=0;i<steps;i++){
  const p=cars.map(c=>advanceTraffic(c,dt));
  for(let a=0;a<p.length;a++){
   const gap=(cars[(a+1)%cars.length].distance-cars[a].distance+r.length)%r.length;
   assert.ok(Math.abs(gap-r.length/cars.length)<1e-6);
   for(let b=a+1;b<p.length;b++)min=Math.min(min,Math.hypot(p[a].x-p[b].x,p[a].z-p[b].z));
  }
  assert.ok(p.every(q=>Math.abs(q.moved-.4)<1e-9&&Number.isFinite(q.yaw)));
 }
 assert.ok(min>=6.9,'Minimum physical clearance '+min);
});
test('wraps continuously at Powell/Bush without teleporting',()=>{
 const c=fleetPlan()[0];c.distance=c.route.length-.1;
 const before=trafficPose(c.route,c.distance),after=advanceTraffic(c,.05);
 assert.ok(Math.hypot(after.x-before.x,after.z-before.z)<=.4+1e-8);
 assert.ok(c.distance<1);
});
