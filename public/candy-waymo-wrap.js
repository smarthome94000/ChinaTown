// Task 13 — original candy festival artwork, with no third-party character assets.
export const CANDY_WRAP='candy-festival';
const textures=new WeakMap();
export function candyWrapTexture(T){
 if(textures.has(T))return textures.get(T);
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=256;
 const c=canvas.getContext('2d');
 const grad=c.createLinearGradient(0,0,1024,256);grad.addColorStop(0,'#ff73be');grad.addColorStop(.5,'#ffabe0');grad.addColorStop(1,'#ff65b6');
 c.fillStyle=grad;c.fillRect(0,0,1024,256);
 function path(fill,stroke,width,draw){c.beginPath();draw();c.closePath();if(fill){c.fillStyle=fill;c.fill()}if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.lineJoin='round';c.stroke()}}
 path('#a9f2e5',null,0,()=>{c.moveTo(0,151);c.bezierCurveTo(205,65,345,237,580,161);c.bezierCurveTo(770,100,859,30,1024,102);c.lineTo(1024,173);c.bezierCurveTo(812,82,750,224,560,238);c.bezierCurveTo(350,254,215,115,0,205)});
 path('#fff1df',null,0,()=>{c.moveTo(0,226);c.bezierCurveTo(215,147,318,270,557,248);c.bezierCurveTo(770,230,852,126,1024,182);c.lineTo(1024,215);c.bezierCurveTo(790,183,771,263,558,263);c.lineTo(0,263)});
 function star(x,y,r){path('#ffe46f','#cf7f8a',3,()=>{for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,d=i%2?r*.47:r;const px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;i?c.lineTo(px,py):c.moveTo(px,py)}})}
 function dot(x,y,r,color){c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()}
 for(const [x,y,r] of [[95,48,24],[255,90,19],[366,36,13],[655,52,22],[780,193,28],[909,65,22],[970,207,14],[62,204,12],[320,214,14]])star(x,y,r);
 for(let i=0;i<56;i++){const x=(i*137+37)%1024,y=(i*73+31)%256;dot(x,y,2+(i%4),i%3?'#fff7e8':'#c766bb')}
 // Distinct original oval wrapped-sweet character, with lavender wrappers.
 c.save();c.translate(510,132);c.rotate(-.12);
 path('#bc9ff7','#8d477e',5,()=>{c.moveTo(-83,-25);c.lineTo(-159,-59);c.lineTo(-147,-15);c.lineTo(-165,24);c.lineTo(-87,37);c.lineTo(-69,10)});
 path('#bc9ff7','#8d477e',5,()=>{c.moveTo(83,-25);c.lineTo(159,-59);c.lineTo(147,-15);c.lineTo(165,24);c.lineTo(87,37);c.lineTo(69,10)});
 path('#fff3a8','#98539b',5,()=>c.ellipse(0,0,100,67,0,0,Math.PI*2));
 path('#ff98c8',null,0,()=>{c.moveTo(-60,-53);c.quadraticCurveTo(-24,-70,9,-62);c.quadraticCurveTo(-15,-14,-54,56);c.lineTo(-83,38);c.quadraticCurveTo(-54,-13,-60,-53)});
 c.fillStyle='#523854';for(const x of [-27,33]){c.beginPath();c.ellipse(x,-10,8,13,0,0,Math.PI*2);c.fill()}
 dot(-43,9,7,'#f986ac');dot(49,9,7,'#f986ac');c.strokeStyle='#523854';c.lineWidth=5;c.lineCap='round';c.beginPath();c.arc(3,9,21,.18,Math.PI-.18);c.stroke();c.restore();
 for(const [x,y,s] of [[173,149,1],[865,133,-1]]){c.save();c.translate(x,y);c.rotate(s*.3);c.strokeStyle='#fff6e3';c.lineWidth=7;c.beginPath();c.moveTo(0,5);c.lineTo(0,60);c.stroke();dot(0,-4,35,'#fff0a2');c.strokeStyle='#f26bb0';c.lineWidth=5;c.beginPath();for(let i=0;i<80;i++){const a=i*.17,r=i*.38,px=Math.cos(a)*r,py=-4+Math.sin(a)*r;i?c.lineTo(px,py):c.moveTo(px,py)}c.stroke();c.restore()}
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;textures.set(T,map);return map;
}
// Map artwork directly onto existing body sides, preserving geometry and collision footprint.
export function applyCandyWrap(T,body,paint,ringCount,ringSize){
 const geo=body.geometry,pos=geo.attributes.position,index=Array.from(geo.index.array),uv=new Float32Array(pos.count*2);
 for(let i=0;i<pos.count;i++){uv[2*i]=(pos.getZ(i)+2.27)/4.49;uv[2*i+1]=(pos.getY(i)-.24)/.84;}
 geo.setAttribute('uv',new T.BufferAttribute(uv,2));
 const normal=[],side=[],loftIndexCount=(ringCount-1)*ringSize*6;
 for(let i=0;i<index.length;i+=3){const e=Math.floor(i/6)%ringSize;const list=i<loftIndexCount&&[1,2,3,6,7,8].includes(e)?side:normal;list.push(index[i],index[i+1],index[i+2]);}
 geo.setIndex([...normal,...side]);geo.clearGroups();geo.addGroup(0,normal.length,0);geo.addGroup(normal.length,side.length,1);
 const mat=paint.clone();mat.color.set('#ffffff');mat.map=candyWrapTexture(T);mat.name='Original candy festival wrap';body.material=[paint,mat];body.userData.wrap=CANDY_WRAP;return mat;
}
