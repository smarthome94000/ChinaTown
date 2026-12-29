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
  case 'soldier':return (rr===r+1&&cc===c)||(r>=7&&rr===r&&Math.abs(cc-c)===1);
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
export function botMove(s,random=Math.random){
 const list=moves(s.board,s.turn);let best=null,score=-Infinity;
 for(const m of list){const p=s.board[m.from],q=s.board[m.to],a=point(m.from),b=point(m.to),[ar]=local(a.r,a.c,p.seat),[br]=local(b.r,b.c,p.seat);
  const board=s.board.slice();board[m.to]=p;board[m.from]=null;
  const threatened=POINTS.some(({id})=>board[id]&&board[id].seat!==p.seat&&pseudo(board,id,m.to));
  const value=(q?VALUES[q.type]*1.4:0)+(br-ar)*.22+(threatened?-VALUES[p.type]*.45:0)+random()*3;
  if(value>score){score=value;best=m}
 }return best
}
