import {STEP_X, STEP_Z, northSouth, eastWest} from './layout.js';
import {nsRules, ewRules} from './road-rules.js';
import {SIGN_HEIGHT} from './street-signs.js';

// Task 26: visual pilot only. No changes to vehicle or pedestrian movement.
export const SIGNAL_SETBACK = .6096; // two feet, measured from each curb to pole center
export const SIGNAL_POLE = Object.freeze({height:SIGN_HEIGHT, topRadius:.095, bottomRadius:.12, color:'#26523f'});
const directions = Object.freeze({west:-Math.PI/2, south:0});

export function kearnyClaySignalPlan(){
 const col = northSouth.indexOf('Kearny St'), row = eastWest.indexOf('Clay St');
 const x = col * STEP_X, z = -row * STEP_Z;
 const dx = nsRules[col].half + SIGNAL_SETBACK, dz = ewRules[row].half + SIGNAL_SETBACK;
 const head = facing => ({facing, yaw:directions[facing], aspect:facing==='west'?'red':'green'});
 return [
  {corner:'NE', x:x+dx, z:z-dz, heads:[head('west'),head('south')]},
  {corner:'NW', x:x-dx, z:z-dz, heads:[head('west')]},
  {corner:'SW', x:x-dx, z:z+dz, heads:[head('west')]}
 ];
}

export function renderKearnyClaySignals(T,scene){
 const existing = scene.getObjectByName('Task 26 Kearny and Clay signal pilot');
 if(existing) return existing;
 const root = new T.Group();
 root.name='Task 26 Kearny and Clay signal pilot';
 const poleMat=new T.MeshStandardMaterial({color:SIGNAL_POLE.color,roughness:.72});
 const caseMat=new T.MeshStandardMaterial({color:'#26332e',roughness:.65});
 const darkMat=new T.MeshStandardMaterial({color:'#111917',roughness:.78});
 const colors={red:'#ff3232',yellow:'#ffc52c',green:'#26e86a'};
 const dimColors={red:'#421616',yellow:'#493b13',green:'#103b20'};
 const active={},inactive={};
 for(const name of Object.keys(colors)){
  active[name]=new T.MeshStandardMaterial({color:colors[name],emissive:colors[name],emissiveIntensity:1.4,roughness:.42});
  inactive[name]=new T.MeshStandardMaterial({color:dimColors[name],roughness:.55});
 }
 const poleGeo=new T.CylinderGeometry(SIGNAL_POLE.topRadius,SIGNAL_POLE.bottomRadius,SIGNAL_POLE.height,10);
 const collarGeo=new T.CylinderGeometry(.15,.15,.13,10);
 const housingGeo=new T.BoxGeometry(.52,1.42,.22);
 const faceGeo=new T.BoxGeometry(.46,1.35,.035);
 const bracketGeo=new T.BoxGeometry(.14,.14,.40);
 const ringGeo=new T.CylinderGeometry(.205,.205,.065,20);
 const lensGeo=new T.SphereGeometry(.169,20,12);
 const visorGeo=new T.CylinderGeometry(.205,.205,.17,20,1,true,Math.PI/2,Math.PI);
 function add(parent,name,geo,mat,x,y,z){
  const m=new T.Mesh(geo,mat);m.name=name;m.position.set(x,y,z);parent.add(m);return m;
 }
 const H=SIGNAL_POLE.height;
 for(const plan of kearnyClaySignalPlan()){
  const pole=new T.Group();pole.name=plan.corner+' signal pole';pole.position.set(plan.x,0,plan.z);root.add(pole);
  add(pole,'matching street-sign shaft',poleGeo,poleMat,0,H/2,0);
  add(pole,'mounting collar',collarGeo,poleMat,0,H-1.02,0);
  for(const h of plan.heads){
   const head=new T.Group();head.name=h.facing+'-facing signal';head.rotation.y=h.yaw;head.position.y=H-1.02;pole.add(head);
   add(head,'mounting bracket',bracketGeo,poleMat,0,0,.21);
   add(head,'signal housing',housingGeo,caseMat,0,0,.43);
   add(head,'signal face',faceGeo,darkMat,0,0,.55);
   for(const [i,color] of ['red','yellow','green'].entries()){
    const y=(1-i)*.43;
    const ring=add(head,color+' bezel',ringGeo,darkMat,0,y,.59);ring.rotation.x=Math.PI/2;
    const lens=add(head,color+' lens',lensGeo,h.aspect===color?active[color]:inactive[color],0,y,.627);
    lens.scale.z=.25;
    const visor=add(head,color+' visor',visorGeo,darkMat,0,y,.66);visor.rotation.x=Math.PI/2;
   }
  }
 }
 scene.add(root);return root;
}
