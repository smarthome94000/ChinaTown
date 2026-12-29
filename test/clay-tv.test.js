import test from 'node:test';import assert from 'node:assert/strict';
import {isClayTVLot,clayTVMount,hideClayTVWindow,intersectsClayTV,youtubeQueue} from '../public/clay-tv.js';
test('only one Clay/Kearny north-facing lot and mount stays above the storefront',()=>{
 const hits=[];for(let r=0;r<10;r++)for(let c=0;c<6;c++)for(let f=0;f<2;f++)for(let k=0;k<3;k++)if(isClayTVLot(r,c,f,k))hits.push([r,c,f,k]);assert.deepEqual(hits,[[4,3,1,2]]);
 for(const h of [10,13,16,19,22]){const m=clayTVMount(335,-374,20,30,h);assert.equal(m.rotation,Math.PI);assert.ok(m.z< -389);assert.ok(m.bottom>=4.4-1e-9);assert.ok(Math.abs(h-m.top-m.bezel-.762)<1e-9);assert.ok(Math.abs((20-m.width)/2-m.bezel-1.524)<1e-9);assert.ok(m.width/m.height>=2.2-1e-9);assert.equal(Array.from({length:m.rows},(_,i)=>i).filter(i=>hideClayTVWindow(m,i)).length,Math.min(3,m.rows));assert.ok(intersectsClayTV(m,m.x,m.y,2,2));assert.ok(!intersectsClayTV(m,m.x,1.5,2,2));}
});
test('YouTube playlist URL, video queue, repeat and invalid domain',()=>{
 const p=new URL(youtubeQueue('https://www.youtube.com/playlist?list=PL123abc',true));assert.equal(p.pathname,'/embed/videoseries');assert.equal(p.searchParams.get('list'),'PL123abc');assert.equal(p.searchParams.get('loop'),'1');
 const q=new URL(youtubeQueue('https://youtu.be/AAAAAAAAAAA\nhttps://youtu.be/BBBBBBBBBBB'));assert.equal(q.pathname,'/embed/AAAAAAAAAAA');assert.equal(q.searchParams.get('playlist'),'BBBBBBBBBBB');assert.equal(youtubeQueue('https://example.com/watch?v=AAAAAAAAAAA'),null);
});

test('five-row facade removes exactly nine upper windows, keeps the lower two rows and has 5 ft side and 2.5 ft roof clearances',()=>{const m=clayTVMount(335,-374,20,30,19);assert.equal(m.rows,5);assert.deepEqual([0,1,2,3,4].filter(i=>hideClayTVWindow(m,i)),[2,3,4]);assert.ok(!intersectsClayTV(m,335,8.35,2.7,2.2));assert.ok(m.top-m.bottom>7);});

test('raise the unchanged frame 2.5 feet above its original position and clear lower windows',()=>{
 for(const w of [15,20,25,30])for(const h of [16,19,22]){const m=clayTVMount(335,-374,w,30,h);const oldTop=h-1.524-.08;const lowerLimit=5.35+3*(m.firstRemoved-1)+1.1+.18;const oldHeight=Math.min(m.width/2.2,oldTop-lowerLimit);assert.ok(Math.abs(m.height-oldHeight)<1e-9);assert.ok(Math.abs(m.top-oldTop-.762)<1e-9);assert.ok(m.bottom-m.bezel-(lowerLimit-.18)>=.86-1e-9);}
});
