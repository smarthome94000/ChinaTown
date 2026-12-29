import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('Task 13 removes the shared center crosshair in every camera mode without removing interaction',()=>{
 const html=readFileSync('public/index.html','utf8'),css=readFileSync('public/style.css','utf8'),game=readFileSync('public/game.js','utf8');
 assert.doesNotMatch(html,/id=["']reticle["']/);
 assert.doesNotMatch(css,/#reticle\b/);
 assert.doesNotMatch(game,/\$\(['"]reticle['"]\)/);
 assert.match(html,/id="prompt"/);
 assert.match(game,/chessRay\.setFromCamera/);
 assert.match(game,/player\.visible=mode==='third'/);
});
