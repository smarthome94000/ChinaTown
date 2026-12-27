import {isCrossing} from './road-rules.js';
// Original angular pedestrians, modeled from primitives. Shared instancing keeps
// the whole crowd to two draw calls, with independent gait and clothing colors.
const OUTFITS=[
 ['#b84450','#283d53','casual'],['#306b79','#46515e','jacket'],['#ce983c','#303e50','sweater'],
 ['#82528c','#7c8996','casual'],['#377b59','#c1b18e','hoodie'],['#b95272','#3b4858','skirt'],
 ['#e0e3df','#303540','tie'],['#28374b','#293545','suit'],['#c77552','#404c55','jacket'],
 ['#315c9c','#303842','sweater'],['#bd8b31','#6f755d','casual'],['#626d79','#343844','hoodie'],
 ['#a53a48','#4d6481','jacket'],['#9e496c','#405d76','skirt'],['#548b83','#283936','casual'],
 ['#6e435b','#565e70','sweater'],['#ddd9c9','#243e5e','jacket'],['#df8853','#505d59','hoodie'],
 ['#3c4b68','#b6b5ae','casual'],['#9b4f43','#363b49','suit'],['#849951','#323b45','jacket'],
 ['#476f75','#635447','skirt'],['#224d64','#3c454f','tie'],['#ad677f','#52687c','hoodie']
];
const SKINS=['#e9c5a7','#b78260','#885c44','#d4a280','#f0d2b8','#654536'];
const HAIRS=['#29252a','#594033','#a35c3e','#c3a369','#77777b','#302823'];
export function npcStyle(i,role='pedestrian'){
 const outfitIndex=role==='clerk'?(6+i*3)%OUTFITS.length:i%OUTFITS.length;
 const outfit=OUTFITS[outfitIndex];
 // Explicit authored character identities; wardrobe is not used to infer gender.
 const gender=[0,3,5,8,10,12,13,15,17,19,21,23].includes(outfitIndex)?'woman':'man';
 return {top:outfit[0],bottom:outfit[1],kind:outfit[2],skin:SKINS[(i*5+Math.floor(i/7))%SKINS.length],
 hair:HAIRS[(i*7+Math.floor(i/5))%HAIRS.length],haircut:['short','side','long','crest','short','bob'][i%6],
 gender,expression:['neutral','smile','gentle'][i%3],eyeColor:['#483829','#514434','#405b68','#596147'][i%4],beard:gender==='man'&&i%5===1,
 glasses:i%7===2||i%13===5,scale:.92+(i*17%11)*.018,role};
}
// Face features are solid low-poly pieces, not billboards; they turn with each head.
function shade(hex,factor){return '#'+[1,3,5].map(n=>Math.round(parseInt(hex.slice(n,n+2),16)*factor).toString(16).padStart(2,'0')).join('');}
export function npcFaceParts(s){
 const p=[],f=s.gender==='woman',eyeX=f?.065:.071,eyeH=f?.032:.027;
 const add=(feature,x,y,z,w,h,d,color,rz=0,shape='box')=>p.push({feature,x,y,z,w,h,d,color,rz,joint:'',shape});
 const brow=shade(s.hair,.76),lip=shade(s.skin,f?.58:.60),nose=shade(s.skin,.91);
 for(const side of [-1,1]){
  const x=side*eyeX;
  add('ear',side*(f?.154:.17),1.602,0,.045,.073,.073,s.skin,0,'bevel');
  add('eye',x,1.64,-.148,.059,eyeH,.020,'#e9e6dd');
  add('iris',x,1.64,-.160,.025,.025,.010,s.eyeColor);
  add('pupil',x,1.64,-.167,.013,.018,.006,'#242329');
  add('brow',x,1.678,-.15,.065,f?.012:.020,.018,brow,side*(f?.10:.025));
  if(s.glasses){
   const frame='#31343a';
   for(const dy of [-.027,.027])add('glasses',x,1.64+dy,-.177,.082,.010,.012,frame);
   for(const dx of [-.037,.037])add('glasses',x+dx,1.64,-.177,.010,.055,.012,frame);
   add('glasses-arm',side*.126,1.65,-.095,.012,.013,.16,frame);
  }
 }
 if(s.glasses)add('glasses-bridge',0,1.646,-.177,.055,.01,.012,'#31343a');
 add('nose',0,1.595,-.151,f?.044:.053,.065,.057,nose,0,'bevel');
 if(s.beard){
  add('beard',0,1.492,-.139,.119,.048,.032,s.hair,0,'bevel');
  for(const side of [-1,1])add('beard',side*.065,1.51,-.139,.035,.061,.029,s.hair);
 }
 add('mouth',0,1.541,-.156,f?.082:.088,.016,.012,lip);
 if(s.expression!=='neutral'){
  for(const side of [-1,1])add('smile',side*.043,1.547,-.155,.026,.013,.012,lip,side*.40);
 }
 if(f)add('lower-lip',0,1.53,-.153,.061,.012,.012,shade(s.skin,.79));
 return p;
}
export function npcParts(s){
 const p=[]; const add=(x,y,z,w,h,d,color,joint='',shape='box')=>p.push({x,y,z,w,h,d,color,joint,shape});
 const {skin,hair,top,bottom,kind}=s;
 // Face points -Z, matching the street movement heading.
 add(0,1.61,0,s.gender==='woman'?.32:.35,.31,.30,skin,'','bevel');
 add(0,1.447,0,.13,.12,.14,skin);
 add(0,1.769,.018,.35,.085,.32,hair);
 add(0,1.66,.129,.34,.22,.085,hair);
 if(s.haircut==='long'||s.haircut==='bob'){
  for(const x of [-.154,.154])add(x,1.52,.065,.065,s.haircut==='long'?.39:.27,.25,hair);
 }else if(s.haircut==='crest'){add(-.045,1.832,.015,.20,.07,.25,hair);}
 else if(s.haircut==='side'){add(-.09,1.72,-.121,.19,.075,.075,hair);}
 else add(-.04,1.733,-.13,.24,.07,.06,hair);
 p.push(...npcFaceParts(s));
 add(0,1.215,0,.46,.47,.27,top,'','bevel');
 add(0,.952,0,.37,.18,.25,bottom);
 add(0,1.00,0,.36,.044,.245,kind==='hoodie'?top:'#504036');
 if(kind==='skirt')add(0,.78,0,.43,.43,.29,bottom,'','bevel');
 if(kind==='jacket'||kind==='suit'||kind==='tie'){
  add(0,1.25,-.128,.14,.35,.021,'#e5dfd6');
  if(kind!=='jacket')add(0,1.24,-.144,.047,.25,.018,'#943c42');
  else add(0,1.25,-.145,.016,.34,.016,'#9fa9ae');
 }else if(kind==='hoodie'){
  add(0,1.425,.105,.27,.18,.14,top,'','bevel');
  for(const x of [-.055,.055])add(x,1.29,-.135,.017,.20,.02,'#e1e4dc');
  add(0,1.07,-.133,.19,.095,.026,top);
 }else add(0,1.423,-.09,.18,.058,.13,shade(top,.82));
 for(const side of [-1,1]){
  const a=side<0?'armL':'armR', l=side<0?'legL':'legR',x=side*.135;
  add(side*.267,1.277,0,.177,.27,.185,top,a);
  add(side*.286,1.059,0,.153,.222,.158,s.shortSleeves?skin:top,a);
  if(!s.shortSleeves)add(side*.29,.965,0,.157,.045,.158,shade(top,.77),a);
  add(side*.29,.90,0,.112,.12,.12,skin,a,'bevel');
  add(x,.66,0,.177,.47,.205,kind==='skirt'?'#31343b':bottom,l);
  add(x,.29,0,.160,.40,.184,kind==='shorts'?skin:kind==='skirt'?'#31343b':bottom,l);
  add(x,.075,-.048,.17,.15,.265,kind==='casual'||kind==='hoodie'?'#c7c7bf':'#32363a',l,'bevel');
 }
 return p;
}
export function advanceNpc(p,dt,depth,stepZ=80){
 if(p.role==='clerk')return;
 p.z+=dt*p.s*p.d;
 if(p.z>7)p.z=-depth+5;
 if(p.z< -depth)p.z=6;
 p.phase=(p.phase+dt*p.s*6)%(2*Math.PI);
 // Road crossing at existing sidewalk routes: use road rather than curb height.
 p.y=isCrossing(p.x,p.z)?0:.17;
}
export function createNpcCrowd(T,scene,agents){
 const geometries={box:new T.BoxGeometry(1,1,1),bevel:new T.BoxGeometry(1,1,1)};
 // Small corner chamfers with crisp flat-shaded faces.
 const g=new T.CylinderGeometry(.66,.66,1,8,1,false,Math.PI/8);
 g.scale(.82,1,.82); geometries.bevel.dispose(); geometries.bevel=g;
 const material=new T.MeshStandardMaterial({color:0xffffff,roughness:.88,flatShading:true});
 const descriptors=[];
 for(let i=0;i<agents.length;i++){
  const agent=agents[i],style={...npcStyle(agent.styleIndex??i,agent.role),...agent.look};
  const parts=npcParts(style);
  if(agent.design==='Girl 4')for(const x of [-.115,.115])
   parts.push({x,y:1.84,z:0,w:.11,h:.12,d:.07,rz:Math.PI/4,color:style.top,joint:'',shape:'box'});
  if(agent.design==='Girl 1'||agent.design==='Girl 2')for(const x of [-.115,.08])for(const y of [1.12,1.31])
   for(const [dx,dy] of [[0,.025],[0,-.025],[.025,0],[-.025,0],[0,0]])
    parts.push({x:x+dx,y:y+dy,z:-.14,w:.025,h:.025,d:.016,color:dx||dy?'#fff6ee':'#ffbe28',joint:'',shape:'box'});
  descriptors.push({agent,style,parts});
 }
 const batches={};
 for(const shape of Object.keys(geometries)){
  const count=descriptors.reduce((n,d)=>n+d.parts.filter(p=>p.shape===shape).length,0);
  const mesh=new T.InstancedMesh(geometries[shape],material,count);mesh.name='NPC crowd '+shape;
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);batches[shape]=mesh;
 }
 const slots={box:0,bevel:0};
 for(const d of descriptors)for(const p of d.parts){p.slot=slots[p.shape]++;batches[p.shape].setColorAt(p.slot,new T.Color(p.color));}
 const root=new T.Object3D(),part=new T.Object3D(),m=new T.Matrix4();
 function update(){
  for(const {agent:a,style:s,parts} of descriptors){
   const walk=a.role!=='clerk',wave=walk?Math.sin(a.phase||0):0;
   root.position.set(a.x,a.y??0,a.z);root.rotation.set(0,a.yaw??(walk&&a.d!==1?0:Math.PI),0);
   root.scale.setScalar(s.scale);root.updateMatrix();
   for(const p of parts){
    const angle=p.joint==='legL'?wave*.38:p.joint==='legR'?-wave*.38:p.joint==='armL'?-wave*.32:p.joint==='armR'?wave*.32:0;
    const pivot=p.joint.startsWith('arm')?1.40:.88;
    const dy=p.y-pivot,cs=Math.cos(angle),sn=Math.sin(angle);
    part.position.set(p.x,pivot+dy*cs-p.z*sn,dy*sn+p.z*cs);
    part.rotation.set(angle,0,p.rz??0);part.scale.set(p.w,p.h,p.d);part.updateMatrix();
    m.multiplyMatrices(root.matrix,part.matrix);batches[p.shape].setMatrixAt(p.slot,m);
   }
  }
  for(const mesh of Object.values(batches))mesh.instanceMatrix.needsUpdate=true;
 }
 update();
 return {update,batches,descriptors};
}

