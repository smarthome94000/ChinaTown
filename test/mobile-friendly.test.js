import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const game=readFileSync(new URL('../public/game.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
const css=readFileSync(new URL('../public/style.css',import.meta.url),'utf8');
test('mobile controls provide walking, running, seat selection and safe-area layout',()=>{
 assert.match(html,/viewport-fit=cover/);
 for(const a of ['forward','back','left','right','run'])assert.ok(html.includes('data-move="'+a+'"'));
 for(let i=0;i<4;i++)assert.ok(html.includes('data-seat="'+i+'"'));
 assert.match(css,/env\(safe-area-inset-bottom\)/);
 assert.match(css,/body\.mobile-game\.menu-hidden #touch/);
 assert.match(game,/mobileGame\?1:1\.6/);
});
test('touch pointers remain independent and reset on cancellation, blur and panels',()=>{
 const from=game.indexOf('let drag=null;\\nconst canvas='.replace('\\n','\n'));
 const to=game.indexOf("window.addEventListener('resize'",from);
 assert.ok(from>=0&&to>from);
 const before="class Target {constructor(dataset={}){this.dataset=dataset;this.events={};}addEventListener(k,f){(this.events[k]??=[]).push(f)}emit(k,e={}){for(const f of this.events[k]??[])f(e)}setPointerCapture(id){this.capture=id}setAttribute(k,v){this[k]=v}}\nconst canvas0=new Target(),window=new Target(),document=new Target(),b1=new Target({move:'forward'}),b2=new Target({move:'run'}),seat=new Target({seat:'2'});\nconst intro={},panel={hidden:true};const $=k=>k==='panel'?panel:intro;\ndocument.body={classList:{toggle(){}}};document.querySelectorAll=k=>k==='[data-move]'?[b1,b2]:[seat];\nconst renderer={domElement:canvas0,setPixelRatio(){}},mobileQuery={matches:true,addEventListener(){}},devicePixelRatio=3;\nlet mobileGame=false,started=true,chessHold=null,mode='first',riding=null,yaw=0,pitch=0,rideYaw=0,ridePitch=0,orbitAngle=0,orbitZoom=400,rideSeat=0,seatUpdates=0;const touch=new Set(),clamp=(n,l,h)=>Math.max(l,Math.min(h,n)),fitOrbit=()=>500,updateTouchSeats=()=>seatUpdates++;\n";
 const after="const e=(id,x=0,y=0)=>({pointerId:id,clientX:x,clientY:y,pointerType:'touch',preventDefault(){}});\nassert.equal(mobileGame,true);\nb1.onpointerdown(e(1));b2.onpointerdown(e(2));assert.deepEqual([...touch],['forward','run']);\ncanvas.emit('pointerdown',e(3,10,10));canvas.emit('pointermove',e(4,200,200));assert.equal(yaw,0);canvas.emit('pointermove',e(3,30,15));assert.equal(yaw,-.12);\ncanvas.emit('pointerup',e(4));canvas.emit('pointermove',e(3,40,15));assert.equal(yaw,-.18);\ncanvas.emit('lostpointercapture',e(3));canvas.emit('pointermove',e(3,50,15));assert.equal(yaw,-.18);\nb1.onpointercancel(e(1));assert.equal(touch.has('forward'),false);\nwindow.emit('blur');assert.equal(touch.size,0);b2.onpointerdown(e(5));assert.equal(touch.has('run'),true);b2.onpointercancel({});assert.equal(touch.size,0);\nriding={};seat.onclick();assert.equal(rideSeat,2);assert.equal(seatUpdates,1);\npanel.hidden=false;b1.onpointerdown(e(6));assert.equal(touch.size,0);\nconsole.log('Mobile input checks passed: simultaneous movement/run/look, pointer isolation, cancellation, blur recovery, passenger seats, modal input lock.');\n";
 new Function('assert',before+game.slice(from,to)+after)(assert);
});
