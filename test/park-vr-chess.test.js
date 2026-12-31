import {park as chessPark} from '../public/clay-park.js';
import test from 'node:test';import assert from 'node:assert/strict';
import {POINTS,SEATS,setup,newGame,idAt,point,legal,play,undo,botMove,moves,inCheck} from '../public/park-vr-chess-core.js';
test('board IDs and symmetrical 22-piece armies',()=>{assert.equal(POINTS.length,533);assert.deepEqual(point(1),{r:0,c:7,id:1});assert.deepEqual(point(533),{r:26,c:19,id:533});const b=setup();for(let s=0;s<4;s++){assert.equal(b.filter(p=>p?.seat===s).length,22);assert.equal(b.filter(p=>p?.seat===s&&p.type==='car').length,4);assert.equal(b.filter(p=>p?.seat===s&&p.type==='guard').length,4);assert.equal(inCheck(b,s),false)}assert.equal(b[521].type,'car');assert.equal(b[496].type,'cannon');assert.equal(b[469].type,'soldier');assert.equal(b[481].type,'soldier')});
test('north starts by default; clockwise, counterclockwise, undo',()=>{for(const d of [1,-1]){const s=newGame(0,d),before=JSON.stringify(s.board);const a=idAt(4,13),b=idAt(5,13);assert.ok(legal(s.board,a,b));assert.ok(play(s,a,b));assert.equal(s.turn,(d+4)%4);assert.ok(undo(s));assert.equal(JSON.stringify(s.board),before);assert.equal(s.turn,0)}});
test('blocked horse, cannon screens, soldier direction and self-check',()=>{const b=Array(534).fill(null),put=(r,c,t,s=0)=>b[idAt(r,c)]={seat:s,type:t};put(0,13,'king');put(26,13,'king',2);put(8,13,'soldier');put(2,9,'horse');put(3,9,'soldier');assert.equal(legal(b,idAt(2,9),idAt(4,10)),false);assert.equal(legal(b,idAt(8,13),idAt(8,12)),false);put(8,8,'cannon');put(8,10,'soldier');put(8,11,'car',1);assert.equal(legal(b,idAt(8,8),idAt(8,11)),true);assert.equal(legal(b,idAt(8,8),idAt(8,12)),false)});
test('AI finds legal moves across multiple rounds',()=>{const s=newGame();for(let i=0;i<20&&s.winner===null;i++){const m=botMove(s,()=>.5);assert.ok(m);assert.ok(moves(s.board,s.turn).some(x=>x.from===m.from&&x.to===m.to));assert.ok(play(s,m.from,m.to));}});

import {boardPointAt,CARPET_SPAN,CARPET_OFFSET} from '../public/park-vr-chess-table.js';
import {parkChessTablePlan,half} from '../public/tea-garden.js';
test('table and larger carpet resolve every physical target to the same logical intersection',()=>{
 const plan=parkChessTablePlan();
 for(const p of plan.points){assert.equal(boardPointAt(p.x,p.z,plan.span),p.id);const k=CARPET_SPAN/plan.span;assert.equal(boardPointAt(p.x*k,p.z*k,CARPET_SPAN),p.id)}
 assert.equal(boardPointAt(-plan.span*.46,-plan.span*.46,plan.span),undefined);
 assert.equal(CARPET_SPAN,50*.3048);
 assert.ok(CARPET_OFFSET+CARPET_SPAN/2 < -half);
 assert.ok(CARPET_OFFSET-CARPET_SPAN/2 > -chessPark.depth/2+3);
 assert.ok(CARPET_SPAN < chessPark.width);
});
import {readFileSync} from 'node:fs';
test('park chess opens directly, settings remain optional, crosshair is mode-scoped',()=>{
 const game=readFileSync('public/game.js','utf8'),table=readFileSync('public/park-vr-chess-table.js','utf8'),css=readFileSync('public/style.css','utf8');
 const open=game.slice(game.indexOf('function openParkChess()'),game.indexOf('parkVRChess?.setViewAction'));
 assert.match(open,/closePanel\(\)/);assert.match(open,/parkChessActive=true/);assert.doesNotMatch(open,/showPanel/);
 assert.doesNotMatch(table,/boardCanvas/);assert.match(table,/rug\.add\(copy\)/);assert.match(table,/id===selected\?\.044/);
 assert.match(game,/parkChessDrop/);assert.match(game,/classList\.remove\('park-chess-playing','park-chess-aiming'\)/);
 assert.match(css,/body\.park-chess-playing #world canvas\{cursor:crosshair\}/);
});

import {pieceFacing,controlsSeat} from '../public/park-vr-chess-table.js';
test('park chess default North and all requested glyph facings',()=>{
 assert.equal(newGame().turn,0);assert.equal(pieceFacing(0),Math.PI);for(const s of [1,2,3])assert.equal(pieceFacing(s),Math.PI);
});
test('AI Mode controls no human seats; Freestyle Mode controls all four in turn',()=>{
 for(let seat=0;seat<4;seat++){assert.equal(controlsSeat(seat,0,0),false);assert.equal(controlsSeat(seat,0,4),true);assert.equal(controlsSeat(seat,0,1),seat===0)}
 const source=readFileSync('public/park-vr-chess-table.js','utf8');assert.match(source,/AI Mode · 4 bots/);assert.match(source,/Freestyle Mode · all seats/);assert.match(source,/token\.rotation\.z=pieceFacing\(p\.seat\)/);assert.match(source,/humans===0&&aiPaused/);
});

test('park drag previews stay outside logical state; drop checks legal destinations and hidden menus hide the chess HUD',()=>{
 const table=readFileSync('public/park-vr-chess-table.js','utf8'),game=readFileSync('public/game.js','utf8'),css=readFileSync('public/style.css','utf8');
 const preview=table.slice(table.indexOf('function moveHeld'),table.indexOf('function cancelHeld'));assert.match(preview,/\[discs,rugDiscs\]/);assert.doesNotMatch(preview,/state\.board|play\(/);
 const drop=table.slice(table.indexOf('function dropHeld'),table.indexOf('function schedule'));assert.match(drop,/legalIds\.includes\(id\)/);assert.match(drop,/cancelHeld\(\)/);
 assert.match(game,/pointermove',e=>parkChessDrag\(e\)/);assert.match(game,/parkVRChess\.dropHeld/);assert.match(css,/body\.menu-hidden #parkChessHUD\{display:none!important\}/);
});
import {CARPET_THICKNESS,CARPET_SURFACE_HEIGHT,CARPET_RISER,carpetMatPlan} from '../public/park-vr-chess-table.js';
test('lawn mat is two inches thick, supported from lawn and clear of six-centimetre grass',()=>{
 const {span}=parkChessTablePlan(),mat=carpetMatPlan(span);
 assert.equal(CARPET_THICKNESS,.0508);assert.ok(CARPET_SURFACE_HEIGHT>.06);
 assert.ok(Math.abs(mat.thickness*mat.scale-.0508)<1e-10);
 assert.ok(Math.abs((mat.riser+mat.thickness)*mat.scale-mat.height)<1e-10);
 assert.equal(CARPET_SURFACE_HEIGHT,CARPET_RISER+CARPET_THICKNESS);
});
test('raised mat has one opaque textured top, not two competing floor planes',()=>{
 const table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.match(table,/new T.BoxGeometry\(span,mat.thickness,span\)/);
 assert.match(table,/\[edgeMat,edgeMat,topMat,edgeMat,edgeMat,edgeMat\]/);
 assert.match(table,/rugCtx.drawImage\(cv,0,0\)/);
 assert.doesNotMatch(table,/rugSurface=surface.clone\(\)/);
 assert.match(table,/if\(carpet&&hit.face\?\.normal.y<\.99\)continue/);
});
test('chess has one walking camera with right mouse look, no overhead or automatic dome',()=>{
 const game=readFileSync('public/game.js','utf8');
 assert.doesNotMatch(game,/parkChessDome|parkChessOverhead|domeFromOffset|setChessDome/);
 assert.match(game,/const f=Number\(active\('forward'\)\)-Number\(active\('back'\)\)/);
 assert.match(game,/yaw-=dx\*sensitivity;pitch=clamp\(pitch-dy\*sensitivity/);
});
test('chess zoom is temporarily disabled; normal city orbit zoom stays available',()=>{
 const game=readFileSync('public/game.js','utf8'),table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.doesNotMatch(game,/applyChessZoom|zoomChessDome|domeWheelFactor|pinchDistance/);
 assert.match(game,/window.addEventListener\('wheel',e=>\{if\(!parkChessActive[^}]+e.preventDefault\(\);\}/);
 assert.match(game,/if\(!parkChessActive&&mode==='orbit'\)\{e.preventDefault\(\);orbitZoom=clamp/);
 assert.match(table,/Chess zoom is temporarily disabled/);
 assert.match(table,/\['North lawn','carpet'\]/);
});
import {undoFour} from '../public/park-vr-chess-core.js';
test('four-move undo rolls back exactly four records, restores board, and handles partial rounds',()=>{
 for(const direction of [1,-1]){
  const s=newGame(0,direction),initial=JSON.stringify(s.board);
  const advance=()=>{const m=botMove(s,()=>.5);assert.ok(m);assert.ok(play(s,m.from,m.to));};
  for(let n=0;n<4;n++)advance();
  const afterFour=JSON.stringify(s.board),turn=s.turn;
  for(let n=0;n<4;n++)advance();
  assert.equal(undoFour(s),4);assert.equal(s.history.length,4);assert.equal(JSON.stringify(s.board),afterFour);assert.equal(s.turn,turn);
  assert.equal(undoFour(s),4);assert.equal(JSON.stringify(s.board),initial);assert.equal(s.turn,0);
  for(let n=0;n<3;n++)advance();
  assert.equal(undoFour(s),3);assert.equal(s.history.length,0);assert.equal(JSON.stringify(s.board),initial);assert.equal(undoFour(s),0);
 }
 const table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.match(table,/if\(undoFour\(state\)\)\{if\(humans===0\)aiPaused=true/);
 assert.doesNotMatch(table,/while\(humans>0&&humans<4/);
});

import {aiRestartReason,AI_STALEMATE_MOVES} from '../public/park-vr-chess-core.js';
test('AI loop detects 20 consecutive capture-free moves only when two sides remain',()=>{
 const s=newGame();s.active=[true,false,true,false];
 const h=()=>({active:[true,false,true,false],captured:null});
 s.history=Array.from({length:19},h);assert.equal(aiRestartReason(s),null);
 s.history.push(h());assert.equal(AI_STALEMATE_MOVES,20);assert.equal(aiRestartReason(s),'no-capture');
 s.history[10].captured={seat:2,type:'soldier'};assert.equal(aiRestartReason(s),null);
 s.history.push(...Array.from({length:20},h));assert.equal(aiRestartReason(s),'no-capture');
 s.history.at(-1).active=[true,true,true,false];assert.equal(aiRestartReason(s),null);
 s.active=[true,true,true,true];assert.equal(aiRestartReason(s),null);
});
test('AI winner and draw restart, and new matches restore all four teams and chosen direction',()=>{
 const s=newGame(2,-1);s.winner=2;assert.equal(aiRestartReason(s),'winner');s.winner=null;s.draw=true;assert.equal(aiRestartReason(s),'draw');
 const restarted=newGame(2,s.direction);assert.equal(aiRestartReason(restarted),null);assert.equal(restarted.turn,2);assert.equal(restarted.direction,-1);assert.equal(restarted.history.length,0);assert.equal(restarted.board.filter(Boolean).length,88);assert.equal(restarted.active.filter(Boolean).length,4);
 const table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.match(table,/if\(humans===0&&aiRestartReason\(state\)\)/);
 assert.match(table,/if\(aiPaused\|\|humans!==0\)return/);
 assert.match(table,/state=newGame\(matchFirst,state.direction\)/);
 assert.match(table,/aiToggle.hidden=humans!==0/);
});

test('AI keeps running after leaving the chess view until paused or player mode changes',()=>{
 const table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.match(table,/setActive\(on\)\{if\(humans===0\)return;if\(on\)schedule\(\);else\{clearTimeout\(timer\);timer=null;\}\}/);
 assert.doesNotMatch(table,/!viewActive/);
});
test('mouse drag on empty space and right stick look remain available in park chess',()=>{
 const game=readFileSync('public/game.js','utf8');
 assert.match(game,/if\(parkChessActive&&!picked&&e.pointerType==='mouse'/);
 assert.match(game,/const picked=parkChessPick\(e\)/);
 assert.match(game,/padEnabled=started&&mode==='first'&&!renderer.xr.isPresenting&&!xrBusy&&!riding&&/);
 assert.match(game,/yaw-=pad.lookX\*2.15\*dt;pitch=clamp\(pitch-pad.lookY/);
});

test('new park settings layout follows screenshot order, keeps history and defers online and offline actions',()=>{
 const table=readFileSync('public/park-vr-chess-table.js','utf8'),css=readFileSync('public/style.css','utf8');
 const menu=table.slice(table.indexOf("panel.append(node('h2','Park VR Chess'"),table.indexOf('function drawPanel()'));
 const labels=['New game','Play Online','Online players','Create room','Download Offline','Players','Your seat','First player','Turn direction','Board color','Move history','Take back moves'];
 let cursor=-1;
 for(const label of labels){const next=menu.indexOf("'"+label+"'",cursor+1);assert.ok(next>cursor,label);cursor=next;}
 for(const label of ['Create room','Download Offline'])assert.ok(menu.includes("button('"+label+"',null)"));
 assert.match(menu,/s\.disabled=true/);assert.match(menu,/b\.disabled=true/);
 assert.match(menu,/state=newGame\(first,direction\)/);assert.match(menu,/undo\.onclick=undoMove/);
 assert.match(css,/\.park-vr-chess \.controls\{display:flex;flex-direction:column/);
 assert.match(css,/#panel:has\(\.park-vr-chess\)\{[^}]*overflow:auto/);
 assert.match(table,/state\.history\.slice\(-20\)/);
});
