import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {CARPET_SURFACE_HEIGHT} from '../public/park-vr-chess-table.js';
import {STANCE_KEYS,EYE_HEIGHT,JUMP_HEIGHT,JUMP_DURATION,jumpOffset,POSES,floorForPlayer} from '../public/player-stance.js';
test('Z X C map to standing, sitting and one-inch prone camera',()=>{
 assert.deepEqual(STANCE_KEYS,{KeyZ:'stand',KeyX:'sit',KeyC:'prone'});
 assert.equal(EYE_HEIGHT.prone,.0254);assert.ok(EYE_HEIGHT.sit<EYE_HEIGHT.stand);
 assert.equal(POSES.prone[0][3],Math.PI/2);assert.ok(POSES.sit[1][1]<POSES.stand[1][1]);
});
test('Space jump rises three feet and lands without sinking',()=>{
 assert.equal(JUMP_HEIGHT,.9144);assert.equal(jumpOffset(0),0);
 assert.equal(jumpOffset(JUMP_DURATION/2),JUMP_HEIGHT);
 assert.equal(jumpOffset(JUMP_DURATION),0);assert.equal(jumpOffset(JUMP_DURATION*2),0);
});
test('ground view accounts for sidewalks, lawn, deck and carpet',()=>{
 const park={x:10,z:20,width:20,depth:30,ground:.18},walks=[[40,.07,40,7,.2,10,0]];
 assert.ok(Math.abs(floorForPlayer(40,40,walks,park,0,-8,5)-.17)<1e-8);
 assert.equal(floorForPlayer(10,22,walks,park,0,-8,5),.18);
 assert.equal(floorForPlayer(10,20,walks,park,.32,-8,5),.5);
 assert.equal(floorForPlayer(10,12,walks,park,0,-8,5),.18+CARPET_SURFACE_HEIGHT);
});
test('desktop wheel is captured globally while chess stays active and pickup gate is unchanged',()=>{
 const game=readFileSync('public/game.js','utf8');
 assert.match(game,/window.addEventListener\('wheel',e=>\{if\(!parkChessActive/);
 assert.match(game,/passive:false,capture:true/);
 assert.doesNotMatch(game,/if\(parkChessActive&&\(!nearParkChess\(\)/);
 assert.match(game,/parkChessRay\(e,controller\)/);
 assert.match(game,/if\(code==='Space'\)\{setPlayerStance\('stand'\);jumpTime=0/);
 assert.match(game,/player.position.y=floor\+lift/);
});
