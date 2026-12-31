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
