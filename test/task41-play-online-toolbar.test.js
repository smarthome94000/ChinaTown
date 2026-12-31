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
test('both main online entries open the same shared city session; chess has no separate sign-in',()=>{
 const game=read('game.js'),table=read('park-vr-chess-table.js');
 assert.match(game,/\$\('playOnline'\)\.onclick=openGuestMenu/);
 assert.match(game,/\$\('online'\)\.onclick=openGuestMenu/);
 assert.match(game,/guestOnline\.join\(invitedWorldRoom\)/);
 assert.match(game,/guestPlayerList/);
 assert.doesNotMatch(table,/createParkChessRoomPreview|Open online room|button\('Play Online'|button\('Create room'/);
});

test('online guests enter local freestyle without replacing offline AI defaults',()=>{
 const game=read('game.js'),table=read('park-vr-chess-table.js');
 assert.match(game,/if\(guestOnline\.active\)parkVRChess\.enterGuestFreestyle\(\)/);
 assert.match(table,/function enterGuestFreestyle\(\)/);
 assert.match(table,/humans=chosenHumans=4/);
 assert.match(table,/modeSelect.value='4'/);
 assert.match(table,/if\(humans===4&&chosenHumans===4\)return/);
});
test('world menu holds all room controls and an HTTPS invite query, not chess',()=>{
 const game=read('game.js'),menu=game.slice(game.indexOf('function openGuestMenu()'),game.indexOf("$('online').onclick=openGuestMenu"));
 for(const id of ['guestNew','guestJoin','guestCapacity','guestCreate','guestPlayerList','guestName','guestSaveName','guestInvite','guestCopyInvite','guestLeave'])assert.ok(menu.includes(id),id);
 assert.match(game,/url\.searchParams\.set\('worldRoom',guestOnline\.room\)/);
 assert.match(menu,/guestOnline\.rename\(name.value\)/);
 assert.match(menu,/guestOnline\.join\('public',Number\(/);
 assert.match(menu,/guestOnline\.leave\(\)/);
});
