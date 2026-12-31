import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../public/'+p,import.meta.url),'utf8');
test('main toolbar Play Online button is immediately before VR, in a wrapping group',()=>{
 const html=read('index.html'),css=read('style.css');
 assert.match(html,/<div class="online-vr-controls"><button id="playOnline" type="button">Play Online<\/button><button id="vr"/);
 assert.match(css,/\.online-vr-controls\{[^}]*flex-wrap:wrap/);
 assert.match(css,/nav\{[^}]*flex-wrap:wrap/);
});
test('toolbar opens the existing park chess online entry, independently from city Online',()=>{
 const game=read('game.js'),table=read('park-vr-chess-table.js');
 assert.match(game,/\$\('playOnline'\)\.onclick=\(\)=>\{[^}]*showPanel\(parkVRChess.panel\);[^}]*parkVRChess.openOnline\(\)/);
 assert.match(game,/\$\('online'\)\.onclick=/);
 assert.match(table,/const playOnline=button\('Play Online',openOnline\)/);
});
