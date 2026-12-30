// Golden Harvest Market: tabletop-only integration of the owner's Cyber Chess game.
// World axes in Chinatown: +x east, +z south. Visual facing does not change game rules.
export const MARKET_CHESS_SPEC = Object.freeze({
  defaultSeat: 0,
  firstTurn: 0,
  tableWidth: 0.762,
  tableDepth: 0.762,
  tableHeight: 1.016,
  approximateWallOffset: 3.048,
  visualFacing: Object.freeze(['south','north','north','north']),
  facingYaw: Object.freeze([0, Math.PI, Math.PI, Math.PI]), // for models whose front is +Z
  vrEnabled: false
});
export function marketChessCenterFromBeams(corners) {
  if (!Array.isArray(corners) || ![3,4].includes(corners.length) || corners.some(p=>!Number.isFinite(p.x)||!Number.isFinite(p.z))) throw new Error('Three or four beam positions required');
  // With three rectangular corner posts, the longest pair is the diagonal.
  // Reject non-rectangular or coincident input rather than inventing a center.
  if (corners.length === 3) {
    const pairs = [[0,1],[0,2],[1,2]].map(([i,j])=>({i,j,d:(corners[i].x-corners[j].x)**2+(corners[i].z-corners[j].z)**2})).sort((a,b)=>b.d-a.d);
    const [{i,j,d},b,c]=pairs;
    if (c.d <= 1e-10 || Math.abs(d-b.d-c.d) > 0.02*d) throw new Error('Three beams must form rectangular corners');
    return {x:(corners[i].x+corners[j].x)/2,z:(corners[i].z+corners[j].z)/2};
  }
  return {x:corners.reduce((n,p)=>n+p.x,0)/4,z:corners.reduce((n,p)=>n+p.z,0)/4};
}

const names = ["North", "East", "South", "West"];
const forward = [[0,1],[-1,0],[0,-1],[1,0]];
const key = (x,y) => x + 27*y;
function zone(x,y) {
  if(x<0||x>=16||y<0||y>=16) return -2;
  if(x>=4&&x<12) return y<4?0:y>=12?2:-1;
  return y>=4&&y<12?(x<4?3:1):-2;
}
const points=[];
for(let y=0;y<16;y++) for(let x=0;x<16;x++) if(zone(x,y)!==-2) points.push([x,y]);
const ids = new Map(points.map(([x,y],index)=>[key(x,y),index+1]));

const pieceNames={G:'King',Q:'Queen',T:'Rook',N:'Knight',B:'Bishop',P:'Pawn'};
const values={G:100,Q:9,T:5,N:3,B:3,P:1};
function createGame(onChange,scheduleBots=true){
 let pieces,active,turn,direction,openingSeat,bots,selected,remote,timer,match,history,quiet,draw;
 const undo=[];
 function state(){
  return {pieces:[...pieces],active:[...active],turn,direction,openingSeat,bots:[...bots],history:history.slice(),quiet,draw};
 }
 function restore(s){
  pieces=new Map(s.pieces);active=new Set(s.active);bots=new Set(s.bots);
  ({turn,direction,openingSeat,quiet=0,draw=false}=s);
  history=s.history.slice();selected=null;
 }
 function reset(seat=0,first=seat<0?0:seat,dir=1,botSeats=seat<0?[]:[0,1,2,3].filter(i=>i!==seat),mode=null){
  pieces=new Map();
  for(let side=0;side<4;side++)for(let i=0;i<8;i++)for(let d=0;d<2;d++){
   let x=i+4,y=d;
   for(let j=0;j<side;j++)[x,y]=[15-y,x];
   const type=d?'P':(side%2?'TNBGQBNT':'TNBQGBNT')[i];
   pieces.set(key(x,y),{side,x,y,type,court:true});
  }
  active=new Set([0,1,2,3]);turn=openingSeat=first;direction=dir;bots=new Set(botSeats);
  match=mode;remote=selected=null;history=[];quiet=undo.length=0;draw=false;render();
 }
 function pattern(p,x,y,attack=false){
  const dx=x-p.x,dy=y-p.y,a=Math.abs(dx),b=Math.abs(dy);
  if(!Number.isInteger(x)||!Number.isInteger(y)||zone(x,y)===-2||!(a+b))return false;
  const target=pieces.get(key(x,y));
  if(!attack&&target?.side===p.side)return false;
  switch(p.type){
   case 'G':return Math.max(a,b)===1;
   case 'N':return a*b===2;
   case 'P':{
    const [u,v]=forward[p.side],step=dx*u+dy*v;
    if(zone(p.x,p.y)===-1)return a+b===1&&(zone(x,y)!==p.side||!!target);
    if(attack||target)return step===1&&a===1&&b===1;
    return (a===0||b===0)&&(step===1||(!p.moved&&step===2&&!pieces.has(key(p.x+u,p.y+v))));
   }
   case 'T':if(a&&b)return false;break;
   case 'B':if(a!==b)return false;break;
   case 'Q':if(a&&b&&a!==b)return false;break;
   default:return false;
  }
  for(let n=1;n<Math.max(a,b);n++){
   const i=p.x+n*Math.sign(dx),j=p.y+n*Math.sign(dy);
   if(zone(i,j)===-2||pieces.has(key(i,j)))return false;
  }
  return true;
 }
 function attacked(side,x,y){
  for(const p of pieces.values())if(p.side!==side&&pattern(p,x,y,true))return true;
  return false;
 }
 function king(side){return [...pieces.values()].find(p=>p.side===side&&p.type==='G')}
 function check(side){const k=king(side);return !k||attacked(side,k.x,k.y)}
 function legal(p,x,y){
  if(!pattern(p,x,y))return false;
  const to=key(x,y),target=pieces.get(to);
  if(target?.type==='G')return false;
  const old=pieces;pieces=new Map(old);pieces.delete(key(p.x,p.y));pieces.set(to,{...p,x,y});
  const safe=!check(p.side);pieces=old;return safe;
 }
 function* moves(side){
  for(const p of pieces.values())if(p.side===side)for(const [x,y] of points)if(legal(p,x,y))yield [p,x,y];
 }
 function over(){return active.size<2||draw}
 function human(){return !over()&&(remote?(remote.freestyle?remote.seat!==null:remote.seat===turn)&&!remote.busy?.():!bots.has(turn))}
 function play(p,x,y){
  if(remote){selected=null;render();remote.move([p.x,p.y,x,y]);return}
  if(scheduleBots&&!bots.has(turn))undo.push(state());
  const to=key(x,y),from=key(p.x,p.y),target=pieces.get(to);
  const promote=p.type==='P'&&[y,15-x,15-y,x][p.side]===15;
  const depth=[y,15-x,15-y,x][p.side],bestDepth=Math.max(depth,p.bestDepth??1);
  pieces.delete(from);pieces.set(to,{...p,x,y,bestDepth,moved:true,type:promote?'Q':p.type});
  history.push(names[turn]+' '+pieceNames[p.type]+' '+ids.get(from)+(target?' × ':' → ')+ids.get(to)+(promote?' = Queen':''));
  selected=null;quiet=target||(p.type==='P'&&bestDepth>(p.bestDepth??1))?0:quiet+1;
  do{
   do{turn=(turn+direction+4)%4}while(!active.has(turn));
   if(active.size===1||!moves(turn).next().done)break;
   history.push(names[turn]+(check(turn)?' checkmated':' stalemated')+' · eliminated');
   active.delete(turn);
   for(const [k,q] of pieces)if(q.side===turn)pieces.delete(k);
  }while(true);
  draw=active.size>1&&quiet>=(active.size===2?40:120);
  render();
 }
 function bot(){
  let best=-Infinity,pick;
  for(const m of moves(turn)){
   const [p,x,y]=m,t=pieces.get(key(x,y)),[u,v]=forward[turn];
   const score=(t?values[t.type]*10:0)+Math.random()*2+(p.type==='P'?1:0)+.12*((x-p.x)*u+(y-p.y)*v)
    -(attacked(turn,x,y)?values[p.type]*6:0)+(attacked(turn,p.x,p.y)?values[p.type]*3:0);
   if(score>best){best=score;pick=m}
  }
  if(pick)play(...pick);
  return !!pick;
 }
 function render(){
  clearTimeout(timer);onChange();
  if(scheduleBots&&!remote&&match==='running'&&over()&&bots.size===4){
    timer=setTimeout(()=>reset(-1,openingSeat,direction,[...bots],'running'),6000);
   }else if(scheduleBots&&!remote&&!over()&&bots.has(turn)&&match!=='paused')timer=setTimeout(bot,match==='running'?5000+Math.random()*3000:750);
 }
 function grabbable(x,y){const p=pieces.get(key(x,y));return human()&&p?.side===turn?p:null}
 function choose(x,y){
  if(!human())return;
  const p=grabbable(x,y);
  if(!p&&selected&&legal(selected,x,y))return play(selected,x,y);
  selected=p===selected?null:p;render();
 }
 return {reset,choose,grabbable,exportState:state,
  loadState(s,connection=null){restore(s);remote=connection;match=null;undo.length=0;render()},
  applyMove([a,b,x,y]){
   const p=pieces.get(key(a,b));
   if(over()||p?.side!==turn||!legal(p,x,y))return false;
   play(p,x,y);return true;
  },
  playBots(){while(!remote&&!over()&&bots.has(turn)&&bot()){}},
  lift(p){if(grabbable(p.x,p.y)===p){selected=p;render()}},
  drop(p,pt){if(selected!==p)return;if(pt&&human()&&legal(p,...pt))play(p,...pt);else this.clearSelection()},
  clearSelection(){selected=null;render()},
  takeBack(){if(this.undoReady){restore(undo.pop());render()}},
  get undoReady(){return !remote&&undo.length>0},
  get botMatchRunning(){return match==='running'&&!over()},
  get order(){return Array.from({length:4},(_,i)=>names[(openingSeat+i*direction+4)%4]).join(' → ')},
  get history(){return history.slice(-40)},
  get focusPoint(){const k=king(turn);return k?[k.x,k.y]:[7,7]},
  describe(x,y){const p=pieces.get(key(x,y));return p?names[p.side]+' '+pieceNames[p.type]:'Empty square'},
  get pieces(){return pieces},get selected(){return selected},
  get destinations(){return selected?points.filter(pt=>legal(selected,...pt)):[]},
  get message(){
   if(draw)return 'Draw · No progress';
   if(active.size===1)return names[turn]+' wins';
   if(match==='paused')return 'Press New game to start the bots';
   return names[turn]+' to move'+(bots.has(turn)?' · A.i Bot':'')+(check(turn)?' · Check':'')+(selected?' · '+pieceNames[selected.type]+' selected':'');
  }
 };
}
export {createGame,names,points,zone,key,pieceNames};
