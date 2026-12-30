// Task 36 original, procedural 360-degree Milky Way panorama.
// No photograph, watermark, terrain or external asset is embedded.
export const GALAXY_WIDTH=2048,GALAXY_HEIGHT=1024;
export function makeMilkyWayPixels(width=GALAXY_WIDTH,height=GALAXY_HEIGHT){
 const data=new Uint8Array(width*height*4);
 const tau=Math.PI*2,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 let seed=0x36c0ffee;const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 // An inclined great circle with a warmer, brighter core toward one horizon.
 const nx=.88,ny=.22,nz=.42,ln=Math.hypot(nx,ny,nz);
 const warp=(x,y,z,k)=>Math.sin(k*(x*1.7+y*2.3-z*1.1)+.7*Math.sin(k*(z+y)))*
 Math.sin(k*(z*2.7+x*.8+y*.6)+1.3)*.5+.5;
 // Generate the original upper hemisphere first (same seed, sample order and pixels).
 // Then extend the sphere below the horizon without altering the established panorama.
 const lower=Math.floor(height/2),upper=height-lower;
 for(let row=0;row<height;row++){
  const above=row<upper,v=above?lower+row:height-1-row;
  const alt=above?row/Math.max(1,upper-1)*Math.PI/2:-(row-upper)/Math.max(1,lower-1)*Math.PI/2;
  const y=Math.sin(alt),r=Math.cos(alt);
  for(let u=0;u<width;u++){
   const a=u/width*tau,x=r*Math.cos(a),z=r*Math.sin(a),i=(v*width+u)*4;
   const lat=(nx*x+ny*y+nz*z)/ln,d=Math.abs(lat);
   const band=Math.exp(-d*d/.039);
   const core=Math.pow(clamp((-.43*x+.88*z+.13*y+1)*.5,0,1),5);
   const wisps=.4*warp(x,y,z,9)+.28*warp(x,y,z,19)+.20*warp(x,y,z,42)+.12*warp(x,y,z,96);
   const darkSpine=Math.exp(-Math.pow((lat+.018+.034*Math.sin(10*z+5*y))/.044,2))*(.45+.43*warp(x,y,z,28));
   const clouds=band*(.19+.81*wisps)*(1-.66*darkSpine);
   const glow=clouds*(22+43*core),horizon=Math.exp(-Math.abs(y)*9)*7;
   let red=10+horizon+glow*(.79+.28*core),green=16+horizon*.7+glow*.88,blue=26+horizon*.2+glow*(1-.14*core);
   // Dense but individually subdued pinpoints instead of oversized neon stars.
   const chance=.012+band*.040*(.65+.35*core);
   if(random()<chance){const power=13+Math.pow(random(),4)*126;red+=power*(.87+.15*random());green+=power*.95;blue+=power;}
   data[i]=clamp(Math.round(red),0,255);data[i+1]=clamp(Math.round(green),0,255);data[i+2]=clamp(Math.round(blue),0,255);data[i+3]=255;
  }
 }
 return data;
}
export function makeMilkyWayDome(T){
 const map=new T.DataTexture(makeMilkyWayPixels(),GALAXY_WIDTH,GALAXY_HEIGHT,T.RGBAFormat);
 map.colorSpace=T.SRGBColorSpace;map.wrapS=T.RepeatWrapping;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true;
 const mat=new T.MeshBasicMaterial({map,side:T.BackSide,transparent:true,opacity:0,depthWrite:false,fog:false,toneMapped:false});
 const dome=new T.Mesh(new T.SphereGeometry(2100,64,64,0,Math.PI*2,0,Math.PI),mat);
 dome.name='Task 36 Milky Way panorama';dome.renderOrder=-100;dome.visible=false;return dome;
}
