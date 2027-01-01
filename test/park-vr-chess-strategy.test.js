import test from 'node:test';
import assert from 'node:assert/strict';
import {AI_STRATEGY,POINTS,setup,rotate,idAt,legal,targets,newGame,botMove,play} from '../public/park-vr-chess-core.js';
const loc=(s,r,c)=>idAt(...rotate(r,c,s));
const blank=()=>Array(534).fill(null);
const put=(b,s,r,c,type)=>{const i=loc(s,r,c);b[i]={seat:s,type};return i};
test('board topology and setup preserved',()=>{assert.equal(POINTS.length,533);assert.equal(setup().filter(Boolean).length,88)});
for(let s=0;s<4;s++)test('pawn home and battle movement seat '+s,()=>{
 const b=blank();put(b,s,0,13,'king');let p=put(b,s,6,12,'soldier');
 assert(legal(b,p,loc(s,7,12)));assert(!legal(b,p,loc(s,6,13)));assert(!legal(b,p,loc(s,5,12)));
 b[p]=null;p=put(b,s,7,12,'soldier');
 assert(!legal(b,p,loc(s,6,12)));b[loc(s,6,12)]={seat:(s+1)%4,type:'soldier'};assert(!legal(b,p,loc(s,6,12)));
 assert(legal(b,p,loc(s,7,13)));assert(legal(b,p,loc(s,8,12)));assert(!legal(b,p,loc(s,8,13)));
 b[p]=null;p=put(b,s,8,12,'soldier');assert(legal(b,p,loc(s,7,12)));
 b[p]=null;p=put(b,s,20,12,'soldier');assert(legal(b,p,loc(s,19,12)));assert(legal(b,p,loc(s,20,13)));
 b[p]=null;p=put(b,s,13,7,'soldier');assert(legal(b,p,loc(s,13,6)));
});
test('six strategy weights',()=>assert.deepEqual(AI_STRATEGY,{soldier:[.7,.3],car:[.35,.65],horse:[.6,.4],guard:[.9,.1],elephant:[.9,.1],cannon:[.65,.35]}));
test('car makes safe backward capture and avoids defended lower piece',()=>{
 const b=blank();put(b,0,0,13,'king');const car=put(b,0,17,12,'car');const target=put(b,1,12,11,'soldier'); // use world coordinates for capture
 b[target]=null;const t=idAt(12,12);b[t]={seat:1,type:'horse'};
 const s={board:b,turn:0,history:[]};assert.deepEqual(botMove(s,()=>0),{from:car,to:t});
 b[idAt(12,15)]={seat:1,type:'car'};assert.notDeepEqual(botMove(s,()=>0),{from:car,to:t});
});
test('cannon avoids defended lower piece',()=>{
 const b=blank();put(b,0,0,13,'king');const c=put(b,0,12,12,'cannon');put(b,0,14,12,'soldier');const t=idAt(16,12);b[t]={seat:1,type:'horse'};b[idAt(16,15)]={seat:1,type:'car'};assert(legal(b,c,t));assert.notDeepEqual(botMove({board:b,turn:0,history:[]},()=>0),{from:c,to:t});
});
test('stranded car and cannon return from inactive enemy side',()=>{for(const type of ['car','cannon']){const b=blank();put(b,0,0,13,'king');const from=put(b,0,24,12,type);const m=botMove({board:b,turn:0,history:[]},()=>0);assert.equal(m.from,from);assert(POINTS[m.to-1].r<=19)}});
test('AI moves legal through 16 turns',()=>{const s=newGame();for(let i=0;i<16;i++){const m=botMove(s,()=>.5);assert(m);assert(legal(s.board,m.from,m.to));assert(play(s,m.from,m.to));}});

test('horse attacks an invading car on its home board',()=>{
 const b=blank();put(b,0,0,13,'king');const h=put(b,0,4,10,'horse');const target=idAt(2,11);b[target]={seat:1,type:'car'};assert.deepEqual(botMove({board:b,turn:0,history:[]},()=>0),{from:h,to:target});
});
test('defensive bodyguard or elephant blocks check even if exposed',()=>{
 for(const type of ['guard','elephant']){
 const b=blank();put(b,0,0,13,'king'); b[idAt(7,13)]={seat:1,type:'car'};
 const from=type==='guard'?put(b,0,0,12,type):put(b,0,0,11,type);
 const to=idAt(type==='guard'?1:2,13);assert(legal(b,from,to));
 const m=botMove({board:b,turn:0,history:[]},()=>0);assert(m);assert(legal(b,m.from,m.to));
 }
});
