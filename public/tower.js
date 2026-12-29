// Task 38. Local origin at plaza level, west is -X.
export function tower(T,scene,rect,registerWindows,x,z){
 const root=new T.Group();
 root.name='600 Montgomery • Transamerica Tower';
 root.position.set(x,.23,z);
 scene.add(root);
 const stone='#eee9dc',metal='#aebdc9',glass='#526b80',trim='#394850';
 const batches=new Map(),up=new T.Vector3(0,1,0);
 function part(c,a,b,w,d=w){
   const p=new T.Vector3(...a),q=new T.Vector3(...b),v=q.clone().sub(p);
   const scale=new T.Vector3(w,v.length(),d);
   const matrix=new T.Matrix4().compose(p.lerp(q,.5),new T.Quaternion().setFromUnitVectors(up,v.normalize()),scale);
   if(!batches.has(c))batches.set(c,[]);
   batches.get(c).push(matrix);
 }
 function box(c,u,y,v,w,h,d){part(c,[u,y-h/2,v],[u,y+h/2,v],w,d)}
 const H=4*34.55, crown=104, radius=y=>.5+(H-y)*.096;
 const lobby='#567482',light='#ffdda0';
 box(lobby,0,4,0,19,8,19);
 rect(x,z,19,19);
 for(const sign of [-1,1]){
   for(const swap of [false,true]){
     const point=(u,y,r)=>swap?[sign*r,y,u]:[u,y,sign*r];
     for(let i=-9;i<=9;i++)box(trim,...point(i,3.9,9.51),.09,7.8,.09);
     for(let i=0;i<=5;i++){
       const a=-15+6*i,b=a*13/15;
       const p=point(a,3.4,15),foot=point(a,0,15);
       if(!swap||(i>0&&i<5))part(stone,foot,p,.83);
       if(!swap||(i>0&&i<5))rect(x+foot[0],z+foot[2],.85,.85);
       part(stone,p,point(b,8,13),.51);
       if(i<5){
         const next=point(a+6,3.4,15);
         part(stone,p,next,.68);
         part(stone,p,point(b+5.2,8,13),.42);
         part(stone,next,point(b,8,13),.42);
       }
     }
     part(stone,point(-13,8,13),point(13,8,13),.78);
     part(stone,point(13,8,13),point(radius(137.6),137.6,radius(137.6)),.29);
   }
 }
 // West vestibule, bronze frames and canopy
 box(trim,-11.5,3,0,4.3,.2,5.8);
 box(light,-11.55,2.88,0,4,.05,5.4);
 for(const v of [-2,0,2])box(stone,-9.69,1.45,v,.22,2.9,.13);
 for(const v of [-.22,.22])box(light,-9.75,1.2,v,.07,.75,.06);
 const shell=(lo,hi,c)=>{
   const g=new T.CylinderGeometry(radius(hi)*Math.SQRT2,radius(lo)*Math.SQRT2,hi-lo,4,1,false,Math.PI/4);
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color:c,flatShading:true}));
   m.position.y=(hi+lo)/2;root.add(m);return m;
 };
 shell(8,crown,stone);
 const cap=shell(crown,137.6,metal);
 for(let i=0;i<46;i++){
   const y=9.15+i*2.06,r=radius(y),n=Math.floor((2*r-.6)/1.03);
   box(stone,0,y-.79,0,2*r+.44,.25,2*r+.44);
   for(const s of [-1,1])for(let j=0;j<n;j++){
     const pitch=(2*r-.62)/n,u=(j+.5-n/2)*pitch;
     box(glass,u,y,s*r,pitch-.15,1.29,.18);
     if(y<69||Math.abs(u)>2.1)box(glass,s*r,y,u,.18,1.29,pitch-.15);
   }
 }
 for(const s of [-1,1]){
   box(stone,s*5.52,86.5,0,3.5,35,4.3);
   box(metal,s*5.52,104.1,0,3.55,.22,4.35);
   for(let i=0;i<16;i++)box(metal,s*7.28,70+i*2.06,0,.045,.045,4.28);
 }
 for(let y=105;y<137;y+=1.62)box(trim,0,y,0,2*radius(y)+.05,.045,2*radius(y)+.05);
 const beacon=new T.Mesh(new T.SphereGeometry(.31,12,8),new T.MeshBasicMaterial({color:0xffffff}));
 beacon.position.y=H-.31;root.add(beacon);
 const cube=new T.BoxGeometry(),materials=new Map();
 for(const [c,rows] of batches){
   const mat=new T.MeshStandardMaterial({color:c,roughness:c===glass?.22:.72});
   materials.set(c,mat);
   const m=new T.InstancedMesh(cube,mat,rows.length);
   rows.forEach((matrix,i)=>m.setMatrixAt(i,matrix));
   root.add(m);
   if(c===glass)registerWindows(m,c);
 }
 return on=>{
   materials.get(lobby).emissive.set(on?0xffbd70:0);
   materials.get(light).emissive.set(on?0xffe6ad:0);
   cap.material.emissive.set(on?0x526380:0);
   beacon.material.color.set(on?0xffffff:0xb7c7cd);
   beacon.material.color.multiplyScalar(on?5:1);
 };
}
