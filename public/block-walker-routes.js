import {STEP_X,STEP_Z,COLS,ROWS,CITY_WIDTH,CITY_DEPTH,northSouth,eastWest} from './layout.js';
import {nsRules,ewRules,isCrossing,alleyAtPosition} from './road-rules.js';
export const AVATAR_NAMES=['M01_Wei','M02_Jun','M03_Ming','M04_Hao','M05_Lin','F01_Mei','F02_Lili','F03_Xinyi','F04_Yan','F05_Lan'];
export const BLUE_COUNT=7, COPIES_PER_DESIGN=3;
const pick=(n,r)=>Math.min(n-1,Math.floor(r()*n));
function sidewalkSide(index,last,r){return index===0?(last===COLS?1:-1):index===last?(last===COLS?-1:1):r()<.5?-1:1;}
function makeWalker(axis,index,side,at,s,d,phase,design){
 const isNS=axis==='z',rule=(isNS?nsRules:ewRules)[index];
 const fixed=(isNS?index*STEP_X:-index*STEP_Z)+side*(rule.half+2);
 const lo=isNS?-CITY_DEPTH+ewRules[ROWS].half:nsRules[0].half;
 const hi=isNS?-ewRules[0].half:CITY_WIDTH-nsRules[COLS].half;
 const a={role:'pedestrian',axis,index,street:(isNS?northSouth:eastWest)[index],fixed,lo,hi,progress:lo+(hi-lo)*at,s,d,phase,design};
 place(a);return a;
}
function place(a){
 if(a.axis==='z'){a.x=a.fixed;a.z=a.progress;a.y=isCrossing(a.x,a.z)?0:.17;a.yaw=a.d===1?0:Math.PI;}
 else{a.x=a.progress;a.z=a.fixed;const c=Math.max(0,Math.min(COLS,Math.round(a.x/STEP_X)));a.y=Math.abs(a.x-c*STEP_X)<nsRules[c].half||alleyAtPosition(a.x,a.z)?0:.17;a.yaw=a.d===1?Math.PI/2:-Math.PI/2;}
}
export function makeBlueWalkers(r=Math.random){
 // Draw a permutation of seven nonoverlapping longitudinal spawn bands.
 const bands=Array.from({length:ROWS},(_,i)=>i);
 for(let i=bands.length-1;i>0;i--){const j=pick(i+1,r);[bands[i],bands[j]]=[bands[j],bands[i]];}
 return northSouth.map((_,i)=>makeWalker('z',i,sidewalkSide(i,COLS,r),(bands[i]+.25+.5*r())/ROWS,.85+i*.065+r()*.035,r()<.5?-1:1,r()*2*Math.PI,'blue'));
}
export function makeAdditionalWalkers(r=Math.random){
 const a=[];
 for(const name of AVATAR_NAMES)for(let k=0;k<COPIES_PER_DESIGN;k++){
  const axis=r()<.5?'z':'x',last=axis==='z'?COLS:ROWS,index=pick(last+1,r);
  a.push(makeWalker(axis,index,sidewalkSide(index,last,r),.02+.96*r(),.75+.65*r(),r()<.5?-1:1,r()*2*Math.PI,name));
 }
 return a;
}
export function advanceBlockWalker(a,dt){
 if(!Number.isFinite(dt)||dt<0)return;
 // Reflect continuously at each endpoint instead of teleporting or changing streets.
 const len=a.hi-a.lo,old=a.progress-a.lo,u=(a.d===1?old:2*len-old)+a.s*dt,r=((u%(2*len))+2*len)%(2*len);
 a.progress=a.lo+(r<=len?r:2*len-r);a.d=r<len?1:-1;
 a.phase=(a.phase+dt*a.s*6)%(2*Math.PI);place(a);
}
