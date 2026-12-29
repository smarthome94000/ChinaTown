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
 const source=readFileSync('public/park-vr-chess-table.js','utf8');assert.match(source,/AI Mode · 4 bots/);assert.match(source,/Freestyle Mode · all seats/);assert.match(source,/token\.rotation\.z=pieceFacing\(p\.seat\)/);assert.match(source,/!viewActive\|\|aiPaused/);
});

test('park drag previews stay outside logical state; drop checks legal destinations and hidden menus hide the chess HUD',()=>{
 const table=readFileSync('public/park-vr-chess-table.js','utf8'),game=readFileSync('public/game.js','utf8'),css=readFileSync('public/style.css','utf8');
 const preview=table.slice(table.indexOf('function moveHeld'),table.indexOf('function cancelHeld'));assert.match(preview,/\[discs,rugDiscs\]/);assert.doesNotMatch(preview,/state\.board|play\(/);
 const drop=table.slice(table.indexOf('function dropHeld'),table.indexOf('function schedule'));assert.match(drop,/legalIds\.includes\(id\)/);assert.match(drop,/cancelHeld\(\)/);
 assert.match(game,/pointermove',e=>parkChessDrag\(e\)/);assert.match(game,/parkVRChess\.dropHeld/);assert.match(css,/body\.menu-hidden #parkChessHUD\{display:none!important\}/);
});
import {DOME_MIN,DOME_MAX,DOME_LOW,DOME_HIGH,domeFromOffset,domeZoom,domeTurn,domeOffset} from '../public/park-chess-camera.js';
test('dome camera zooms to three inches, traverses front and back, and never dips under board',()=>{
 let dome=domeFromOffset(0,6,-8);
 assert.equal(dome.radius,10);
 dome=domeZoom(dome,.0001);assert.equal(dome.radius,DOME_MIN);assert.equal(DOME_MIN,.0762);
 dome=domeZoom(dome,1e9);assert.equal(dome.radius,DOME_MAX);
 const turned=domeTurn(dome,Math.PI/.006,0),a=domeOffset(dome),b=domeOffset(turned);
 assert.ok(Math.abs(a[0]+b[0])<1e-8);assert.ok(Math.abs(a[2]+b[2])<1e-8);
 const low=domeTurn(dome,0,-1e6),high=domeTurn(dome,0,1e6);
 assert.equal(low.elevation,DOME_LOW);assert.equal(high.elevation,DOME_HIGH);assert.ok(domeOffset(low)[1]>0);assert.ok(domeOffset(high)[1]>0);
});
test('dome is chess-only and restores normal camera clipping',()=>{
 const game=readFileSync('public/game.js','utf8'),table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.match(game,/if\(!parkChessActive\|\|renderer\.xr\.isPresenting\)return/);
 assert.match(game,/camera\.near=parkChessDome\.near;camera\.far=parkChessDome\.far/);
 assert.match(game,/else if\(parkChessActive&&parkChessDome\)/);
 assert.doesNotMatch(table,/\['Dome view','dome'\]/);assert.match(game,/endDomeGesture/);
});
import {domeFromBoardView,domePan,domeWheelFactor} from '../public/park-chess-camera.js';
test('zoom preserves North view, gentle wheel increments, and keyboard moves camera relative to view',()=>{
 const north=domeFromBoardView(12,0),zoom=domeZoom(north,domeWheelFactor(-120));assert.equal(zoom.azimuth,Math.PI);assert.equal(zoom.elevation,north.elevation);assert.ok(zoom.radius<north.radius);
 assert.ok(domeWheelFactor(-100000)>.7);assert.ok(domeWheelFactor(100000)<1.4);
 const forward=domePan(north,1,0,1),right=domePan(north,0,1,1);assert.ok(forward[1]>0);assert.ok(right[0]<0);
 const source=readFileSync('public/game.js','utf8');assert.match(source,/updateChessCameraKeys\(dt\)/);assert.match(source,/parkChessOverhead\?domeFromBoardView/);assert.doesNotMatch(source,/lastDomeWheel/);
});
test('desktop chess zoom uses mouse wheel only, with touchscreen pinch preserved',()=>{
 const game=readFileSync('public/game.js','utf8'),table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.doesNotMatch(table,/Zoom \+|Zoom −|zoomIn|zoomOut|\['Dome view','dome'\]|\['Aim','aim'\]|\['Board view','overhead'\]/);
 assert.doesNotMatch(game,/action==='zoomIn'|NumpadAdd|NumpadSubtract/);
 assert.match(game,/zoomChessDome\(domeWheelFactor\(e.deltaY,e.deltaMode\),e\)/);
 assert.match(game,/zoomChessDome\(before.d\/after.d\)/);
 assert.match(table,/\['North lawn','carpet'\]/);assert.match(game,/action==='table'\|\|action==='carpet'\)parkChessOverhead=false/);
 assert.doesNotMatch(game,/pressed.has\('Arrow(?:Up|Down|Left|Right)'\)/);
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
