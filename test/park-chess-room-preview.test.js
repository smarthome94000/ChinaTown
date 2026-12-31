import test from 'node:test';
import assert from 'node:assert/strict';
import {createParkChessRoomPreview} from '../public/park-chess-room-preview.js';
function fixture(){
 const elements=[];
 const make=tag=>{const el={tag,children:[],attrs:{},hidden:false,textContent:'',setAttribute(k,v){this.attrs[k]=v;if(k==='disabled')this.disabled=true;},append(...children){this.children.push(...children);},replaceChildren(...children){this.children=children;}};elements.push(el);return el;};
 const classes=new Set(),body=make('body');body.classList={add:k=>classes.add(k),remove:k=>classes.delete(k)};
 return {doc:{createElement:make,body},byId:id=>elements.find(e=>e.id===id||e.attrs.id===id),elements,classes};
}
test('online room preview has independent hide/show menu and chat controls, hidden outside preview',()=>{
 const f=fixture();let clicks=0;const room=createParkChessRoomPreview(f.doc,{onMenuToggle:()=>clicks++});
 const menu=f.byId('parkRoomMenuToggle'),dock=f.byId('parkRoomChatDock'),chat=f.byId('parkRoomChat'),toggle=f.byId('parkRoomChatToggle');
 assert.ok(menu.hidden&&dock.hidden&&room.room.hidden);room.open();
 assert.ok(!menu.hidden&&!dock.hidden&&!chat.hidden&&room.active);assert.ok(f.classes.has('park-online-preview'));
 toggle.onclick();assert.ok(chat.hidden);assert.equal(toggle.textContent,'Show Chat Box');assert.equal(menu.textContent,'Hide Menu');
 menu.onclick();assert.equal(clicks,1);room.setMenuVisible(false);assert.equal(menu.textContent,'Show Menu');assert.ok(chat.hidden);
 toggle.onclick();assert.equal(toggle.textContent,'Hide Chat Box');assert.ok(!chat.hidden);assert.equal(menu.textContent,'Show Menu');
 room.close();assert.ok(menu.hidden&&dock.hidden&&room.room.hidden&&!room.active);assert.ok(!f.classes.has('park-online-preview'));
});
test('room roster reflects preview player count and no network actions are available',()=>{
 const f=fixture(),room=createParkChessRoomPreview(f.doc);room.updatePlayers(3,2);
 const players=f.elements.find(e=>e.tag==='ul').children.map(e=>e.textContent);
 assert.equal(players.length,4);assert.match(players[0],/Guest 1 \(you\) · South · Blue/);assert.equal(players.filter(t=>t.startsWith('Waiting')).length,2);assert.equal(players.filter(t=>t.startsWith('AI bot')).length,1);
 for(const label of ['Save name','Copy invite link','Send'])assert.ok(f.elements.find(e=>e.tag==='button'&&e.textContent===label).disabled);
 assert.ok(f.elements.filter(e=>e.tag==='input').every(e=>e.disabled));
});
