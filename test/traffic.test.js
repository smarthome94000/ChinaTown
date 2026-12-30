import test from 'node:test';
import assert from 'node:assert/strict';
import {fleetPlan,trafficPose,advanceTraffic,clearStart,WAYMO_WAYPOINTS,BLUE_WAYMO_WAYPOINTS,BLUE_WAYMO_COLOR,PINK_WAYMO_COLOR,PINK_WAYMO_ROUTE_1,PINK_WAYMO_ROUTE_2,waymoRoute,waymoRoad} from '../public/traffic.js';
import {nsRules,roadAtRow,allows} from '../public/road-rules.js';
import {STEP_X,STEP_Z,CITY_WIDTH,CITY_DEPTH,gateColliders,northSouth,eastWest} from '../public/layout.js';

test('48 autonomous cars retain color mix, route assignments and separated mid-block starts',()=>{
 const cars=fleetPlan(),original=cars[0].route,blue=cars.filter(c=>c.color===BLUE_WAYMO_COLOR),others=cars.slice(0,40).filter(c=>c.color!==BLUE_WAYMO_COLOR),r=blue[0].route;
 assert.equal(cars.length,48);assert.equal(new Set(cars.map(c=>c.name)).size,48);
 assert.equal(cars[0].name,'Waymo 1');assert.equal(cars[1].name,'Waymo 2');
 assert.equal(cars.filter(c=>c.color==='#f4f4f1').length,22);assert.equal(cars.filter(c=>c.color===PINK_WAYMO_COLOR).length,6);assert.equal(blue.length,10);assert.equal(cars.filter(c=>c.color==='#a7e4cf').length,10);
 assert.notEqual(original,r);assert.ok(others.every(c=>c.route===original));
 assert.ok(cars.every(c=>c.speed===cars[0].speed&&c.speed>0));assert.ok(blue.every(c=>c.route===r));
 const poses=cars.map(c=>trafficPose(c.route,c.distance));
 for(let i=0;i<poses.length;i++){assert.ok(clearStart(poses[i]));for(let j=0;j<i;j++)assert.ok(Math.hypot(poses[i].x-poses[j].x,poses[i].z-poses[j].z)>20);}
});
test('blue Waymos drive the exact two-loop Stockton/Broadway route with legal turns',()=>{
 const r=fleetPlan().find(c=>c.color===BLUE_WAYMO_COLOR).route;
 const actual=r.legs.map(l=>(l.axis==='ns'?northSouth[l.index]:eastWest[l.index])+' '+l.direction);
 assert.deepEqual(actual,['Stockton St south','Sacramento St west','Powell St south','Bush St east','Grant Ave north','Broadway west','Stockton St south','Sacramento St west','Powell St south','Bush St east','Kearny St north','Broadway west']);
 assert.deepEqual(BLUE_WAYMO_WAYPOINTS[0],[2,9]);
 assert.ok(Math.abs(r.length-3441.88355)<.01);
 for(const l of r.legs)assert.ok(allows(l.axis==='ns'?nsRules[l.index]:roadAtRow(l.index),l.direction));
});
test('ordered Powell/Bush circuit diverts Montgomery to Kearny, every turn is left, and all directions are legal',()=>{
 const r=fleetPlan()[0].route;
 const actual=r.legs.map(l=>(l.axis==='ns'?northSouth[l.index]:eastWest[l.index])+' '+l.direction);
 assert.deepEqual(actual,['Bush St east','Kearny St north','Broadway west','Stockton St south','Jackson St east','Kearny St north','Pacific Ave west','Powell St south','Clay St east','Grant Ave north','Washington St west','Powell St south','California St east','Kearny St north','Sacramento St west','Powell St south','Bush St east','Kearny St north','Pine St west','Powell St south','Bush St east','Grant Ave north','Broadway west','Powell St south']);
 assert.deepEqual(WAYMO_WAYPOINTS[0],[1,1]);
 assert.equal(r.legs.filter(l=>l.axis==='ns'&&l.index===4).length,4);
 assert.ok(!r.legs.some(l=>l.axis==='ns'&&l.index===5));
 const left={north:'west',west:'south',south:'east',east:'north'};
 for(let i=0;i<r.legs.length;i++){const l=r.legs[i];assert.ok(allows(l.axis==='ns'?nsRules[l.index]:roadAtRow(l.index),l.direction));assert.equal(r.legs[(i+1)%r.legs.length].direction,left[l.direction]);}
});
test('entire route stays on paved roads and clears Dragon Gate pillars',()=>{
 const all=fleetPlan();for(const r of [all[0].route,all.find(c=>c.color===BLUE_WAYMO_COLOR).route])for(let d=0;d<r.length;d+=.4){
  const p=trafficPose(r,d);
  assert.ok(p.x>=0&&p.x<=CITY_WIDTH&&p.z<=0&&p.z>=-CITY_DEPTH);
  assert.ok(Math.min(Math.abs(p.x-Math.round(p.x/STEP_X)*STEP_X),Math.abs(p.z-Math.round(p.z/STEP_Z)*STEP_Z))<=5);
  for(const b of gateColliders())assert.ok(Math.abs(p.x-b.x)>=b.w/2+1||Math.abs(p.z-b.z)>=b.d/2+2.5);
 }
});
test('free-flow route integration retains each distributed starting offset over full laps',()=>{
 const fleet=fleetPlan(),groups=[...new Set(fleet.map(c=>c.route))].map(r=>fleet.filter(c=>c.route===r));
 for(const cars of groups){
  const r=cars[0].route,dt=.05,steps=Math.ceil(r.length/(cars[0].speed*dt));
  const gaps=cars.map((c,i)=>(cars[(i+1)%cars.length].distance-c.distance+r.length)%r.length);
  // advanceTraffic is the unconstrained pose integrator. Physical collision clearance is tested through
  // createCrossingController in task26-crossings.test.js, including the full forty-car simulation.
  for(let i=0;i<steps;i++){
   const p=cars.map(c=>advanceTraffic(c,dt));
   for(let a=0;a<p.length;a++){
    const gap=(cars[(a+1)%cars.length].distance-cars[a].distance+r.length)%r.length;
    assert.ok(Math.abs(gap-gaps[a])<1e-6);

   }
   assert.ok(p.every(q=>Math.abs(q.moved-.4)<1e-9&&Number.isFinite(q.yaw)));
  }

 }
});
test('wraps continuously at Powell/Bush without teleporting',()=>{
 const fleet=fleetPlan();for(const c of [fleet[0],fleet.find(c=>c.color===BLUE_WAYMO_COLOR),fleet[40]]){c.distance=c.route.length-.1;
 const before=trafficPose(c.route,c.distance),after=advanceTraffic(c,.05);
 assert.ok(Math.hypot(after.x-before.x,after.z-before.z)<=.4+1e-8);
 assert.ok(c.distance<1);}
});


test('eight vehicles run only corrected Pink Route 1, while Route 2 remains reserved',()=>{
 const fleet=fleetPlan(),pink=fleet.slice(40),route=pink[0].route,reserved=waymoRoute(PINK_WAYMO_ROUTE_2);
 assert.equal(pink.length,8);assert.ok(pink.every(c=>c.route===route));
 assert.deepEqual(pink.map(c=>c.color),[PINK_WAYMO_COLOR,PINK_WAYMO_COLOR,PINK_WAYMO_COLOR,PINK_WAYMO_COLOR,'#f4f4f1','#f4f4f1',PINK_WAYMO_COLOR,PINK_WAYMO_COLOR]);
 assert.ok(pink.slice(0,6).every(c=>!c.wrap));assert.deepEqual(pink.slice(6).map(c=>c.wrap),['candy-festival','candy-festival']);
 const inner=['Kearny St north','Washington St west','Walter U Lum Place south','Clay St east','Kearny St north','Washington St west','Grant Ave north','Jackson St east','Montgomery St south','Sacramento St west'];
 const sequence=n=>['Bush St east',...Array.from({length:n},()=>inner).flat(),'Kearny St north','Washington St west','Stockton St south','Sacramento St west','Powell St south'];
 for(const [r,n] of [[route,3],[reserved,4]]){
  assert.deepEqual(r.legs.map(l=>l.name+' '+l.direction),sequence(n));
  for(const l of r.legs)assert.ok(allows(waymoRoad(l.axis,l.index),l.direction));
  for(let d=0;d<r.length;d+=.4){const p=trafficPose(r,d);assert.ok(p.x>=0&&p.x<=CITY_WIDTH&&p.z<=0&&p.z>=-CITY_DEPTH);
   assert.ok(Math.min(Math.abs(p.x-Math.round(p.x/STEP_X)*STEP_X),Math.abs(p.z-Math.round(p.z/STEP_Z)*STEP_Z),p.z<=-400&&p.z>=-480?Math.abs(p.x-304):Infinity)<=5);
   for(const b of gateColliders())assert.ok(Math.abs(p.x-b.x)>=b.w/2+1||Math.abs(p.z-b.z)>=b.d/2+2.5);
  }
 }
 assert.ok(reserved.length>route.length);assert.ok(fleet.every(c=>c.route.length!==reserved.length));
});
