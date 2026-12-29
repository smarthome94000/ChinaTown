import test from 'node:test';import assert from 'node:assert/strict';import {mirrorState,syncCommand,waymoScreenFit} from '../public/waymo-tv.js';
test('rear mirror switches are independent and screen 1 is always primary',()=>{const s=mirrorState();assert.equal(s.enabled(0),true);assert.equal(s.enabled(1),false);assert.equal(s.toggle(1),true);assert.equal(s.enabled(2),false);assert.equal(s.toggle(2),true);assert.equal(s.toggle(1),false);assert.equal(s.enabled(2),true);s.toggle(0);assert.equal(s.enabled(0),true);s.reset();assert.equal(s.enabled(2),false);});
test('YouTube mirror follows play/pause and corrects drift',()=>{assert.deepEqual(syncCommand({time:12,state:1},{time:8,state:2}),{seek:12,play:true,pause:false});assert.deepEqual(syncCommand({time:12,state:2},{time:12.1,state:1}),{seek:null,play:false,pause:true});assert.equal(syncCommand({time:12,state:1},{time:12,state:3}).play,false);});
test('every playback surface and rear Mirror button fit inside the existing bezel, flush to its face',()=>{
 for(const [i,w] of [[0,.375],[1,.337],[2,.337]]){
  const h=.56*w,d=.032,f=waymoScreenFit(i,w,h,d);assert.ok(f.videoWidth<w*.85);
  assert.ok(Math.abs(f.videoWidth/f.videoHeight-16/9)<1e-10);
  assert.ok(Math.abs(f.videoY)+f.videoHeight/2<h/2-.008);
  assert.ok(f.faceZ>d/2&&f.faceZ-d/2<.002);
  if(i){assert.ok(f.buttonWidth<w);assert.ok(Math.abs(f.buttonY)+f.buttonHeight/2<h/2-.008);assert.ok(f.buttonY+f.buttonHeight/2<f.videoY-f.videoHeight/2);}
 }
});

import * as T from 'three';
import {createWaymoTV} from '../public/waymo-tv.js';
test('local video controls and actual three-dimensional Mirror button hits share a single playback texture',async()=>{
 const oldDocument=globalThis.document;
 const nodes=new Map();
 function node(tag){
  return {tag,style:{},children:[],paused:true,append(...v){this.children.push(...v);},replaceChildren(){this.children=[];},addEventListener(){},removeAttribute(k){delete this[k];},load(){},play(){this.paused=false;return Promise.resolve();},pause(){this.paused=true;},getContext(){return {fillRect(){},fillText(){}};},querySelector(s){if(!nodes.has(s))nodes.set(s,node(s));return nodes.get(s);}};
 }
 const dom=node('canvas');dom.parentElement=node('div');dom.getBoundingClientRect=()=>({left:0,top:0,width:1000,height:1000});
 globalThis.document={body:node('body'),createElement:node,pointerLockElement:dom};
 try{
  const group=new T.Group(),tv=createWaymoTV(T,group,{domElement:dom});
  for(const [i,w] of [[0,.375],[1,.337],[2,.337]]){
   const x=i-1,bezel=new T.Mesh(new T.BoxGeometry(w,.56*w,.032),new T.MeshBasicMaterial());bezel.position.set(x,0,0);group.add(bezel);
   tv.register(i,x,0,0,w,.56*w,.032);
  }
  const camera=new T.PerspectiveCamera(70,1,.01,10);
  const screens=[1,2,3].map(i=>group.getObjectByName('Waymo TV Screen '+i));
  const buttons=[2,3].map(i=>group.getObjectByName('Screen '+i+' Mirror'));
  function click(target,open=()=>{}){camera.position.copy(target.position).add(new T.Vector3(0,0,1));camera.lookAt(target.position);tv.update(camera,true);return tv.click({button:0},camera,open);}
  let opened=false;assert.equal(click(screens[0],()=>{opened=true;}),true);assert.ok(opened);
  const file=new Blob(['test'],{type:'video/mp4'});file.name='test.mp4';nodes.get('[data-files]').onchange({target:{files:[file]}});
  const texture=screens[0].material.map;assert.ok(texture.isVideoTexture);assert.equal(texture.image.paused,false);
  assert.equal(screens[1].material.map,null);assert.equal(click(buttons[0]),true);assert.equal(screens[1].material.map,texture);assert.equal(screens[2].material.map,null);
  assert.equal(click(buttons[1]),true);assert.equal(screens[2].material.map,texture);
  assert.equal(click(buttons[0]),true);assert.equal(screens[1].material.map,null);assert.equal(screens[2].material.map,texture);
  nodes.get('[data-pause]').onclick();assert.equal(texture.image.paused,true);nodes.get('[data-pause]').onclick();assert.equal(texture.image.paused,false);
  nodes.get('[data-off]').onclick();assert.ok(screens.every(s=>s.material.map===null));assert.equal(texture.image.paused,true);
 }finally{globalThis.document=oldDocument;}
});
