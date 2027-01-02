import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {DAY_LENGTH_SECONDS,timeAt,formatClock,isNight,effectiveTime,nextMode,sampleTime,solarDirection,DAY_VARIATION_SECONDS,createOrbitClock,skyTiltAt,starOrientation,createDayNight,celestialTilt,CELESTIAL_SIZE_MULTIPLIER,NEW_YEAR_MOON_SCALE,AUTO_START_TIME,sampleRealTime} from '../public/day-night-cycle.js';
test('nominal two-hour time helper preserves clock formatting',()=>{assert.equal(DAY_LENGTH_SECONDS,7200);assert.equal(AUTO_START_TIME,0);assert.equal(formatClock(timeAt(0)),'00:00');assert.equal(formatClock(timeAt(1800)),'06:00');assert.equal(formatClock(timeAt(3600)),'12:00');assert.equal(formatClock(timeAt(5400)),'18:00');assert.equal(formatClock(timeAt(7200)),'00:00');});
test('night and manual overrides are consistent',()=>{assert.equal(isNight(.25),false);assert.equal(isNight(.75),true);assert.equal(isNight(0),true);assert.equal(nextMode('auto'),'day');assert.equal(nextMode('day'),'night');assert.equal(nextMode('night'),'real');assert.equal(nextMode('real'),'auto');assert.equal(effectiveTime('night',1800),0);assert.equal(effectiveTime('day',7200),.5);});
test('lighting interpolates continuously at midnight',()=>{const a=sampleTime(1-1e-8),b=sampleTime(0);assert.ok(Math.abs(a.ambient-b.ambient)<1e-5);assert.ok(Math.abs(a.exposure-b.exposure)<1e-5);assert.ok(sampleTime(.5).direct>sampleTime(0).direct);assert.equal(sampleTime(.5).lamps,0);assert.equal(sampleTime(0).lamps,1);});
test('northeast tilted solar arc rises southeast, culminates northeast and sets northwest',()=>{const dawn=solarDirection(.25),noon=solarDirection(.5),dusk=solarDirection(.75),midnight=solarDirection(0);assert.ok(dawn.x>.7&&dawn.z>.7);assert.ok(noon.x>0&&noon.z<0&&noon.y>.8);assert.ok(dusk.x<-.7&&dusk.z<-.7);assert.ok(midnight.y<-.8);});
test('every full orbit has a random duration between 120 and 134 minutes, with continuous phase',()=>{assert.equal(DAY_VARIATION_SECONDS,840);let i=0;const r=createOrbitClock(()=>[0,.5,.999][i++%3]);assert.equal(r.sample(0).period,7200);assert.ok(Math.abs(r.sample(7199.999).time-1)<1e-5);const next=r.sample(7200);assert.equal(next.time,0);assert.equal(next.period,7620);assert.equal(next.turn,1);assert.equal(r.sample(14820).turn,2);assert.ok(r.sample(14820).period<=8040);});
test('sun and moon remain antipodal and the northeast tilt smoothly alternates over eight degrees',()=>{const deg=180/Math.PI;assert.ok(Math.abs(skyTiltAt(0)*deg-26)<1e-10);assert.ok(Math.abs(skyTiltAt(7200)*deg-34)<1e-10);assert.ok(Math.abs(skyTiltAt(14400)*deg-26)<1e-10);for(let i=0;i<100;i++){const tilt=skyTiltAt(i*150),a=solarDirection(i/100,tilt),b=solarDirection(i/100+.5,tilt);assert.ok(Math.abs(Math.hypot(a.x,a.y,a.z)-1)<1e-12);assert.ok(Math.hypot(a.x+b.x,a.y+b.y,a.z+b.z)<1e-12);}});

test('forced night keeps stars and separated Milky Way rotating while holding the night lighting',()=>{const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,5,3000);const renderer={toneMappingExposure:1},hemi=new T.HemisphereLight(),sun=new T.DirectionalLight(),gateGlow=new T.MeshStandardMaterial(),camera=new T.PerspectiveCamera(),focus=new T.Vector3();const cycle=createDayNight(T,scene,renderer,hemi,sun,gateGlow,[],[],()=>{});assert.equal(cycle.cycle(),'day');assert.equal(cycle.cycle(),'night');const now=performance.now(),a=cycle.update(now,camera,focus),stars=scene.getObjectByName('Task 36 rotating star field'),galaxy=scene.getObjectByName('Task 36 Milky Way panorama');assert.equal(a.time,0);assert.ok(stars.visible&&galaxy.visible);const before=stars.quaternion.clone(),galaxyBefore=galaxy.quaternion.clone(),light=sun.position.clone();const b=cycle.update(now+60000,camera,focus);assert.equal(b.time,0);assert.ok(stars.quaternion.angleTo(before)>.04);assert.ok(galaxy.quaternion.angleTo(galaxyBefore)>.04);assert.ok(sun.position.distanceTo(light)<1e-9);const after=stars.quaternion.clone();cycle.cycle();cycle.cycle();cycle.update(now+60000,camera,focus);assert.ok(stars.quaternion.angleTo(after)<1e-6);});

function skyTestHarness(){
 const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,5,3000);
 const camera=new T.PerspectiveCamera(65,16/9,.1,6000),focus=new T.Vector3();
 const cycle=createDayNight(T,scene,{toneMappingExposure:1},new T.HemisphereLight(),new T.DirectionalLight(),new T.MeshStandardMaterial(),[],[],()=>{});
 const stars=scene.getObjectByName('Task 36 rotating star field'),galaxy=scene.getObjectByName('Task 36 Milky Way panorama');
 const time=performance.now();
 const frame=offset=>{const state=cycle.update(time+offset,camera,focus);scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);return state;};
 const night=()=>{while(cycle.mode!=='night')cycle.cycle();};
 const projected=()=>{const coords=stars.geometry.attributes.position,p=new T.Vector3();return Array.from({length:coords.count},(_,i)=>p.fromBufferAttribute(coords,i).applyMatrix4(stars.matrixWorld).project(camera).clone());};
 const checkMotion=(offset)=>{
  assert.equal(frame(offset).time,0);const before=projected(),q=stars.getWorldQuaternion(new T.Quaternion());
  assert.equal(frame(offset+60000).time,0);const after=projected();
  assert.ok(stars.getWorldQuaternion(new T.Quaternion()).angleTo(q)>.04,'world rotation must advance after one minute');
  const moon=scene.getObjectByName('Task 36 moon');const pole=new T.Vector3(-.88,.22,.42).normalize().applyQuaternion(galaxy.quaternion);assert.ok(Math.abs(pole.dot(moon.position.clone().normalize()))>.90,'Milky Way band must stay away from the Moon');
  const visible=before.map((v,i)=>({v,w:after[i]})).filter(({v,w})=>Math.abs(v.x)<.8&&Math.abs(v.y)<.8&&v.z>-1&&v.z<1&&Math.abs(w.x)<1&&Math.abs(w.y)<1&&w.z>-1&&w.z<1);
  assert.ok(visible.length>0,'camera must see stars');
  assert.ok(visible.some(({v,w})=>Math.hypot(v.x-w.x,v.y-w.y)>.015),'a visible star must move in the projected camera image');
 };
 return {camera,focus,cycle,frame,night,checkMotion};
}
test('first-person Night mode continues visible projected motion after three separate mode cycles',()=>{
 const h=skyTestHarness();h.camera.position.set(150,1.7,-100);h.camera.lookAt(150,9,-150);h.focus.set(150,0,-100);
 for(let i=0;i<3;i++){h.night();h.checkMotion(i*180000);assert.equal(h.cycle.cycle(),'real');assert.equal(h.cycle.cycle(),'auto');h.frame(i*180000+70000);assert.equal(h.cycle.cycle(),'day');h.frame(i*180000+80000);}
});
test('city view Night mode remains visibly animated after three separate mode cycles',()=>{
 const h=skyTestHarness();h.camera.position.set(200,500,300);h.camera.lookAt(0,0,0);
 for(let i=0;i<3;i++){h.night();h.checkMotion(i*180000);assert.equal(h.cycle.cycle(),'real');assert.equal(h.cycle.cycle(),'auto');h.frame(i*180000+70000);assert.equal(h.cycle.cycle(),'day');h.frame(i*180000+80000);}
});
test('switching between City View and First Person repeatedly never stops the night stars',()=>{
 const h=skyTestHarness();h.night();
 for(let i=0;i<3;i++){if(i%2===0){h.camera.position.set(200,500,300);h.camera.lookAt(0,0,0);h.focus.set(0,0,0);}else{h.camera.position.set(150,1.7,-100);h.camera.lookAt(150,9,-150);h.focus.set(150,0,-100);}h.checkMotion(i*120000);}
});

test('sun and moon continue moving opposite each other under both manual lighting modes and appear in aerial view',()=>{const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,5,3000);const camera=new T.PerspectiveCamera(65,16/9,.1,6000),focus=new T.Vector3(),light=new T.DirectionalLight();const cycle=createDayNight(T,scene,{toneMappingExposure:1},new T.HemisphereLight(),light,new T.MeshStandardMaterial(),[],[],()=>{});const sun=scene.getObjectByName('Task 36 sun'),moon=scene.getObjectByName('Task 36 moon');assert.ok(sun.isSprite&&moon.isSprite);assert.equal(sun.scale.x,56*CELESTIAL_SIZE_MULTIPLIER);assert.equal(NEW_YEAR_MOON_SCALE,6);assert.equal(moon.scale.x,18*CELESTIAL_SIZE_MULTIPLIER*NEW_YEAR_MOON_SCALE);assert.equal(sun.scale.x,sun.scale.y);assert.equal(moon.scale.x,moon.scale.y);assert.ok(sun.material.transparent&&moon.material.transparent);const start=performance.now();for(const [i,mode] of ['day','night'].entries()){assert.equal(cycle.cycle(),mode);const b=cycle.update(start+i*120000,camera,focus,{cityView:true});const p=sun.position.clone(),q=moon.position.clone(),lightBefore=light.position.clone();assert.ok(sun.visible&&moon.visible);assert.ok(p.clone().add(q).length()<1e-8);const next=cycle.update(start+(i*120000)+60000,camera,focus,{cityView:true});assert.equal(b.time,next.time);assert.ok(next.skyAngleDegrees>b.skyAngleDegrees);assert.ok(sun.position.distanceTo(p)>50&&moon.position.distanceTo(q)>50);assert.ok(sun.position.clone().add(moon.position).length()<1e-8);assert.ok(light.position.distanceTo(lightBefore)<1e-9);}});

test('manual Night enters with Moon directly overhead, automatic midnight reaches zenith, galaxy band stays separated',()=>{
 const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,5,3000);
 const camera=new T.PerspectiveCamera(),focus=new T.Vector3(),cycle=createDayNight(T,scene,{toneMappingExposure:1},new T.HemisphereLight(),new T.DirectionalLight(),new T.MeshStandardMaterial(),[],[],()=>{});
 const moon=scene.getObjectByName('Task 36 moon'),galaxy=scene.getObjectByName('Task 36 Milky Way panorama');
 const now=performance.now();for(let i=0;i<3;i++){while(cycle.mode!=='night')cycle.cycle();cycle.update(now+i*240000,camera,focus);assert.ok(moon.visible);assert.ok(moon.position.distanceTo(new T.Vector3(0,1600,0))<1e-7);const pole=new T.Vector3(-.88,.22,.42).normalize().applyQuaternion(galaxy.quaternion);assert.ok(Math.abs(pole.dot(moon.position.clone().normalize()))>.90);cycle.update(now+i*240000+60000,camera,focus);assert.ok(moon.position.x!==0);cycle.cycle();}
 const auto=solarDirection(0,celestialTilt(0,Math.PI/6));assert.ok(Math.abs(auto.y+1)<1e-12);assert.ok(Math.abs(celestialTilt(.5,Math.PI/6))<1e-12);
});

test('new game starts in Auto at midnight and progresses to daylight and repeats continuously',()=>{
 const r=createOrbitClock(()=>0);for(const [elapsed,expected,night] of [[0,'00:00',true],[1800,'06:00',false],[3600,'12:00',false],[5400,'18:00',true],[7200,'00:00',true],[9000,'06:00',false]]){const state=r.sample(elapsed);assert.equal(formatClock(state.time),expected);assert.equal(isNight(state.time),night);}
 const noon=solarDirection(.5,celestialTilt(.5,Math.PI/6));assert.ok(Math.abs(noon.y-1)<1e-12);assert.ok(Math.hypot(noon.x,noon.z)<1e-12);
});
test('new game is Auto Night and repeated manual Day entries start with the Sun overhead',()=>{
 const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,5,3000);
 const camera=new T.PerspectiveCamera(),focus=new T.Vector3(),light=new T.DirectionalLight(),cycle=createDayNight(T,scene,{toneMappingExposure:1},new T.HemisphereLight(),light,new T.MeshStandardMaterial(),[],[],()=>{});
 const sun=scene.getObjectByName('Task 36 sun'),moon=scene.getObjectByName('Task 36 moon'),now=performance.now(),start=cycle.update(now,camera,focus);assert.equal(start.mode,'auto');assert.equal(start.night,true);assert.ok(start.time<.001);assert.ok(moon.visible&&moon.position.y>1599);
 for(let i=0;i<3;i++){const time=now+i*240000;while(cycle.mode!=='day')cycle.cycle();const state=cycle.update(time,camera,focus);assert.equal(state.time,.5);assert.equal(state.night,false);assert.ok(sun.visible);assert.ok(sun.position.distanceTo(new T.Vector3(0,1600,0))<1e-7);assert.ok(light.position.distanceTo(new T.Vector3(0,360,0))<1e-7);cycle.update(time+60000,camera,focus);assert.ok(sun.position.distanceTo(new T.Vector3(0,1600,0))>50);cycle.cycle();cycle.cycle();}
});


test('Real Time uses the San Francisco clock and daylight saving time independently of the host',()=>{
 const winter=sampleRealTime(Date.parse('2026-12-31T07:53:00Z'));assert.equal(winter.clock,'23:53');assert.ok(winter.night&&winter.direction.y<0);
 const summer=sampleRealTime(Date.parse('2026-07-01T19:00:00Z'));assert.equal(summer.clock,'12:00');assert.ok(!summer.night&&summer.direction.y>.8);
 assert.equal(sampleRealTime(Date.parse('2026-03-08T09:59:00Z')).clock,'01:59');
 assert.equal(sampleRealTime(Date.parse('2026-03-08T10:00:00Z')).clock,'03:00');
 const winterMorning=sampleRealTime(Date.parse('2026-12-30T14:30:00Z'));assert.equal(winterMorning.clock,'06:30');assert.ok(winterMorning.night);
 const summerMorning=sampleRealTime(Date.parse('2026-07-01T13:30:00Z'));assert.equal(summerMorning.clock,'06:30');assert.ok(!summerMorning.night);
});
test('fourth mode switches the same lighting callback, sky and clock at one real hour per hour',()=>{
 const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,5,3000);
 const camera=new T.PerspectiveCamera(),focus=new T.Vector3(),transitions=[];
 const cycle=createDayNight(T,scene,{toneMappingExposure:1},new T.HemisphereLight(),new T.DirectionalLight(),new T.MeshStandardMaterial(),[],[],on=>transitions.push(on));
 assert.equal(cycle.cycle(),'day');assert.equal(cycle.cycle(),'night');assert.equal(cycle.cycle(),'real');
 const now=performance.now(),base=Date.parse('2026-12-30T20:00:00Z');
 let state=cycle.update(now,camera,focus,{wallTime:base});assert.equal(state.label,'Real Time · 12:00');assert.equal(state.night,false);
 const a=scene.getObjectByName('Task 36 sun').position.clone();
 state=cycle.update(now+3600000,camera,focus,{wallTime:base+3600000});assert.equal(state.label,'Real Time · 13:00');assert.ok(Math.abs(state.time-13/24)<1e-10);assert.ok(a.distanceTo(scene.getObjectByName('Task 36 sun').position)>100);
 state=cycle.update(now+43200000,camera,focus,{wallTime:base+43200000});assert.equal(state.label,'Real Time · 00:00');assert.equal(state.night,true);assert.deepEqual(transitions,[false,true]);
 assert.equal(cycle.cycle(),'auto');
});

test('weather removes outer sun rays, retains its core and leaves lighting and moon untouched',()=>{
 const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,5,3000);
 const camera=new T.PerspectiveCamera(),focus=new T.Vector3(),light=new T.DirectionalLight();
 const cycle=createDayNight(T,scene,{toneMappingExposure:1},new T.HemisphereLight(),light,new T.MeshStandardMaterial(),[],[],()=>{});
 cycle.setMode('day');const now=performance.now(),sun=scene.getObjectByName('Task 36 sun'),moon=scene.getObjectByName('Task 36 moon');
 cycle.update(now,camera,focus,{cityView:true,sunArtworkOpacity:1,sunRaysVisible:true});assert.ok(sun.visible&&moon.visible);assert.equal(sun.material.alphaMap,null);const intensity=light.intensity,moonOpacity=moon.material.opacity;
 cycle.update(now,camera,focus,{cityView:true,sunArtworkOpacity:.5,sunRaysVisible:false});assert.equal(sun.visible,true);assert.equal(sun.material.opacity,.5);assert.equal(moon.visible,true);assert.equal(moon.material.opacity,moonOpacity);assert.equal(light.intensity,intensity);
 const mask=sun.material.alphaMap.image;assert.equal(mask.data[4*(64*128+64)+1],255);assert.equal(mask.data[4*(64*128+4)+1],0);assert.equal(mask.data[1],0);
 cycle.update(now,camera,focus,{sunArtworkOpacity:1,sunRaysVisible:true});assert.ok(sun.visible);assert.equal(sun.material.opacity,1);assert.equal(sun.material.alphaMap,null);
});

test('clear weather still suppresses rays behind an opaque object; removing the occlusion restores them',()=>{
 const scene=new T.Scene();scene.background=new T.Color();scene.fog=new T.Fog(0,5,3000);
 const camera=new T.PerspectiveCamera(),focus=new T.Vector3(),light=new T.DirectionalLight(),cycle=createDayNight(T,scene,{toneMappingExposure:1},new T.HemisphereLight(),light,new T.MeshStandardMaterial(),[],[],()=>{});
 cycle.setMode('day');const now=performance.now(),sun=scene.getObjectByName('Task 36 sun');
 cycle.update(now,camera,focus,{sunRaysVisible:true,sunOcclusion:()=>true});assert.ok(sun.material.alphaMap);assert.ok(sun.visible);
 cycle.update(now,camera,focus,{sunRaysVisible:true,sunOcclusion:()=>false});assert.equal(sun.material.alphaMap,null);
});

test('daytime graphics trial strengthens sunlight contrast without changing night keyframes',()=>{
 const noon=sampleTime(.5);
 assert.equal(noon.ambient,1.45);assert.equal(noon.direct,3.1);assert.equal(noon.exposure,1.12);
 assert.ok(noon.direct/noon.ambient>2);assert.equal(noon.lamps,0);
 for(const t of [0,.2,.75,.8,1]){const s=sampleTime(t);assert.ok(s.night);assert.equal(s.lamps,t===.75?.65:1);}
 assert.equal(sampleTime(0).ambient,.65);assert.equal(sampleTime(0).direct,.22);assert.equal(sampleTime(0).exposure,1);
});
