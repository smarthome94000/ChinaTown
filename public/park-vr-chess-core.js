// Task 41.Chess.VR Chess — original four-sided Xiangqi rules preview.
export const SEATS=['North','East','South','West'];
export const COLORS=['#242a30','#dc7ba9','#245fba','#d5a143'];
export const GLYPHS={car:'車',horse:'馬',guard:'士',elephant:'象',king:'將',cannon:'炮',soldier:'兵'};
export const BACK=['car','horse','car','guard','elephant','guard','king','guard','elephant','guard','car','horse','car'];
export const POINTS=[], IDS=new Map();
export const valid=(r,c)=>Number.isInteger(r)&&Number.isInteger(c)&&r>=0&&r<27&&c>=0&&c<27&&((r>=7&&r<=19)||(c>=7&&c<=19));
for(let r=0;r<27;r++)for(let c=0;c<27;c++)if(valid(r,c)){const p={r,c,id:POINTS.length+1};POINTS.push(p);IDS.set(r+','+c,p.id);}
export const idAt=(r,c)=>IDS.get(r+','+c);
export const point=id=>POINTS[id-1];
export function rotate(r,c,n){for(let i=0;i<(n+4)%4;i++)[r,c]=[c,26-r];return [r,c]}
export const local=(r,c,s)=>rotate(r,c,4-s); // North-aligned coordinates: forward = increasing row.
export function setup(){const board=Array(534).fill(null);for(let s=0;s<4;s++){
 const put=(r,c,type)=>{const id=idAt(...rotate(r,c,s));board[id]={seat:s,type};};
 BACK.forEach((type,i)=>put(0,7+i,type));
 for(const c of [8,18])put(2,c,'cannon');
 for(let c=7;c<=19;c+=2)put(4,c,'soldier');
 }return board}
export function newGame(first=0,direction=1){return {board:setup(),turn:first,direction:direction===-1?-1:1,active:[true,true,true,true],history:[],winner:null,draw:false}}
const pieceAt=(board,r,c)=>board[idAt(r,c)]||null;
function screens(board,a,b){const dr=Math.sign(b.r-a.r),dc=Math.sign(b.c-a.c);let r=a.r+dr,c=a.c+dc,n=0;while(r!==b.r||c!==b.c){if(!valid(r,c))return Infinity;if(pieceAt(board,r,c))n++;r+=dr;c+=dc}return n}
function pseudo(board,from,to){
 const a=point(from),b=point(to),p=board[from],q=board[to];if(!a||!b||!p||from===to||q?.seat===p.seat)return false;
 const dr=b.r-a.r,dc=b.c-a.c,ar=Math.abs(dr),ac=Math.abs(dc);
 const [r,c]=local(a.r,a.c,p.seat),[rr,cc]=local(b.r,b.c,p.seat);
 switch(p.type){
  case 'car':return (dr===0||dc===0)&&screens(board,a,b)===0;
  case 'cannon':return (dr===0||dc===0)&&screens(board,a,b)===(q?1:0);
  case 'horse':return ((ar===2&&ac===1)||(ar===1&&ac===2))&&!pieceAt(board,a.r+(ar===2?Math.sign(dr):0),a.c+(ac===2?Math.sign(dc):0));
  case 'elephant':return ar===2&&ac===2&&rr<=6&&!pieceAt(board,a.r+dr/2,a.c+dc/2);
  case 'guard':return ar===1&&ac===1&&rr<=2&&Math.abs(cc-13)<=3;
  case 'king':return (ar+ac===1&&rr<=2&&Math.abs(cc-13)<=1)||(q?.type==='king'&&(dr===0||dc===0)&&screens(board,a,b)===0);
  case 'soldier':return r<7 ? rr===r+1&&cc===c : rr>=7&&ar+ac===1; // Battle Zone: no return home.
  default:return false;
 }
}
export function inCheck(board,seat){const king=board.findIndex(p=>p?.seat===seat&&p.type==='king');if(king<1)return true;return POINTS.some(({id})=>board[id]&&board[id].seat!==seat&&pseudo(board,id,king))}
export function legal(board,from,to){if(!pseudo(board,from,to))return false;const p=board[from],next=board.slice();next[to]=p;next[from]=null;return !inCheck(next,p.seat)}
export function moves(board,seat){const result=[];for(const {id} of POINTS)if(board[id]?.seat===seat)for(const {id:to} of POINTS)if(legal(board,id,to))result.push({from:id,to});return result}
export function targets(board,from){return POINTS.filter(p=>legal(board,from,p.id)).map(p=>p.id)}
function nextSeat(s){for(let i=1;i<=4;i++){const n=(s.turn+s.direction*i+4)%4;if(s.active[n])return n}return s.turn}
function eliminate(s,seat){s.active[seat]=false;s.board=s.board.map(p=>p?.seat===seat?null:p)}
export function play(s,from,to){
 if(s.winner!==null||s.draw||s.board[from]?.seat!==s.turn||!legal(s.board,from,to))return false;
 const captured=s.board[to];s.history.push({board:s.board.slice(),turn:s.turn,active:s.active.slice(),from,to,seat:s.turn,winner:s.winner,draw:s.draw,type:s.board[from].type,captured});
 s.board[to]=s.board[from];s.board[from]=null;
 if(captured?.type==='king')eliminate(s,captured.seat);
 for(let count=0;count<4;count++){const alive=s.active.filter(Boolean).length;if(alive===1){s.winner=s.active.indexOf(true);break}if(!alive){s.draw=true;break}
  s.turn=nextSeat(s);if(moves(s.board,s.turn).length)break;eliminate(s,s.turn);
 }return true
}
export function undo(s){const h=s.history.pop();if(!h)return false;s.board=h.board;s.turn=h.turn;s.active=h.active;s.winner=h.winner;s.draw=h.draw;return true}
// Four-bot exhibition rule: count completed turns, not full two-player rounds.
export const AI_STALEMATE_MOVES=20;
export function aiRestartReason(s){
 if(s.winner!==null)return 'winner';
 if(s.draw)return 'draw';
 if(s.active.filter(Boolean).length!==2||s.history.length<AI_STALEMATE_MOVES)return null;
 const recent=s.history.slice(-AI_STALEMATE_MOVES);
 return recent.every(h=>!h.captured&&h.active.filter(Boolean).length===2)?'no-capture':null;
}
export function undoFour(s){let count=0;while(count<4&&undo(s))count++;return count}
const VALUES={king:5000,car:95,cannon:52,horse:45,elephant:22,guard:18,soldier:12};
// Strategy weights, not rigid move quotas. King's legal safety remains mandatory.
export const AI_STRATEGY=Object.freeze({soldier:[.70,.30],car:[.35,.65],horse:[.60,.40],guard:[.90,.10],elephant:[.90,.10],cannon:[.65,.35]});
const zone=(id,seat)=>{const p=point(id),[r,c]=local(p.r,p.c,seat);return r<7?'home':r<=19&&c>=7&&c<=19?'battle':'enemy'};
const distance=(a,b)=>Math.abs(a.r-b.r)+Math.abs(a.c-b.c);
function attacked(board,id,seat,enemies){return enemies.some(e=>board[e]&&board[e].seat!==seat&&pseudo(board,e,id))}
function protects(board,from,to,seat){const old=board[to];if(!old||old.seat!==seat)return false;board[to]={...old,seat:(seat+1)%4};const result=pseudo(board,from,to);board[to]=old;return result}
function defenseValue(board,from,seat,type,friends,enemies,king){
 const here=point(from);let score=0;
 for(const id of friends){if(id===from||!board[id])continue;
  if(protects(board,from,id,seat)){
   const value=board[id].type==='king'?20:Math.min(12,VALUES[board[id].type]*.12);
   score+=value*(attacked(board,id,seat,enemies)?2:1);
  }
 }
 if(king>0&&['guard','elephant','soldier'].includes(type)){
  const p=board[from];board[from]=null;
  if(attacked(board,king,seat,enemies))score+=45; // physical block of a king attack
  board[from]=p;
  score+=Math.max(0,10-distance(here,point(king)))*.8;
 }
 if(type==='cannon'&&zone(from,seat)==='home'){
  const [r,c]=local(here.r,here.c,seat);
  if(friends.some(i=>{const p=board[i];if(p?.type!=='soldier')return false;const pt=point(i),[rr,cc]=local(pt.r,pt.c,seat);return rr>r&&cc===c}))score+=10;
 }
 return score;
}
export function botMove(s,random=Math.random){
 const list=moves(s.board,s.turn),seat=s.turn;
 const friends=POINTS.filter(({id})=>s.board[id]?.seat===seat).map(p=>p.id);
 const enemies=POINTS.filter(({id})=>s.board[id]&&s.board[id].seat!==seat).map(p=>p.id);
 const king=friends.find(id=>s.board[id].type==='king')||0,checked=inCheck(s.board,seat);
 const prior=new Map(), last=s.history||[];
 let best=null,score=-Infinity;
 for(const m of list){
  const p=s.board[m.from],q=s.board[m.to],a=point(m.from),b=point(m.to),[ar]=local(a.r,a.c,seat),[br]=local(b.r,b.c,seat);
  const weights=AI_STRATEGY[p.type]||[.5,.5], [def,off]=weights;
  const board=s.board.slice();board[m.to]=p;board[m.from]=null;
  if(q?.type==='king')for(const e of enemies)if(board[e]?.seat===q.seat)board[e]=null;
  const nextFriends=friends.map(i=>i===m.from?m.to:i);
  const threatened=attacked(board,m.to,seat,enemies), wasThreatened=attacked(s.board,m.from,seat,enemies);
  const fromZone=zone(m.from,seat),toZone=zone(m.to,seat);
  const precious=p.type==='car'||p.type==='cannon';
  const lower=q&&(p.type==='car'?['horse','elephant','guard','soldier'].includes(q.type):['horse','elephant','soldier'].includes(q.type));
  // Never choose an avoidable unsafe lower-piece trade; king emergencies still have a legal fallback.
  let value=0,attack=0,defense=0;
  if(q?.type==='king')attack+=3000;
  else if(q)attack+=VALUES[q.type]*1.3;
  const enemyKingPressure=enemies.some(e=>board[e]?.type==='king'&&pseudo(board,m.to,e));
  if(enemyKingPressure&&!threatened)attack+=p.type==='car'?32:16;
  if(!prior.has(m.from))prior.set(m.from,defenseValue(s.board,m.from,seat,p.type,friends,enemies,king));
  defense+=defenseValue(board,m.to,seat,p.type,nextFriends,enemies,p.type==='king'?m.to:king)-prior.get(m.from);
  if(wasThreatened&&!threatened)defense+=VALUES[p.type]*.45;
  if(p.type==='horse'&&toZone==='home'){
   // An invading car/cannon is a defensive target, not a reason to abandon home.
   if(q&&['car','cannon'].includes(q.type))defense+=60;
   for(const e of enemies)if(board[e]&&['car','cannon'].includes(board[e].type)&&zone(e,seat)==='home'&&pseudo(board,m.to,e))defense+=25;
  }
  if(['soldier','horse','guard','elephant','cannon'].includes(p.type)){
   if(fromZone==='home'&&toZone!=='home')defense-=p.type==='soldier'?27:18;
   if(fromZone!=='home'&&toZone==='home')defense+=15;
   if(p.type==='soldier'&&fromZone==='home'&&!q)defense-=9;
  }
  if(precious&&fromZone==='enemy'&&!threatened){
   if(toZone!=='enemy')defense+=32;
   else defense+=Math.max(0,distance(a,{r:13,c:13})-distance(b,{r:13,c:13}))*2;
  }
  if(p.type==='car'&&!threatened&&fromZone!=='enemy')attack+=Math.max(0,br-ar)*.5;
  if(p.type==='elephant'&&ar===0&&br===2&&defense>=0)defense+=7;
  value+=attack*off+defense*def;
  if(threatened){
   const sacrifice=checked&&['guard','elephant','soldier'].includes(p.type);
   value-=precious?VALUES[p.type]*1.8:VALUES[p.type]*(sacrifice?.12:.65);
   if(precious&&lower)value-=10000;
   if(precious&&q?.type!=='king'&&enemyKingPressure)value-=80;
  }
  // Discourage repetitive reversals and idle shuffling, without overriding legality.
  if(last.slice(-16).some(h=>h.seat===seat&&h.from===m.to&&h.to===m.from&&!h.captured))value-=12;
  if(p.type==='king')value=(q?VALUES[q.type]*1.4:0)+(br-ar)*.22+(threatened?-VALUES[p.type]*.45:0); // retain king's prior scoring
  value+=random()*1.5;
  if(value>score){score=value;best=m}
 }
 return best;
}
