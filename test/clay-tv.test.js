import test from 'node:test';import assert from 'node:assert/strict';
import {isClayTVLot,clayTVMount,intersectsClayTV,youtubeQueue} from '../public/clay-tv.js';
test('only one Clay/Kearny north-facing lot and mount stays above the storefront',()=>{
 const hits=[];for(let r=0;r<10;r++)for(let c=0;c<6;c++)for(let f=0;f<2;f++)for(let k=0;k<3;k++)if(isClayTVLot(r,c,f,k))hits.push([r,c,f,k]);assert.deepEqual(hits,[[4,3,1,2]]);
 for(const h of [10,13,16,19,22]){const m=clayTVMount(335,-374,20,30,h);assert.equal(m.rotation,Math.PI);assert.ok(m.z< -389);assert.ok(m.bottom>=4.8);assert.ok(m.top<h);assert.ok(m.width<=18);assert.ok(Math.abs(m.width/m.height-16/9)<1e-12);assert.ok(intersectsClayTV(m,m.x,m.y,2,2));assert.ok(!intersectsClayTV(m,m.x,1.5,2,2));}
});
test('YouTube playlist URL, video queue, repeat and invalid domain',()=>{
 const p=new URL(youtubeQueue('https://www.youtube.com/playlist?list=PL123abc',true));assert.equal(p.pathname,'/embed/videoseries');assert.equal(p.searchParams.get('list'),'PL123abc');assert.equal(p.searchParams.get('loop'),'1');
 const q=new URL(youtubeQueue('https://youtu.be/AAAAAAAAAAA\nhttps://youtu.be/BBBBBBBBBBB'));assert.equal(q.pathname,'/embed/AAAAAAAAAAA');assert.equal(q.searchParams.get('playlist'),'BBBBBBBBBBB');assert.equal(youtubeQueue('https://example.com/watch?v=AAAAAAAAAAA'),null);
});
