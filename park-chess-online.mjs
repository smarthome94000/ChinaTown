// Task 41: account-free, server-authoritative four-seat chess rooms.
import {Server} from 'socket.io';
import {randomBytes} from 'node:crypto';
import {newGame,play,botMove} from './public/park-vr-chess-core.js';
export function attachParkChessOnline(httpServer,{allowedOrigins=[],botDelay=500}={}){
 const io=new Server(httpServer,{path:'/chess-socket',maxHttpBufferSize:8192,cors:{origin:allowedOrigins},allowRequest:(req,cb)=>cb(null,!req.headers.origin||allowedOrigins.includes(req.headers.origin)||req.headers.origin===`http://${req.headers.host}`||req.headers.origin===`https://${req.headers.host}`)});
 const rooms=new Map();
 const token=()=>randomBytes(24).toString('base64url');
 const nameOf=v=>typeof v==='string'?Array.from(v.trim().replace(/[\u0000-\u001f\u007f]/g,'')).slice(0,32).join(''):'';
 const snapshot=r=>({id:r.id,humanCount:r.humanCount,started:r.started,version:r.version,players:r.players.map(p=>({id:p.id,name:p.name,seat:p.seat,connected:!!p.socket})),state:{...r.game,history:r.game.history.map(({seat,type,from,to,captured})=>({seat,type,from,to,captured}))}});
 function send(r){r.version++;for(const p of r.players){if(p.socket)io.to(p.socket).emit('room:state',snapshot(r));}}
 function schedule(r){clearTimeout(r.timer);if(!r.started||r.game.winner!==null||r.game.draw||r.seats.includes(r.game.turn))return;r.timer=setTimeout(()=>{if(!rooms.has(r.id))return;const m=botMove(r.game);if(m&&play(r.game,m.from,m.to)){send(r);schedule(r)}},botDelay);r.timer.unref?.()}
 function attach(socket,r,p){if(p.socket&&p.socket!==socket.id){const old=io.sockets.sockets.get(p.socket);if(old)old.disconnect(true);}p.socket=socket.id;socket.data.roomId=r.id;socket.data.playerId=p.id;}
 function detach(socket,leave=false){const r=rooms.get(socket.data.roomId);const p=r?.players.find(p=>p.id===socket.data.playerId&&p.socket===socket.id);if(!p)return; p.socket=null;if(leave&&!r.started||leave&&p.seat===null)r.players=r.players.filter(x=>x!==p);delete socket.data.roomId;delete socket.data.playerId;send(r);if(!r.players.some(x=>x.socket)){clearTimeout(r.timer);r.expiry=setTimeout(()=>{if(!r.players.some(x=>x.socket))rooms.delete(r.id)},15*60*1000);r.expiry.unref?.();}}
 function add(socket,r,name){if(r.players.length>=20)throw Error('Room is full');const seat=!r.started?r.seats.find(s=>!r.players.some(p=>p.seat===s)):undefined;const p={id:token(),resume:token(),name:nameOf(name)||'Guest '+(++r.guest),seat:seat??null,socket:null};r.players.push(p);attach(socket,r,p);if(r.seats.every(s=>r.players.some(p=>p.seat===s&&p.socket)))r.started=true;clearTimeout(r.expiry);send(r);schedule(r);return {room:snapshot(r),playerId:p.id,resumeToken:p.resume};}
 io.on('connection',socket=>{
  let last=0,count=0;const handle=(event,fn)=>socket.on(event,(data,ack)=>{if(typeof ack!=='function')return;let now=Date.now();if(now-last>1000){last=now;count=0}if(++count>15)return ack({ok:false,error:'Too many requests'});try{ack({ok:true,...fn(data??{})})}catch(e){ack({ok:false,error:e.message})}});
  const current=()=>{const r=rooms.get(socket.data.roomId),p=r?.players.find(x=>x.id===socket.data.playerId&&x.socket===socket.id);if(!p)throw Error('Join a room first');return {r,p};};
  handle('room:create',({humanCount=4,name,seat=0})=>{if(![2,3,4].includes(humanCount)||![0,1,2,3].includes(seat))throw Error('Invalid room options');if(rooms.size>=200)throw Error('Server room limit reached');detach(socket,true);const id=randomBytes(9).toString('base64url'),order=[seat,(seat+2)%4,(seat+1)%4,(seat+3)%4],r={id,humanCount,seats:order.slice(0,humanCount),players:[],game:newGame(seat),guest:0,version:0,started:false};rooms.set(id,r);return add(socket,r,name)});
  handle('room:join',({id,name,resumeToken})=>{const r=rooms.get(id);if(!r)throw Error('Room not found');if(socket.data.roomId===id&&socket.data.playerId){const {p}=current();return {room:snapshot(r),playerId:p.id,resumeToken:p.resume}}detach(socket,true);if(resumeToken){const p=r.players.find(x=>x.resume===resumeToken);if(!p)throw Error('Invalid guest session');attach(socket,r,p);clearTimeout(r.expiry);if(r.seats.every(s=>r.players.some(p=>p.seat===s&&p.socket)))r.started=true;send(r);schedule(r);return {room:snapshot(r),playerId:p.id,resumeToken:p.resume}}return add(socket,r,name)});
  handle('room:name',({name})=>{const {r,p}=current();const n=nameOf(name);if(!n)throw Error('Enter a display name');p.name=n;send(r);return {room:snapshot(r)}});
  handle('room:move',({from,to,version})=>{const {r,p}=current();if(!r.started)throw Error('Waiting for players');if(p.seat!==r.game.turn)throw Error('Not your turn');if(version!==undefined&&version!==r.version)throw Error('Board has changed');if(!Number.isInteger(from)||!Number.isInteger(to)||from<1||to<1||from>533||to>533||!play(r.game,from,to))throw Error('Illegal move');send(r);schedule(r);return {room:snapshot(r)}});
  handle('room:leave',()=>{detach(socket,true);return {}});
  socket.on('disconnect',()=>detach(socket));
 });
 return {io,close(){for(const r of rooms.values()){clearTimeout(r.timer);clearTimeout(r.expiry)}return new Promise(resolve=>io.close(resolve))}};
}
