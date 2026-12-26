import {STEP_X,STEP_Z} from './layout.js';
import {nsRules,roadAtRow,allows} from './road-rules.js';
// Six separated neighborhood circuits. Adjacent circuits use opposite lanes of shared roads.
const LANE=2,RADIUS=3,SPEED=8;
const paint=['#f4f4f1','#a7cde2'];
function circuit(c0,c1,r0,r1){
 if(!allows(nsRules[c0],'north')||!allows(nsRules[c1],'south')||!allows(roadAtRow(r0),'west')||!allows(roadAtRow(r1),'east'))throw Error('Illegal traffic route');
 const L=c0*STEP_X+(c0===3?2:LANE),R=c1*STEP_X-LANE,B=-r0*STEP_Z-LANE,N=-r1*STEP_Z+LANE;
 const points=[];
 // Clockwise, right-hand traffic: north on west street, east on north street.
 const corners=[[L+RADIUS,N+RADIUS,Math.PI],[R-RADIUS,N+RADIUS,-Math.PI/2],[R-RADIUS,B-RADIUS,0],[L+RADIUS,B-RADIUS,Math.PI/2]];
 for(const [x,z,a] of corners)for(let j=0;j<=8;j++){const t=a+j*Math.PI/16;points.push([x+RADIUS*Math.cos(t),z+RADIUS*Math.sin(t)]);}
 const segments=[];let length=0;
 for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);segments.push({a,dx,dz,start:length,l});length+=l;}
 return {points,segments,length,streets:{west:c0,east:c1,south:r0,north:r1},legs:[{axis:'ns',index:c0,direction:'north'},{axis:'ew',index:r1,direction:'east'},{axis:'ns',index:c1,direction:'south'},{axis:'ew',index:r0,direction:'west'}]};
}
// Northbound Kearny enters Commercial westbound, then Grant northbound.
function commercialCircuit(){
 const nodes=[[4,4],[4,4.5],[3,4.5],[3,5],[5,5],[5,4]];
 const legs=nodes.map(([c,r],i)=>{const [nc,nr]=nodes[(i+1)%nodes.length],axis=c===nc?'ns':'ew',index=axis==='ns'?c:r,direction=axis==='ns'?(nr>r?'north':'south'):(nc>c?'east':'west');if(!allows(axis==='ns'?nsRules[index]:roadAtRow(index),direction))throw Error('Illegal Commercial route');return {axis,index,direction};});
 const v={north:[0,-1],east:[1,0],south:[0,1],west:[-1,0]};
 const points=[];
 nodes.forEach(([c,r],i)=>{const a=v[legs[(i+nodes.length-1)%nodes.length].direction],b=v[legs[i].direction];const x=c*STEP_X-LANE*(a[1]+b[1]),z=-r*STEP_Z+LANE*(a[0]+b[0]);const A=[x-RADIUS*a[0],z-RADIUS*a[1]],B=[x+RADIUS*b[0],z+RADIUS*b[1]];for(let j=0;j<=12;j++){const k=j/12,h=1-k;points.push([h*h*A[0]+2*h*k*x+k*k*B[0],h*h*A[1]+2*h*k*z+k*k*B[1]]);}});
 const segments=[];let length=0;for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);segments.push({a,dx,dz,start:length,l});length+=l;}return {points,segments,length,legs};
}

export function fleetPlan(){
 // Grant (column 3) is only a west circuit boundary: all Grant traffic travels north.
 const regions=[[3,5,0,1,2],[4,6,2,3,2],[3,5,4.5,5,2],[0,2,6,7,1],[3,5,8,9,2],[0,2,9,10,1]];
 const fleet=[];
 for(let j=0;j<regions.length;j++){const [c0,c1,r0,r1,count]=regions[j],route=j===2?commercialCircuit():circuit(c0,c1,r0,r1);for(let k=0;k<count;k++){const n=fleet.length;fleet.push({name:'Waymo '+(n+1),color:paint[n%2],route,region:j,distance:route.length*((k/count+0.17+j*.11)%1),speed:SPEED});}}
 return fleet;
}
export function trafficPose(route,distance){
 const s=((distance%route.length)+route.length)%route.length;
 const p=route.segments.find(q=>s<q.start+q.l)||route.segments.at(-1);
 const t=(s-p.start)/p.l;
 return {x:p.a[0]+p.dx*t,z:p.a[1]+p.dz*t,yaw:Math.atan2(-p.dx,-p.dz)};
}
export function advanceTraffic(vehicle,dt){
 const moved=vehicle.speed*Math.max(0,Math.min(.05,dt));
 vehicle.distance=(vehicle.distance+moved)%vehicle.route.length;
 return {...trafficPose(vehicle.route,vehicle.distance),moved};
}
