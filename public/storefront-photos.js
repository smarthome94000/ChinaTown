// Task 16: reusable ground-floor storefront photo panels.
export const STOREFRONT_FILES=[
 "11.webp",
 "067c3e1f-ff70-4e23-8597-a447addd3209.webp",
 "22.webp",
 "33.webp",
 "3cbf9cf4-9958-4e85-80a1-e7c4343ca62b.webp",
 "3d43668b-ed94-4e25-a0dd-1c90ddae5c88.webp",
 "44.webp",
 "534a89e1-55dc-4981-ba9b-2f8f2111178e.webp",
 "55.webp",
 "5a41b6be-8dbf-4113-99cd-72f0fc3e59c8.webp",
 "6370287e-ce82-46bc-b801-0c63b7ec667c.webp",
 "709f76c6-c05c-4162-8263-03e1b2e64520.webp",
 "7c67a354-67dd-44c8-8153-77c78a719339.webp",
 "84eec026-7bd9-4374-8bf3-34a479ff89cc.webp",
 "9e986e1c-8896-493e-a121-6a5a700500ae.webp",
 "a38b7c0f-29b2-492f-beff-095700fe9ff9.webp",
 "a3c4f410-ae04-4006-af09-fe388a1c58df.webp",
 "a65a8143-3ebe-454f-a392-790da7a65c56.webp",
 "acce0646-3b99-415d-85bd-cc010ee8a4b1.webp",
 "e29bd56f-bb33-4e86-871f-3b752c5fc385.webp",
 "e9b235ee-a283-4e1a-89fa-128c116bebe6.webp",
 "ea38d574-3bef-43ea-a00a-3dda9653b555.webp",
 "f77ae859-93ac-42ad-85dd-74764893ca0f.webp",
 "f9f23162-96f6-4ba7-a425-fcb511876084.webp",
 "ff4ef459-db1c-4deb-bd08-dcdc6673d483.webp"
];
export function storefrontVariant(index){
 if(!Number.isInteger(index)||index<0)throw new RangeError('Invalid storefront index');
 const cycle=Math.floor(index/25),slot=index%25;
 return cycle===0?slot:(slot*7+cycle*11)%25;
}
const glass=new Set(['#47605d','#638b8e','#46585b','#526b80','#263f43','#47575a']);
export function storefrontPanel(lot,x,y,z,w,h,d,color,ry=0){
 if(!lot||!glass.has(color)||y<.6||y+h/2>3.7||h<1.5||Math.abs(ry)>.001)return null;
 const alongX=d<=.3&&w>=.8,alongZ=w<=.3&&d>=.8;
 if(!alongX&&!alongZ)return null;
 const side=alongX?Math.sign(z-lot.z):Math.sign(x-lot.x);
 if(!side)return null;
 const width=alongX?w:d,offset=.008;
 return {x:x+(alongZ?side*(w/2+offset):0),y,z:z+(alongX?side*(d/2+offset):0),width,height:h,rotation:alongX?(side>0?0:Math.PI):side*Math.PI/2};
}
export function createStorefrontPhotos(T,scene){
 const groups=new Map(),meshes=[];
 let index=0,lot=null,night=false;
 return {
  begin(x,z,commercial=true){lot=commercial?{x,z,variant:storefrontVariant(index++)}:null;},
  end(){lot=null;},
  capture(...args){const p=storefrontPanel(lot,...args);if(!p)return;const ratio=Math.round(p.width/p.height*10)/10,key=lot.variant+':'+ratio;
   if(!groups.has(key))groups.set(key,{variant:lot.variant,ratio,panels:[]});groups.get(key).panels.push(p);},
  setNight(value){night=value;for(const mesh of meshes)mesh.visible=!night;},
  build(){
   const loader=new T.TextureLoader(),byVariant=new Map(),o=new T.Object3D();
   for(const group of groups.values()){if(!byVariant.has(group.variant))byVariant.set(group.variant,[]);byVariant.get(group.variant).push(group);}
   for(const [variant,items] of byVariant)loader.load('./assets/task16-storefronts/'+encodeURIComponent(STOREFRONT_FILES[variant]),texture=>{
    texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=4;
    const imageRatio=texture.image.width/texture.image.height,material=new T.MeshBasicMaterial({map:texture});
    for(const {ratio,panels} of items){
     const geo=new T.PlaneGeometry(1,1),uv=geo.attributes.uv;
     // Center-crop the image to fit the glass without stretching it.
     const uScale=Math.min(1,ratio/imageRatio),vScale=Math.min(1,imageRatio/ratio);
     for(let i=0;i<uv.count;i++)uv.setXY(i,.5+(uv.getX(i)-.5)*uScale,.5+(uv.getY(i)-.5)*vScale);
     const m=new T.InstancedMesh(geo,material,panels.length);
     panels.forEach((p,i)=>{o.position.set(p.x,p.y,p.z);o.rotation.set(0,p.rotation,0);o.scale.set(p.width,p.height,1);o.updateMatrix();m.setMatrixAt(i,o.matrix);});
     m.computeBoundingSphere();m.visible=!night;meshes.push(m);scene.add(m);
    }
   },undefined,()=>console.warn('Storefront variant could not load: '+STOREFRONT_FILES[variant]));
  }
 };
}
