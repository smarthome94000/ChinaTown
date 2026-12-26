import {STEP_X,STEP_Z,COLS,ROWS,northSouth,eastWest} from './layout.js';
// Four independent fingerposts, labelled on both faces. The old 3.6-unit
// traffic signal pole remains separate; the new name pole is exactly 7.2.
export const SIGN_HEIGHT=7.2, SIGNAL_HEIGHT=3.6, BLADE_WIDTH=2.6,BLADE_HEIGHT=.64,BLADE_DEPTH=.075;
export function intersectionSigns(col,row){
 const ix=col*STEP_X,iz=-row*STEP_Z;
 // Left (west) of the existing signal as seen from its lens-facing south side.
 const pole={x:ix+8,z:iz+13,height:SIGN_HEIGHT},signal={x:ix+9,z:iz+9,height:SIGNAL_HEIGHT};
 const blades=[
  ['east',eastWest[row],0,5.75],['west',eastWest[row],Math.PI,5.75],
  ['north',northSouth[col],Math.PI/2,6.55],['south',northSouth[col],-Math.PI/2,6.55]
 ].map(([direction,name,rotation,y])=>{
  const x=pole.x+Math.cos(rotation)*(BLADE_WIDTH/2+.12),z=pole.z-Math.sin(rotation)*(BLADE_WIDTH/2+.12);
  const faces=[1,-1].map(side=>({name,x:x+side*Math.sin(rotation)*(BLADE_DEPTH/2+.002),y,z:z+side*Math.cos(rotation)*(BLADE_DEPTH/2+.002),rotation:rotation+(side===-1?Math.PI:0),tip:side===1?'right':'left'}));
  return {direction,name,rotation,x,y,z,faces};
 });
 return {col,row,pole,signal,blades,lights:['#df402f','#f0ac32','#38a66b'].map((color,i)=>({color,y:3.59-i*.26}))};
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
 const dark=new T.MeshStandardMaterial({color:'#263431',roughness:.78}),silver=new T.MeshStandardMaterial({color:'#485956',roughness:.8});
 const obj=new T.Object3D();
 function batch(name,geometry,mat,items){
  const mesh=new T.InstancedMesh(geometry,mat,items.length);mesh.name=name;
  items.forEach((p,i)=>{obj.position.set(p.x,p.y,p.z);obj.rotation.set(p.rx??0,p.rotation??0,0);obj.scale.set(1,1,1);obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);});
  mesh.computeBoundingSphere();scene.add(mesh);return mesh;
 }
 batch('street name poles',new T.CylinderGeometry(.095,.12,SIGN_HEIGHT,10),metal,plans.map(p=>({...p.pole,y:SIGN_HEIGHT/2})));
 batch('street sign collars',new T.CylinderGeometry(.15,.15,.13,10),metal,plans.flatMap(p=>[5.75,6.55,6.95,7.12].map(y=>({...p.pole,y}))));
 const blades=plans.flatMap(p=>p.blades);
 batch('four-way street name blades',bladeGeometry(T),body,blades);
 const faces=new Map();for(const b of blades)for(const f of b.faces){const key=f.name+'|'+f.tip;if(!faces.has(key))faces.set(key,[]);faces.get(key).push(f);}
 const plane=new T.PlaneGeometry(BLADE_WIDTH,BLADE_HEIGHT);
 for(const list of faces.values()){
  const {name,tip}=list[0],map=nameTexture(T,name,tip,canvasFactory);
  batch('street name: '+name+' '+tip,plane,new T.MeshBasicMaterial({map,alphaTest:.5,side:T.FrontSide}),list);
 }
 // Existing signal location, plus the missing amber lens. No changes to
 // vehicle AI or traffic timing: these are visual signal fixtures.
 batch('separate traffic signal poles',new T.CylinderGeometry(.075,.09,SIGNAL_HEIGHT,8),silver,plans.map(p=>({...p.signal,y:SIGNAL_HEIGHT/2})));
 batch('traffic signal housings',new T.BoxGeometry(.36,.94,.36),dark,plans.map(p=>({...p.signal,y:3.34})));
 for(const [i,color] of ['#df402f','#f0ac32','#38a66b'].entries()){
  batch('traffic signal '+['red','amber','green'][i],new T.CylinderGeometry(.087,.087,.045,12),new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:.22}),plans.map(p=>({x:p.signal.x,y:p.lights[i].y,z:p.signal.z+.19,rx:Math.PI/2})));
 }
 return {plans,blades:blades.length,faces:blades.length*2};
}
