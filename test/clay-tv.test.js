import test from 'node:test';import assert from 'node:assert/strict';
import {createClayTV,isClayTVLot,clayTVMount,hideClayTVWindow,intersectsClayTV,youtubeVideo,pcPlaylistFiles,pcPlaylistStep,CLAY_PC_LIMIT,CLAY_PC_VISIBLE_ROWS} from '../public/clay-tv.js';
test('only one Clay/Kearny north-facing lot and mount stays above the storefront',()=>{
 const hits=[];for(let r=0;r<10;r++)for(let c=0;c<6;c++)for(let f=0;f<2;f++)for(let k=0;k<3;k++)if(isClayTVLot(r,c,f,k))hits.push([r,c,f,k]);assert.deepEqual(hits,[[4,3,1,2]]);
 for(const h of [10,13,16,19,22]){const m=clayTVMount(335,-374,20,30,h);assert.equal(m.rotation,Math.PI);assert.ok(m.z< -389);assert.ok(m.bottom>=4.4-1e-9);assert.ok(Math.abs(h-m.top-m.bezel-.762)<1e-9);assert.ok(Math.abs((20-m.width)/2-m.bezel-1.524)<1e-9);assert.ok(m.width/m.height>=2.2-1e-9);assert.equal(Array.from({length:m.rows},(_,i)=>i).filter(i=>hideClayTVWindow(m,i)).length,Math.min(3,m.rows));assert.ok(intersectsClayTV(m,m.x,m.y,2,2));assert.ok(!intersectsClayTV(m,m.x,1.5,2,2));}
});
test('one YouTube video only; embedded playlist and repeat parameters are never used',()=>{
 const p=new URL(youtubeVideo('https://www.youtube.com/watch?v=AAAAAAAAAAA&list=PL123abc&loop=1'));
 assert.equal(p.pathname,'/embed/AAAAAAAAAAA');for(const key of ['list','playlist','loop'])assert.equal(p.searchParams.has(key),false);
 assert.equal(youtubeVideo('https://www.youtube.com/playlist?list=PL123abc'),null);
 assert.equal(youtubeVideo('https://youtu.be/AAAAAAAAAAA\nhttps://youtu.be/BBBBBBBBBBB'),null);
 assert.equal(youtubeVideo('https://example.com/watch?v=AAAAAAAAAAA'),null);
 assert.equal(new URL(youtubeVideo('https://youtu.be/BBBBBBBBBBB')).pathname,'/embed/BBBBBBBBBBB');
});
test('PC playlist holds twenty, shows four rows, preserves order, repeats only when requested',()=>{
 assert.equal(CLAY_PC_LIMIT,20);assert.equal(CLAY_PC_VISIBLE_ROWS,4);
 const files=Array.from({length:25},(_,i)=>({name:'clip '+i}));assert.deepEqual(pcPlaylistFiles(files),files.slice(0,20));
 assert.equal(pcPlaylistStep(0,20,1,false),1);assert.equal(pcPlaylistStep(19,20,1,false),null);assert.equal(pcPlaylistStep(19,20,1,true),0);assert.equal(pcPlaylistStep(0,20,-1,true),19);assert.equal(pcPlaylistStep(0,1,1,true),0);assert.equal(pcPlaylistStep(-1,0,1,true),null);
});
test('five-row facade removes exactly nine upper windows, keeps the lower two rows and has 5 ft side and 2.5 ft roof clearances',()=>{const m=clayTVMount(335,-374,20,30,19);assert.equal(m.rows,5);assert.deepEqual([0,1,2,3,4].filter(i=>hideClayTVWindow(m,i)),[2,3,4]);assert.ok(!intersectsClayTV(m,335,8.35,2.7,2.2));assert.ok(m.top-m.bottom>7);});

test('raise the unchanged frame 2.5 feet above its original position and clear lower windows',()=>{
 for(const w of [15,20,25,30])for(const h of [16,19,22]){const m=clayTVMount(335,-374,w,30,h);const oldTop=h-1.524-.08;const lowerLimit=5.35+3*(m.firstRemoved-1)+1.1+.18;const oldHeight=Math.min(m.width/2.2,oldTop-lowerLimit);assert.ok(Math.abs(m.height-oldHeight)<1e-9);assert.ok(Math.abs(m.top-oldTop-.762)<1e-9);assert.ok(m.bottom-m.bezel-(lowerLimit-.18)>=.86-1e-9);}
});

test('Clay TV controls select, scroll, repeat and switch media without clearing the PC list',()=>{
 const els=new Map(),events=new Map();
 const element=()=>({children:[],style:{},scrollTop:0,attributes:{},append(...items){this.children.push(...items);this.firstElementChild=this.children[0];},replaceChildren(...items){this.children=items;this.firstElementChild=items[0];},setAttribute(k,v){this.attributes[k]=v;},removeAttribute(k){delete this[k];},addEventListener(k,fn){events.set(k,fn);},querySelector(s){if(!els.has(s))els.set(s,element());return els.get(s);},pause(){this.paused=true;},play(){this.paused=false;return Promise.resolve();},load(){}});
 const video=element(),iframe=element(),controls=element(),oldDoc=globalThis.document,oldWindow=globalThis.window,oldLocation=globalThis.location;
 globalThis.window={YT:{Player:class{}}};globalThis.location={origin:'https://chinatown-c01.onrender.com'};
 globalThis.document={body:element(),createElement(tag){return ({video,iframe,div:controls})[tag]||element();}};
 class Group{constructor(){this.position={set(){}};this.rotation={};}add(){}}
 class Mesh{constructor(g,m){this.position={};this.material=m;}}
 class Material{constructor(){this.color={set(){}};}}
 class Empty{}
 const T={Group,Mesh,MeshBasicMaterial:Material,MeshStandardMaterial:Material,BoxGeometry:Empty,PlaneGeometry:Empty,VideoTexture:Empty,Raycaster:Empty,Vector3:Empty};
 try{
  createClayTV(T,{add(){}},{domElement:{parentElement:element()}},clayTVMount(335,-374,20,30,19));
  const q=s=>controls.querySelector(s),files=Array.from({length:25},(_,i)=>Object.assign(new Blob(['mock']),{name:'clip-'+i+'.mp4'}));
  q('[data-files]').onchange({target:{files,value:'x'}});
  const list=q('[data-list]');
  assert.equal(list.children.length,20);assert.equal(q('[data-count]').textContent,'Videos · 20 / 20');assert.equal(list.children[0].firstElementChild.attributes['aria-current'],'true');
  list.children[19].firstElementChild.onclick();assert.equal(list.scrollTop,576);assert.equal(list.children[19].firstElementChild.attributes['aria-current'],'true');
  q('[data-next]').onclick();assert.equal(q('[data-status]').textContent,'End of PC playlist');
  q('[data-repeat]').checked=true;events.get('ended')();assert.equal(list.children[0].firstElementChild.attributes['aria-current'],'true');
  q('[data-links]').value='https://youtu.be/AAAAAAAAAAA';q('[data-youtube]').onclick();assert.match(iframe.src,/embed\/AAAAAAAAAAA/);assert.equal(list.children.length,20);assert.equal(list.children[0].firstElementChild.attributes['aria-current'],'false');
  list.children[3].firstElementChild.onclick();assert.equal(iframe.src,undefined);assert.equal(list.children[3].firstElementChild.attributes['aria-current'],'true');
  q('[data-pause]').onclick();assert.equal(video.paused,true);q('[data-pause]').onclick();assert.equal(video.paused,false);
  q('[data-off]').onclick();assert.equal(list.children.length,20);assert.equal(q('[data-status]').textContent,'TV off');
 }finally{globalThis.document=oldDoc;globalThis.window=oldWindow;globalThis.location=oldLocation;}
});
