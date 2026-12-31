import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createGuestRelay} from '../guest-online.mjs';
import {onlineRelay,PRODUCTION_ORIGIN,ONLINE_RELAY} from '../public/online-relay.js';
test('published city and chess can target the separate HTTPS relay; local dev stays local',()=>{
 assert.equal(onlineRelay(PRODUCTION_ORIGIN),ONLINE_RELAY);
 assert.equal(onlineRelay('http://localhost:4173'),'http://localhost:4173');
 assert.equal(onlineRelay(PRODUCTION_ORIGIN,'https://example.com/'),'https://example.com');
});
test('five independent city avatars join as guests and receive three position updates from every other guest',async t=>{
 const relay=createGuestRelay(),server=createServer(async(req,res)=>{if(!await relay(req,res)){res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const url='http://127.0.0.1:'+server.address().port;
 async function call(path,body,token){const res=await fetch(url+'/api/guest/'+path,{method:'POST',headers:{Origin:PRODUCTION_ORIGIN,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});assert.equal(res.status,200);assert.equal(res.headers.get('access-control-allow-origin'),PRODUCTION_ORIGIN);return res.json();}
 const guests=[];for(const [i,avatar] of [2,4,5,6,7].entries()){const state={x:i,z:-10,y:0,yaw:0,avatar,stance:'stand',visible:true};const data=await call('join',{room:'test-five',state});guests.push({state,...data});}
 assert.equal(new Set(guests.map(g=>g.self)).size,5);
 for(let round=1;round<=3;round++){for(const guest of guests){guest.state.x+=1;await call('sync',{state:guest.state},guest.token)}for(const guest of guests){const snap=await call('sync',{state:guest.state},guest.token);assert.equal(snap.players.length,4);for(const other of guests.filter(g=>g!==guest)){const seen=snap.players.find(p=>p.id===other.self);assert.equal(seen.x,other.state.x);assert.equal(seen.avatar,other.state.avatar)}}t.diagnostic('All five avatars synchronized at movement step '+round);}
 for(const guest of guests)await call('leave',{},guest.token);
});

test('five-person invite room enforces capacity, broadcasts names and isolates public guests',async t=>{
 const relay=createGuestRelay(),server=createServer(async(req,res)=>{if(!await relay(req,res)){res.writeHead(404);res.end()}});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));t.after(()=>new Promise(r=>server.close(r)));
 const url='http://127.0.0.1:'+server.address().port,state={x:1,z:-10,y:0,yaw:0,avatar:2,stance:'stand',visible:true};
 async function call(path,body,token,status=200){const res=await fetch(url+'/api/guest/'+path,{method:'POST',headers:{Origin:PRODUCTION_ORIGIN,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body)});assert.equal(res.status,status);return res.json();}
 const host=await call('create',{state,capacity:5});assert.equal(host.name,'Guest 1');assert.equal(host.capacity,5);assert.match(host.room,/^room-[a-f0-9]{16}$/);
 const guests=[host];for(let i=1;i<5;i++){const g=await call('join',{state,room:host.room});assert.equal(g.name,'Guest '+(i+1));assert.equal(g.capacity,5);guests.push(g);}
 await call('join',{state,room:host.room},null,409);
 await call('join',{state,room:'room-missing'},null,404);
 const outsider=await call('join',{state,room:'public'});assert.equal(outsider.players.length,0);
 await call('name',{name:'one'},host.token);await call('name',{name:'two'},guests[1].token);
 await call('name',{name:' '},host.token,400);
 for(const g of guests){const snap=await call('sync',{state},g.token);const names=[snap.name,...snap.players.map(p=>p.name)];assert.equal(names.length,5);assert.ok(names.includes('one'));assert.ok(names.includes('two'));}
 await call('leave',{},guests[4].token);const replacement=await call('join',{state,room:host.room});assert.equal(replacement.players.length,4);
 for(const g of [...guests.slice(0,4),replacement,outsider])await call('leave',{},g.token);
});
