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
 return {points,segments,length,streets:{west:c0,east:c1,south:r0,north:r1}};
}
export function fleetPlan(){
 // Grant (column 3) is only a west circuit boundary: all Grant traffic travels north.
 const regions=[[3,4,0,1,2],[4,6,2,3,2],[3,4,4.5,5,2],[0,2,6,7,1],[3,4,8,9,2],[4,6,9,10,1]];
 const fleet=[];
 for(let j=0;j<regions.length;j++){const [c0,c1,r0,r1,count]=regions[j],route=circuit(c0,c1,r0,r1);for(let k=0;k<count;k++){const n=fleet.length;fleet.push({name:'Waymo '+(n+1),color:paint[n%2],route,region:j,distance:route.length*((k/count+0.17+j*.11)%1),speed:SPEED});}}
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
