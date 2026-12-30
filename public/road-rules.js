import {northSouth,eastWest,GATE_COL,GRANT_ROAD_HALF,STEP_X,STEP_Z} from './layout.js';
const rule=(lanes,...directions)=>Object.freeze({lanes,directions:Object.freeze(directions),half:lanes===2?GRANT_ROAD_HALF:8});
const ns=()=>rule(4,'north','south'),ew=()=>rule(4,'east','west');
export const nsRules=[ns(),ns(),ns(),rule(2,'north'),rule(4,'north'),rule(4,'south'),ns()];
export const ewRules=[ew(),rule(4,'east'),rule(4,'west'),ew(),rule(2,'west'),rule(2,'east'),rule(2,'west'),rule(2,'east'),rule(2,'west'),ew(),ew()];
// Stockton and Sansome retain previous two-way behavior pending user direction.
export const commercial={...rule(2,'west'),name:'Commercial St',row:4.5,westCol:GATE_COL,eastCol:GATE_COL+1};
// North-south passages: grid-aligned, two lanes, southbound only.
// Match Grant's four-unit curb-to-wall sidewalk; leave the other streets unchanged.
export const ALLEY_SIDEWALK_WIDTH=4;
export const COMMERCIAL_SIDEWALK_WIDTH=ALLEY_SIDEWALK_WIDTH;
export const northSouthAlleys=[
 {...rule(2,'south'),name:'Waverly Place',col:2,x:2*STEP_X+54,southRow:4,northRow:6,westSlots:2},
 {...rule(2,'south'),name:'Walter U Lum Place',col:3,x:3*STEP_X+34,southRow:5,northRow:6,westSlots:1},
 {...rule(2,'south'),name:'Wentworth Place',col:3,x:3*STEP_X+34,southRow:6,northRow:7,westSlots:1}
];
export const alleyForBlock=(col,row)=>northSouthAlleys.find(a=>a.col===col&&row>=a.southRow&&row<a.northRow);
export const alleyAtPosition=(x,z,pad=0)=>northSouthAlleys.find(a=>Math.abs(x-a.x)<=a.half+pad&&z<=-a.southRow*STEP_Z&&z>=-a.northRow*STEP_Z);
export function alleyLots(a){
 const left=a.col*STEP_X+(a.col===GATE_COL?8:15),right=(a.col+1)*STEP_X-(a.col===GATE_COL-1?8:15);
 const ranges=[[left,a.x-a.half-ALLEY_SIDEWALK_WIDTH,a.westSlots],[a.x+a.half+ALLEY_SIDEWALK_WIDTH,right,3-a.westSlots]];
 return ranges.flatMap(([lo,hi,count])=>Array.from({length:count},(_,i)=>({x:lo+(hi-lo)*(i+.5)/count,width:(hi-lo)/count})));
}
// Concrete strip bounds stop at the actual cross-street curbs, not a fixed block inset.
export function grantSidewalkSegments(row,side){
 const north=-(row+1)*STEP_Z+ewRules[row+1].half,south=-row*STEP_Z-ewRules[row].half;
 const mid=-commercial.row*STEP_Z;
 return row===Math.floor(commercial.row)&&side===1?[[north,mid-commercial.half],[mid+commercial.half,south]]:[[north,south]];
}
export const roadByName=Object.fromEntries([...northSouth.map((n,i)=>[n,nsRules[i]]),...eastWest.map((n,i)=>[n,ewRules[i]]),[commercial.name,commercial],...northSouthAlleys.map(a=>[a.name,a])]);
export const roadAtRow=r=>r===commercial.row?commercial:ewRules[r];
export const allows=(road,direction)=>road.directions.includes(direction);
export const laneCenters=r=>Array.from({length:r.lanes},(_,i)=>-r.half+(i+.5)*2*r.half/r.lanes);
export function isCrossing(x,z){const r=Math.max(0,Math.min(ewRules.length-1,Math.round(-z/STEP_Z)));return Math.abs(z+r*STEP_Z)<ewRules[r].half||(x>=commercial.westCol*STEP_X&&x<=commercial.eastCol*STEP_X&&Math.abs(z+commercial.row*STEP_Z)<commercial.half);}

// Match the existing four-lane east-west sidewalk, from curb to facade.
export const EW_SIDEWALK_WIDTH=7;
export const facadeSetback=rule=>rule.half+(rule===commercial?COMMERCIAL_SIDEWALK_WIDTH:EW_SIDEWALK_WIDTH);
export function frontage(row,half,isCommercial=false){const street=half?row+1:row,outer=facadeSetback(ewRules[street]);const a=half?STEP_Z-outer:outer,b=isCommercial?STEP_Z/2+(half?1:-1)*facadeSetback(commercial):(half?STEP_Z/2+1:STEP_Z/2-1);const depth=Math.abs(b-a);return {center:-row*STEP_Z-(a+b)/2,depth};}

// Task 50: close the two aligned building gaps immediately east of Grant on either side of Commercial Street.
// Preserve the western (Grant-facing) edge and both north/south street-facing depths.
export function commercialGapFootprint(row,col,slot,x,width){
 const extended=row===Math.floor(commercial.row)&&col===commercial.westCol&&slot===0;
 return {x:x+(extended?3.5:0),width:width+(extended?7:0),extended};
}
