import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {io as client} from 'socket.io-client';
import {attachParkChessOnline} from '../park-chess-online.mjs';
import {moves} from '../public/park-vr-chess-core.js';
const request=(socket,event,data)=>new Promise((resolve,reject)=>socket.timeout(3000).emit(event,data,(err,result)=>err?reject(err):resolve(result)));
async function connect(url,transport='websocket'){const socket=client(url,{path:'/chess-socket',transports:[transport],forceNew:true,reconnection:false});await new Promise((resolve,reject)=>{socket.once('connect',resolve);socket.once('connect_error',reject)});return socket;}
async function until(predicate){for(let i=0;i<100;i++){if(predicate())return;await new Promise(r=>setTimeout(r,10));}throw Error('Room update did not arrive');}
test('five independent guests: saved renames, three moves per active seat, spectator and reconnect',async t=>{
 const server=createServer(),relay=attachParkChessOnline(server);await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port,sockets=[],latest=[];
 t.after(async()=>{for(const socket of sockets)socket.disconnect();await relay.close()});
 for(let i=0;i<5;i++){const socket=await connect(url,i===4?'polling':'websocket');sockets.push(socket);socket.on('room:state',r=>latest[i]=r);}
 const players=[];let created=await request(sockets[0],'room:create',{humanCount:4,name:'Jade'});assert.equal(created.ok,true);const id=created.room.id;players.push(created);
 for(const [index,name] of ['Lotus','Dragon','Lantern','Phoenix'].entries()){const result=await request(sockets[index+1],'room:join',{id,name});assert.equal(result.ok,true);players.push(result);}
 await until(()=>latest.length===5&&latest.every(r=>r?.players.length===5));
 assert.equal(sockets[4].io.engine.transport.name,'polling');t.diagnostic('Fifth guest connected over HTTP polling fallback');
 assert.deepEqual(latest[0].players.map(p=>p.seat),[0,2,1,3,null]);
 const same=async result=>{assert.equal(result.ok,true,result.error);await until(()=>latest.every(r=>r?.version===result.room.version));for(const r of latest)assert.deepEqual(r,result.room);};
 for(const name of ['one','two']){const r=await request(sockets[0],'room:name',{name});await same(r);assert.equal(r.room.players[0].name,name);t.diagnostic('All five guests see host rename: '+name);}
 for(let i=1;i<5;i++){const r=await request(sockets[i],'room:name',{name:'Guest '+(i+1)+' updated'});await same(r);assert.equal(r.room.players[i].name,'Guest '+(i+1)+' updated');}
 const counts=[0,0,0,0];for(let i=0;i<12;i++){const r=latest[0],s=r.state.turn,p=r.players.findIndex(x=>x.seat===s),m=moves(r.state.board,s).find(x=>r.state.board[x.from]?.type==='soldier')??moves(r.state.board,s)[0];assert.ok(m);
  if(i===0){assert.equal((await request(sockets[4],'room:move',m)).ok,false);assert.equal((await request(sockets[1],'room:move',m)).ok,false);assert.equal((await request(sockets[p],'room:move',{from:0,to:534})).ok,false);}
  await same(await request(sockets[p],'room:move',{...m,version:r.version}));counts[s]++;t.diagnostic('Seat '+s+': '+m.from+' → '+m.to);
 }
 assert.deepEqual(counts,[3,3,3,3]);assert.equal(latest[0].state.history.length,12);
 const old=sockets[0];old.disconnect();const replacement=await connect(url);sockets.push(replacement);replacement.on('room:state',r=>latest[0]=r);
 const resumed=await request(replacement,'room:join',{id,resumeToken:players[0].resumeToken});await same(resumed);assert.equal(resumed.playerId,players[0].playerId);assert.equal(resumed.room.players[0].name,'two');assert.equal(resumed.room.state.history.length,12);
});
