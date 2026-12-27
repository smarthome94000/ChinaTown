import test from 'node:test';
import assert from 'node:assert/strict';
import {newCharacterRoster,advanceNewCharacter,BABY_HEIGHT,RIDER_BODY_HEIGHT,RIDER_PLATFORM_HEIGHT} from '../public/task21-new-characters.js';
test('20 independent new characters and correct street axes',()=>{
 const roster=newCharacterRoster();assert.equal(roster.length,20);assert.equal(roster.filter(a=>a.kind==='Black Rider').length,8);assert.equal(roster.filter(a=>a.kind==='Baby Number Three').length,12);
 assert.equal(roster.filter(a=>a.long).length,2);assert.equal(new Set(roster.filter(a=>!a.long).map(a=>a.route.name)).size,18);
 assert.equal(roster.filter(a=>a.long&&a.kind==='Black Rider').length,1);assert.equal(roster.filter(a=>a.long&&a.kind==='Baby Number Three').length,1);
 for(const a of roster){if(!a.long)assert.equal(a.route.ns,a.kind==='Black Rider');for(let i=0;i<100;i++){const p=advanceNewCharacter(a,i*100,.05);assert.ok([p.x,p.y,p.z,p.yaw].every(Number.isFinite));}}
 assert.ok(Math.abs(BABY_HEIGHT-.7112)<1e-9);assert.equal(RIDER_BODY_HEIGHT,69*.0254);assert.equal(RIDER_PLATFORM_HEIGHT,5*.0254);
});
