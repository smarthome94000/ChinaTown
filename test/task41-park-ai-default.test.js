import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGame,botMove,play,aiRestartReason} from '../public/park-vr-chess-core.js';
test('Park VR Chess starts four AI players immediately, and retains all mode choices',()=>{
 const table=readFileSync('public/park-vr-chess-table.js','utf8');
 assert.match(table,/let state=newGame\(\),seat=0,humans=0,chosenHumans=0/);
 assert.match(table,/timer=null,started=true,aiPaused=false/);
 assert.match(table,/select\('Players',\[\[0,'AI Mode · 4 bots'\],\[1,'Solo \+ 3 AI'\],\[4,'Freestyle Mode · all seats'\],\[2,'2 humans \+ 2 AI'\],\[3,'3 humans \+ AI'\]\],0/);
 assert.match(table,/refresh\(\);schedule\(\);return \{panel,hud,name:'Park VR Chess'/);
 assert.match(table,/button\('New game',\(\)=>\{clearTimeout\(timer\);state=newGame\(first,direction\);matchFirst=first;humans=chosenHumans/);
 assert.match(table,/setActive\(on\)\{if\(on\|\|humans===0\)schedule\(\);else clearTimeout\(timer\)\}/);
});
test('Park AI plays legal opening moves without human intervention',()=>{
 const s=newGame();for(let i=0;i<4;i++){const m=botMove(s,()=>.5);assert.ok(m);assert.ok(play(s,m.from,m.to));}
 assert.equal(s.history.length,4);assert.equal(s.turn,0);assert.equal(aiRestartReason(s),null);
});
