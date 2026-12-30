import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createWorldMedia,createWorldTVPublisher,worldYoutubeURL} from '../public/world-media.js';
import {syncCommand} from '../public/waymo-tv.js';
test('World media selects one source and mirrors original local texture and timeline',()=>{
 const bus=createWorldMedia(),park=createWorldTVPublisher('Park',bus),shop=createWorldTVPublisher('Shop',bus);
 const texture={},video={currentTime:37,paused:false};park.local(texture,video);
 assert.equal(bus.current.texture,texture);assert.equal(bus.current.video,video);
 shop.local({},{});park.clear();assert.equal(bus.current.name,'Shop');
 shop.clear();assert.equal(bus.current,null);
});
test('Official YouTube embed permits API synchronization and preserves parameters',()=>{
 const u=new URL(worldYoutubeURL('https://www.youtube-nocookie.com/embed/abcdefghijk?autoplay=1','https://chinatown-c01.onrender.com'));
 assert.equal(u.searchParams.get('enablejsapi'),'1');assert.equal(u.searchParams.get('autoplay'),'1');assert.equal(u.searchParams.get('origin'),'https://chinatown-c01.onrender.com');
 assert.deepEqual(syncCommand({time:55,state:1},{time:3,state:2}),{seek:55,play:true,pause:false});
 assert.deepEqual(syncCommand({time:55,state:2},{time:55,state:1}),{seek:null,play:false,pause:true});
});
test('World TV publishers feed rear-only Mirror selection while dashboard stays independent',()=>{
 const read=p=>readFileSync('public/'+p,'utf8');
 for(const p of ['market-tv.js','clay-tv.js']){const s=read(p);assert.match(s,/publisher\.local\(/);assert.match(s,/publisher\.youtube\(/);assert.match(s,/publisher\.detach\(/);}
 const w=read('waymo-tv.js');
 assert.match(w,/rearWorld=i=>i>0\?activeWorld:null/);
 assert.match(w,/worldMedia\.current/);assert.match(w,/rearWorld\(i\)\?\.texture\?\?texture/);
 assert.match(w,/source\.snapshot\?\.\(\)/);assert.match(w,/p\.mute\(\)/);
 assert.match(w,/Dashboard TV only/);assert.match(w,/World TV when available/);
});
