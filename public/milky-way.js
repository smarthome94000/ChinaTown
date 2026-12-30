import {SKY_TEXTURE_URL,SKY_OBJECTS} from './sky-art-config.js';
// Task 36: original, seamless 360-degree deep-space panorama and pinpoint stars.
// The texture contains only original procedural galactic clouds; no external photo.
export const GALAXY_WIDTH=4096,GALAXY_HEIGHT=2048;
const TAU=Math.PI*2,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const mix=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);
const N=[.88,.22,.42],NL=Math.hypot(...N),normal=N.map(x=>x/NL);
const randomGenerator=initial=>{let seed=initial;return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;};
function lattice(x,y,z){
 let h=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,2147483647)|0;
 h=Math.imul(h^(h>>>13),1274126177);return ((h^(h>>>16))>>>0)/4294967295;
}
function noise(x,y,z){
 const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=smooth(x-i),v=smooth(y-j),w=smooth(z-k);
 return mix(mix(mix(lattice(i,j,k),lattice(i+1,j,k),u),mix(lattice(i,j+1,k),lattice(i+1,j+1,k),u),v),
 mix(mix(lattice(i,j,k+1),lattice(i+1,j,k+1),u),mix(lattice(i,j+1,k+1),lattice(i+1,j+1,k+1),u),v),w);
}
function cloud(x,y,z){
 const lat=normal[0]*x+normal[1]*y+normal[2]*z;
 const core=Math.pow(clamp((-.43*x+.88*z+.13*y+1)*.5),5);
 const warp=(noise(x*6+8,y*6+2,z*6-1)-.5)*.13;
 const lane=lat+warp;
 const wide=Math.exp(-lane*lane/.027),ridge=Math.exp(-lane*lane/.006);
 const n1=noise(x*13+1,y*13+7,z*13+3),n2=noise(x*31+9,y*31-4,z*31+5),n3=noise(x*78-2,y*78+3,z*78+1);
 const structure=clamp(.48*n1+.32*n2+.20*n3);
 const knots=Math.pow(clamp((structure-.16)/.71),1.55);
 const dustPath=lane+.025*Math.sin(13*y+8*z)+.018*(n2-.5);
 const dust=Math.exp(-dustPath*dustPath/.00075)*(.32+.62*n1);
 const glow=(wide*(.16+.84*knots)*(16+55*core)+ridge*(.16+.84*n2)*(7+54*core))*(1-.75*dust)*1.65;
 const diffuse=noise(x*3+10,y*3-3,z*3+2)*3;
 return [4+diffuse+glow*(.82+.48*core),7+diffuse+glow*(.98+.12*core),15+diffuse+glow*(1.34-.47*core)];
}
export function makeMilkyWayPixels(width=GALAXY_WIDTH,height=GALAXY_HEIGHT){
 // The cloud is smooth by design; calculate its expensive 3-D noise at 1024x512
 // then bilinearly sample it into a sharp 4K texture. The separate 3-D star field
 // supplies realistic fine points without upscaling the bright stars in the image.
 const bw=Math.min(width,1024),bh=Math.min(height,512),base=new Float32Array(bw*bh*3),data=new Uint8Array(width*height*4);
 const rand=randomGenerator(0x36c0ffee);
 for(let v=0;v<bh;v++){
  const alt=(v/Math.max(1,bh-1)-.5)*Math.PI,y=Math.sin(alt),r=Math.cos(alt);
  for(let u=0;u<bw;u++){const a=u/bw*TAU,c=cloud(r*Math.cos(a),y,r*Math.sin(a)),i=(v*bw+u)*3;base.set(c,i);}
 }
 for(let v=0;v<height;v++){
  const sy=v/Math.max(1,height-1)*(bh-1),y0=Math.floor(sy),y1=Math.min(y0+1,bh-1),fy=sy-y0;
  const latitude=(v/Math.max(1,height-1)-.5)*Math.PI,poleWeight=Math.cos(latitude);
  for(let u=0;u<width;u++){
   const sx=u/width*bw,x0=Math.floor(sx),x1=(x0+1)%bw,fx=sx-x0,i=(v*width+u)*4;
   const c0=(y0*bw+x0)*3,c1=(y0*bw+x1)*3,c2=(y1*bw+x0)*3,c3=(y1*bw+x1)*3;
   const sample=j=>mix(mix(base[c0+j],base[c1+j],fx),mix(base[c2+j],base[c3+j],fx),fy);
   let red=sample(0),green=sample(1),blue=sample(2);
   // Fine unresolved starlight enriches the cloud; visible bright stars are 3D.
   const density=(.009+.0003*Math.max(0,blue-18))*poleWeight;
   if(rand()<density){const p=7+Math.pow(rand(),3)*64;red+=p*.92;green+=p*.97;blue+=p;}
   data[i]=Math.round(clamp(red,0,255));data[i+1]=Math.round(clamp(green,0,255));data[i+2]=Math.round(clamp(blue,0,255));data[i+3]=255;
  }
 }
 return data;
}
let cachedPixels;
export function makeMilkyWayDome(T){
 const map=new T.DataTexture(cachedPixels??=makeMilkyWayPixels(),GALAXY_WIDTH,GALAXY_HEIGHT,T.RGBAFormat);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 const mat=new T.MeshBasicMaterial({map,side:T.BackSide,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false});
 const dome=new T.Mesh(new T.SphereGeometry(2100,96,64,0,TAU,0,Math.PI),mat);
 dome.name='Task 36 Milky Way panorama';dome.renderOrder=-100;dome.visible=false;
 // Optional edited image uses the same inward-facing sphere and rotation.
 if(SKY_TEXTURE_URL){
  const url=new URL(SKY_TEXTURE_URL,import.meta.url).href;
  new T.TextureLoader().load(url,texture=>{
   texture.colorSpace=T.SRGBColorSpace;texture.wrapS=T.RepeatWrapping;texture.minFilter=T.LinearMipmapLinearFilter;
   texture.magFilter=T.LinearFilter;texture.generateMipmaps=true;mat.map=texture;mat.needsUpdate=true;map.dispose();
  },undefined,error=>console.warn('Task 36 edited sky texture unavailable; retaining procedural panorama',error));
 }
 dome.add(makeSkyDecorations(T,SKY_OBJECTS));return dome;
}
export function makeStarField(T){
 const rand=randomGenerator(162),xyz=[],colors=[];
 // Uniform solid-angle distribution, with extra stellar density along the galactic plane.
 for(let i=0;i<13500;){
  const y=rand()*2-1,a=rand()*TAU,r=Math.sqrt(1-y*y),x=r*Math.cos(a),z=r*Math.sin(a);
  const lat=normal[0]*x+normal[1]*y+normal[2]*z,band=Math.exp(-lat*lat/.023);
  if(rand()>.48+.52*band)continue;
  i++;xyz.push(1800*x,1800*y,1800*z);
  const magnitude=.17+.83*Math.pow(rand(),3),warm=rand();
  const c=new T.Color().setRGB(magnitude*(warm<.24?1:.79+.20*warm),magnitude*(.86+.12*warm),magnitude*(warm<.24?.72+.21*warm:1),T.SRGBColorSpace);
  colors.push(c.r,c.g,c.b);
 }
 const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 // Tiny round soft-edged sprite, rather than square/blurred texture dots.
 const size=16,rgba=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){const i=(y*size+x)*4,r=Math.hypot((x+.5)/size-.5,(y+.5)/size-.5)*2;rgba[i]=rgba[i+1]=rgba[i+2]=255;rgba[i+3]=Math.round(255*Math.pow(clamp(1-r*r),1.65));}
 const sprite=new T.DataTexture(rgba,size,size,T.RGBAFormat);sprite.minFilter=T.LinearFilter;sprite.magFilter=T.LinearFilter;sprite.needsUpdate=true;
 const stars=new T.Points(geometry,new T.PointsMaterial({color:0xffffff,vertexColors:true,map:sprite,size:1.85,sizeAttenuation:false,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false}));
 stars.name='Task 36 rotating star field';return stars;
}

export function makeSkyDecorations(T,entries=[]){
 const layer=new T.Group();layer.name='Task 36 editable sky objects';
 for(const entry of entries){
  if(!entry||!['star','planet','satellite'].includes(entry.kind)||!Number.isFinite(entry.longitudeDeg)||!Number.isFinite(entry.latitudeDeg))continue;
  const lon=entry.longitudeDeg*Math.PI/180,lat=clamp(entry.latitudeDeg,-90,90)*Math.PI/180,r=clamp(Number(entry.radius)||3,.4,100);
  const object=new T.Group();object.name=entry.name||entry.kind;
  const basic=color=>new T.MeshBasicMaterial({color,fog:false,toneMapped:false});
  if(entry.kind==='satellite'){
   object.add(new T.Mesh(new T.BoxGeometry(r*1.3,r*.8,r*.8),basic(entry.color??0xc9d4df)));
   const panel=basic(0x4166ac);
   for(const sign of [-1,1]){const wing=new T.Mesh(new T.BoxGeometry(r*1.7,r*.65,r*.1),panel);wing.position.x=sign*r*1.4;object.add(wing);}
  }else object.add(new T.Mesh(new T.SphereGeometry(r,24,16),basic(entry.color??(entry.kind==='star'?0xffffff:0xc9a178))));
  object.position.set(-1700*Math.cos(lon)*Math.cos(lat),1700*Math.sin(lat),1700*Math.sin(lon)*Math.cos(lat));
  // Satellite front faces the observer at the center of the celestial sphere.
  if(entry.kind==='satellite')object.lookAt(0,0,0);
  layer.add(object);
 }
 return layer;
}
