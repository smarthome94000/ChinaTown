import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGame,botMove,play,aiRestartReason} from '../public/park-vr-chess-core.js';
test('Park VR Chess automatically starts four AI players, and retains all mode choices',()=>{
 const table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.match(table,/let state=newGame\(\),seat=0,humans=0,chosenHumans=0/);
 assert.match(table,/timer=null,started=true,aiPaused=false/);
 assert.match(table,/select\('Players',\[\[0,'AI Mode · 4 bots'\],\[1,'Solo vs 3 AI bots'\],\[2,'2 humans \+ 2 AI'\],\[3,'3 humans \+ AI'\],\[4,'Freestyle Mode · all seats'\]\],0,v=>\{chosenHumans=\+v\}/);
 assert.match(table,/refresh\(\);schedule\(\);return \{panel,hud,roomPreview,name:'Park VR Chess'/);
 assert.match(table,/button\('New game',\(\)=>\{clearTimeout\(timer\);state=newGame\(first,direction\);matchFirst=first;humans=chosenHumans/);
 assert.match(table,/setActive\(on\)\{if\(humans===0\)return;if\(on\)schedule\(\);else\{clearTimeout\(timer\);timer=null;\}\}/);
});
test('Park AI plays legal opening moves without human intervention',()=>{
 const s=newGame();for(let i=0;i<4;i++){const m=botMove(s,()=>.5);assert.ok(m);assert.ok(play(s,m.from,m.to));}
 assert.equal(s.history.length,4);assert.equal(s.turn,0);assert.equal(aiRestartReason(s),null);
});

test('Park AI schedules independently randomized 3–6 second moves',()=>{
 const table=readFileSync('public/park-vr-chess-table.js','utf8');
 const match=table.match(/\},(3000\+Math\.floor\(Math\.random\(\)\*3001\))\);/);
 assert.ok(match,'the move scheduler uses the random delay, not the restart timer');
 const sample=new Function('Math','return '+match[1]);
 const delay=random=>sample({floor:Math.floor,random:()=>random});
 assert.equal(delay(0),3000);
 assert.equal(delay(.5),4500);
 assert.equal(delay(1-Number.EPSILON),6000);
 for(let i=0;i<=1000;i++)assert.ok(delay(i/1001)>=3000&&delay(i/1001)<=6000);
 assert.match(table,/if\(!isHuman\(state.turn\)\)return;/);
 assert.match(table,/if\(state.winner!==null\|\|state.draw\|\|isHuman\(state.turn\)\)return;/);
});
