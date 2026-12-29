import {ewRules,nsRules} from './road-rules.js';
import {STEP_X,STEP_Z,COLS,ROWS,GATE_COL,northSouth,eastWest} from './layout.js';
// Four independent fingerposts, labelled on both faces. Traffic signals are omitted.
export const SIGN_CURB_INSET=.3048,SIGN_LIFT=.3048;
export const SIGN_HEIGHT=7.2+SIGN_LIFT, BLADE_WIDTH=2.6,BLADE_HEIGHT=.64,BLADE_DEPTH=.075;
export function intersectionSigns(col,row){
 const ix=col*STEP_X,iz=-row*STEP_Z;
 // Task 35: keep the pole center one foot inside the existing east-side sidewalk edge.
 // At the south perimeter Grant's east sidewalk begins eight meters from the centerline.
 const grant=col===GATE_COL;
 const sidewalkEdge=grant&&row===0?8:nsRules[col].half;
 let dz=ewRules[row].half===4?8:grant?9:13;
 // The outer southeast corner has no paved sidewalk; use the adjacent northeast corner.
 if(col===COLS&&row===0)dz=-13;
 // The outer north/south sidewalk starts eight meters beyond the cross-street center.
 else if(col===COLS&&dz===8)dz+=SIGN_CURB_INSET;
 const pole={x:ix+sidewalkEdge+SIGN_CURB_INSET,z:iz+dz,height:SIGN_HEIGHT};
 const blades=[
  ['east',eastWest[row],0,5.75],['west',eastWest[row],Math.PI,5.75],
  ['north',northSouth[col],Math.PI/2,6.55],['south',northSouth[col],-Math.PI/2,6.55]
 ].map(([direction,name,rotation,baseY])=>{
  const y=baseY+SIGN_LIFT;
  const x=pole.x+Math.cos(rotation)*(BLADE_WIDTH/2+.12),z=pole.z-Math.sin(rotation)*(BLADE_WIDTH/2+.12);
  const faces=[1,-1].map(side=>({name,x:x+side*Math.sin(rotation)*(BLADE_DEPTH/2+.002),y,z:z+side*Math.cos(rotation)*(BLADE_DEPTH/2+.002),rotation:rotation+(side===-1?Math.PI:0),tip:side===1?'right':'left'}));
  return {direction,name,rotation,x,y,z,faces};
 });
 return {col,row,pole,blades};
}
export function allIntersectionSigns(){return Array.from({length:(COLS+1)*(ROWS+1)},(_,i)=>intersectionSigns(i%(COLS+1),Math.floor(i/(COLS+1))));}
const polygon=[[-.5,-.5],[.39,-.5],[.5,0],[.39,.5],[-.5,.5]];
function bladeGeometry(T){
 const shape=new T.Shape();
 polygon.forEach(([x,y],i)=>shape[i?'lineTo':'moveTo'](x*BLADE_WIDTH,y*BLADE_HEIGHT));shape.closePath();
 const g=new T.ExtrudeGeometry(shape,{depth:BLADE_DEPTH,bevelEnabled:false,steps:1});g.translate(0,0,-BLADE_DEPTH/2);return g;
}
function nameTexture(T,name,tip,canvasFactory){
 const canvas=canvasFactory();canvas.width=768;canvas.height=192;
 const c=canvas.getContext('2d'),W=768,H=192;
 const points=polygon.map(([x,y])=>[(tip==='right'?x:-x)*W+W/2,H/2-y*H]);
 const trace=(inset=0)=>{c.beginPath();points.forEach(([x,y],i)=>{const px=x+(W/2-x)*inset,py=y+(H/2-y)*inset;c[i?'lineTo':'moveTo'](px,py);});c.closePath();};
 trace();c.fillStyle='#21603d';c.fill();trace(.09);c.strokeStyle='#f7f5e9';c.lineWidth=5;c.stroke();
 c.fillStyle='#fffdf3';c.textAlign='center';c.textBaseline='middle';c.font='bold 83px Arial, sans-serif';
 c.fillText(name,W/2+(tip==='right'?-25:25),H/2,W-138);
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;return tex;
}
export function renderStreetSigns(T,scene,plans=allIntersectionSigns(),canvasFactory=()=>document.createElement('canvas')){
 const metal=new T.MeshStandardMaterial({color:'#26523f',roughness:.72}),body=new T.MeshStandardMaterial({color:'#17462f',roughness:.72});
 const obj=new T.Object3D();
 function batch(name,geometry,mat,items){
  const mesh=new T.InstancedMesh(geometry,mat,items.length);mesh.name=name;
  items.forEach((p,i)=>{obj.position.set(p.x,p.y,p.z);obj.rotation.set(p.rx??0,p.rotation??0,0);obj.scale.set(1,1,1);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});
  mesh.computeBoundingSphere();scene.add(mesh);return mesh;
 }
 batch('street name poles',new T.CylinderGeometry(.095,.12,SIGN_HEIGHT,10),metal,plans.map(p=>({...p.pole,y:SIGN_HEIGHT/2})));
 batch('street sign collars',new T.CylinderGeometry(.15,.15,.13,10),metal,plans.flatMap(p=>[5.75,6.55,6.95,7.12].map(y=>({...p.pole,y:y+SIGN_LIFT}))));
 const blades=plans.flatMap(p=>p.blades);
 batch('four-way street name blades',bladeGeometry(T),body,blades);
 const faces=new Map();for(const b of blades)for(const f of b.faces){const key=f.name+'|'+f.tip;if(!faces.has(key))faces.set(key,[]);faces.get(key).push(f);}
 const plane=new T.PlaneGeometry(BLADE_WIDTH,BLADE_HEIGHT);
 for(const list of faces.values()){
  const {name,tip}=list[0],map=nameTexture(T,name,tip,canvasFactory);
  batch('street name: '+name+' '+tip,plane,new T.MeshBasicMaterial({map,alphaTest:.5,side:T.FrontSide}),list);
 }
 return {plans,blades:blades.length,faces:blades.length*2};
}
