// Original, reference-inspired Xiangqi medallions. Shared low-poly geometry
// and cached materials keep both physical boards practical for stereo rendering.
import {COLORS,GLYPHS} from './park-vr-chess-core.js';
export const PIECE_SEGMENTS=32;
export const PIECE_INK=['#fff0ca','#69203e','#fff1cb','#54320f'];
export const PIECE_FIELDS=['#343b42','#f3acd0','#2b66b8','#efd083'];
export const BODY_PALETTES=[
 ['#14191d','#626c76','#252a30','#414a52','#101417','#505862'],
 ['#8d3d64','#f6b8d9','#d57aa7','#f1a8cf','#9f416d','#e894bd'],
 ['#133e87','#75a8ed','#235caf','#4c84cb','#143c7c','#6798db'],
 ['#8e591f','#f3cf78','#c68a37','#eec368','#955719','#e7bf71']
];
export function pieceDimensions(radius){
 const half=radius*.34;
 return {radius,half,faceRadius:radius*.91,faceY:half+radius*.018,
  profile:[[0,-half],[radius*.82,-half],[radius*.94,-half+radius*.055],[radius*.99,-half+radius*.15],[radius,half-radius*.16],[radius*.97,half-radius*.065],[radius*.91,half],[0,half]]};
}
function canvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function texture(T,c,colour=true){
 const t=new T.CanvasTexture(c);if(colour)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;
}
function circle(ctx,r,fill,stroke=null,width=1){
 ctx.beginPath();ctx.arc(128,128,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();}
}
// A continuous original cloud-and-scale frieze, repeated seamlessly around the side.
function frieze(ctx,w,h,relief,seat=3){
 const g=ctx.createLinearGradient(0,0,0,h);
 [0,.15,.35,.7,.88,1].forEach((at,i)=>g.addColorStop(at,relief?'#777777':BODY_PALETTES[seat][i]));
 ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
 const stroke=relief?'#d9d9d9':'#f3d17b',shadow=relief?'#303030':'#503b29';
 for(const y of [h*.18,h*.82]){ctx.fillStyle=shadow;ctx.fillRect(0,y-2,w,4);ctx.fillStyle=stroke;ctx.fillRect(0,y+2,w,2);}
 const period=w/8;
 for(let i=-1;i<=8;i++){const x=i*period;
  for(const [c,dy,lw] of [[shadow,2,5],[stroke,0,2.5]]){
   ctx.strokeStyle=c;ctx.lineWidth=lw;ctx.lineCap='round';ctx.lineJoin='round';
   ctx.beginPath();ctx.moveTo(x,h*.56+dy);ctx.bezierCurveTo(x+period*.19,h*.08+dy,x+period*.42,h*.83+dy,x+period*.62,h*.44+dy);ctx.bezierCurveTo(x+period*.83,h*.05+dy,x+period*.98,h*.33+dy,x+period*.8,h*.43+dy);ctx.bezierCurveTo(x+period*.63,h*.49+dy,x+period*.65,h*.25+dy,x+period*.77,h*.27+dy);ctx.stroke();
   for(let j=0;j<4;j++){const a=x+j*period*.19;ctx.beginPath();ctx.arc(a,h*.69+dy,period*.075,Math.PI,0);ctx.stroke();}
  }
 }
}
function medallion(p){
 const c=canvas(256,256),ctx=c.getContext('2d'),team=COLORS[p.seat],ink=PIECE_INK[p.seat];
 ctx.fillStyle='#ba7930';ctx.fillRect(0,0,256,256);
 const gold=ctx.createLinearGradient(30,18,220,245);gold.addColorStop(0,'#fff1ad');gold.addColorStop(.35,'#c78b3b');gold.addColorStop(.55,'#fce6a3');gold.addColorStop(1,'#b37329');
 circle(ctx,127,gold,'#7a4017',2);
 circle(ctx,119,team,'#f7d98a',3);
 circle(ctx,101,team,'#e9c575',2);
 // Fine circular cloud scrolls, bead rim and a clean central field for the character.
 for(let i=0;i<24;i++){const a=i*Math.PI/12;ctx.save();ctx.translate(128+89*Math.cos(a),128+89*Math.sin(a));ctx.rotate(a+Math.PI/2);
  ctx.strokeStyle='#dabb74';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(-7,1);ctx.bezierCurveTo(-6,-9,7,-9,6,0);ctx.bezierCurveTo(4,6,-1,5,-1,-1);ctx.stroke();
  ctx.fillStyle='#fff0b0';ctx.beginPath();ctx.arc(8,0,1.5,0,Math.PI*2);ctx.fill();ctx.restore();}
 circle(ctx,76,gold,'#75461b',2.6);circle(ctx,72,PIECE_FIELDS[p.seat],'#fff1b8',1.4);
 // Brushed gold texture; deterministic fine strokes, no external assets.
 ctx.save();ctx.beginPath();ctx.arc(128,128,70,0,Math.PI*2);ctx.clip();
 for(let i=0;i<150;i++){const y=58+i*.94;ctx.strokeStyle=i%3===0?'#ffffff13':'#a86f2714';ctx.lineWidth=.65;ctx.beginPath();ctx.moveTo(55,y);ctx.lineTo(201,y+.6);ctx.stroke();}
 ctx.restore();
 ctx.font='bold 106px "Noto Serif CJK SC","Microsoft YaHei","PingFang SC",serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
 const glyph=GLYPHS[p.type];ctx.fillStyle='#fff3b8';ctx.fillText(glyph,130,132);ctx.strokeStyle=p.seat===0||p.seat===2?'#1b2330':'#f5df9a';ctx.lineWidth=1.6;ctx.strokeText(glyph,128,129);ctx.fillStyle=ink;ctx.fillText(glyph,128,129);
 return c;
}
export function createPieceVisuals(T,radius,glow=null){
 const dims=pieceDimensions(radius);
 const geom=new T.LatheGeometry(dims.profile.map(([x,y])=>new T.Vector2(x,y)),PIECE_SEGMENTS);
 const tile=new T.CircleGeometry(dims.faceRadius,PIECE_SEGMENTS);
 const bump=canvas(1024,128);frieze(bump.getContext('2d'),1024,128,true);
 const bumpMap=texture(T,bump,false);
 const bodies=COLORS.map((_,seat)=>{
  const colour=canvas(1024,128);frieze(colour.getContext('2d'),1024,128,false,seat);
  const map=texture(T,colour),material=new T.MeshStandardMaterial({map,bumpMap,bumpScale:radius*.028,metalness:seat===3?.42:.25,roughness:.44});
  return glow?glow.register(material,map,'body'):material;
 });
 const bodyMaterial=seat=>bodies[seat];
 const labels=new Map();
 function face(p){
  const key=p.seat+':'+p.type;if(!labels.has(key)){
   const map=texture(T,medallion(p)),material=new T.MeshStandardMaterial({map,metalness:.19,roughness:.46});
   labels.set(key,glow?glow.register(material,map,'face'):material);
  }
  return labels.get(key);
 }
 return {geom,tile,bodyMaterial,face,faceY:dims.faceY};
}
