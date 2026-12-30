import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createGame} from '../public/market-chess-core.js';
test('Task 41 AI mode schedules four bots and replacing a match cancels the prior bot timer',t=>{
 t.mock.timers.enable({apis:['setTimeout']});
 const game=createGame(()=>{});
 game.reset(-1,0,1,[0,1,2,3],'running');
 assert.equal(game.history.length,0);
 assert.equal(game.botMatchRunning,true);
 assert.deepEqual(game.exportState().bots,[0,1,2,3]);
 t.mock.timers.tick(8000);
 assert.equal(game.history.length,1);
 game.reset(0,0,1,[],null);
 t.mock.timers.tick(16000);
 assert.equal(game.history.length,0);
 assert.equal(game.botMatchRunning,false);
});
test('market table starts AI by default, uses menu instead of E, and park chess keeps its own entry',()=>{
 const table=readFileSync('public/market-chess-table.js','utf8'),game=readFileSync('public/game.js','utf8'),core=readFileSync('public/market-chess-core.js','utf8');
 assert.match(table,/field\('Players',\[\['bots','AI Mode · 4 bots'\]/);
 assert.match(table,/let playing=true;\s*newGame.onclick/);
 assert.match(table,/start\(\);return/);
 assert.match(game,/if\(!near\|\|\(near!==marketChess&&near!==parkVRChess\)\)interact\(\)/);
 assert.match(game,/near===marketChess\|\|near===parkVRChess\?'':keyName\(keys.interact\)/);
 assert.match(game,/ — Menu · '\+marketChess.game.message/);
 assert.match(game,/\$\('parkChess'\).onclick=openParkChess/);
 assert.match(core,/timer=setTimeout\(\(\)=>reset\(-1,openingSeat,direction,\[\.\.\.bots\],'running'\),6000\)/);
});
