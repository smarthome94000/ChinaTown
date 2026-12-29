/** Reference-based exterior, not a photograph or a survey-grade reconstruction.
 * World +X is east, -Z is north. Grant front = -X; Walter U Lum rear = +X.
 */
export const EMPRESS_HEIGHT=27.6;
export const isEmpressLot=(row,col,half,slot,alleyName)=>
 row===5&&col===3&&half===1&&slot===0&&alleyName==='Walter U Lum Place';

export function modelEmpressOfChina(T,{box,rect,mesh,label},x,z,w,d){
 const H=EMPRESS_HEIGHT,cream='#c5b28c',light='#d8c8a4',shadow='#98876c',
 glass='#526b80',dark='#25383e',steel='#a1a6a2',black='#343b3c',green='#126754';
 const face=(side,u,y,width,height,depth,color,off=0)=>{
  box(x+side*(w/2+off),y,z-side*u,depth,height,width,color);
 };
 const plane=(side,shape,u,y,off,color)=>{
  const m=mesh(new T.ShapeGeometry(shape,32),color,x+side*(w/2+off),y,z-side*u);
  m.rotation.y=side*Math.PI/2;return m;
 };
 const circle=(radius)=>{const s=new T.Shape();s.absarc(0,0,radius,0,2*Math.PI,false);return s};
 const arch=(width,height)=>{const s=new T.Shape(),a=width/2,b=height/2;
  s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b-a*.7);s.quadraticCurveTo(a,b,0,b);s.quadraticCurveTo(-a,b,-a,b-a*.7);s.closePath();return s;};
 const sign=(side,u,y,width,height,title,subtitle,bg=green,off=.12)=>label(title,subtitle,x+side*(w/2+off),y,z-side*u,width,height,side*Math.PI/2,bg);
 const glazing=(side,u,y,width,height,off=.035,cols=8,rows=2)=>{
  face(side,u,y,width,height,.08,dark,off);
  face(side,u,y,width-.13,height-.13,.045,glass,off+.055);
  for(let j=0;j<=cols;j++)face(side,u-width/2+j*width/cols,y,.065,height,.055,steel,off+.10);
  for(let j=0;j<=rows;j++)face(side,u,y-height/2+j*height/rows,width,.065,.055,steel,off+.10);
 };
 const cornice=(side,y,width,projection)=>{
  face(side,0,y,width,.36,projection,light,projection/2-.02);
  face(side,0,y-.36,width*.97,.38,projection*.68,shadow,projection*.34-.01);
  // Repeating concrete ribs beneath ledges, distinct even at oblique angles.
  const n=Math.max(5,Math.floor(width/.95));
  for(let i=0;i<n;i++)face(side,-width*.46+width*.92*i/(n-1),y-.36,.13,.39,projection*.77,light,projection*.38);
 };
 rect(x,z,w,d);
 // Inset solid body gives the rear circular openings real depth.
 box(x,H/2,z,w-.72,H,d,cream);
 box(x,H+.17,z,w-.26,.34,d,light);
 box(x,H+.5,z,w-1.15,.34,d-1.1,cream);
 // End walls and side-return trim stay within the lot.
 for(const s of [-1,1])box(x,H/2,z+s*(d/2-.1),w,H,.2,cream);
 // Grant Avenue: pilasters, broad horizontal glazing, deeply projecting layered eaves.
 const front=-1;
 face(front,0,H/2,d,H,.13,cream,-.06);
 for(const s of [-1,1]){
  face(front,s*d*.455,H/2,d*.065,H,.28,light,.08);
  face(front,s*d*.32,15.45,.40,20.3,.30,shadow,.12);
 }
 glazing(front,0,2.15,d*.87,4.0,.01,12,2);
 face(front,0,1.35,d*.25,2.65,.12,black,.09);
 glazing(front,0,1.42,d*.245,2.72,.14,4,2);
 for(const s of [-1,1])face(front,s*.16,1.26,.075,.46,.16,light,.24);
 face(front,0,3.55,d*.27,.15,.25,shadow,.08);
 for(const [y,scale] of [[6.05,.81],[9.6,.74],[13.2,.68],[16.8,.65],[20.4,.61],[24.0,.56]]){
  glazing(front,0,y+.72,d*scale,2.25,.01,10,2);
  cornice(front,y-1.0,d*(scale+.10),1.22);
 }
 cornice(front,H-.1,d*.66,1.42);
 sign(front,d*.33,3.15,d*.24,1.30,'EMPRESS OF CHINA','RESTAURANT','#356d60',.20);
 // Walter U Lum Place: circular openings in the two cream side towers.
 const rear=1,rad=Math.min(d*.075,1.28),ys=[5.6,9.0,12.4,15.8,19.2,22.6,25.7];
 const centers=[-d*.386,d*.386],wall=new T.Shape();
 wall.moveTo(-d/2,0);wall.lineTo(d/2,0);wall.lineTo(d/2,H);wall.lineTo(-d/2,H);wall.closePath();
 for(const u of centers)for(const y of ys){
  const hole=new T.Path();hole.absarc(u,y,rad,0,2*Math.PI,true);wall.holes.push(hole);
 }
 const panel=plane(rear,wall,0,0,-.06,cream);
 panel.name='Empress rear circular-opening wall';
 for(const u of centers)for(const y of ys){
  plane(rear,circle(rad+.015),u,y,-.31,dark);
  plane(rear,circle(rad*.88),u,y,-.29,glass);
  // Vertical railings fit the bottom semicircle; actual circular opening remains visible.
  for(let j=-5;j<=5;j++){const dx=j*rad*.15,len=Math.sqrt(rad*rad-dx*dx)*.90;
   face(rear,u+dx,y-len/2,.043,len,.055,black,-.005);
  }
  face(rear,u,y,rad*1.94,.055,.065,black,.005);
 }
 for(const y of [5.6,9,12.4,15.8,19.2,22.6,25.7]){
  glazing(rear,0,y,d*.58,2.25,.025,9,2);
  cornice(rear,y-1.33,d*.64,.97);
 }
 // Symmetrical glass bay projections above the restaurant sign.
 for(const s of [-1,1]){
  const u=s*d*.21,bw=d*.19,by=8.78;
  face(rear,u,by,bw,2.65,.95,cream,.43);
  glazing(rear,u,by+.15,bw-.22,1.67,.94,3,2);
  face(rear,u,by-1.29,bw+.16,.44,1.16,light,.49);
  for(const q of [-1,1])box(x+w/2+.43,by+.15,z-u+q*bw/2,.87,1.67,.06,glass);
 }
 for(const u of centers){
  plane(rear,arch(d*.185,3.9),u,1.95,-.045,shadow);
  plane(rear,arch(d*.163,3.64),u,1.83,-.01,black);
  for(let y=.35;y<3.43;y+=.15)face(rear,u,y,d*.15,.026,.045,steel,.025);
 }
 glazing(rear,0,1.66,d*.22,3.15,.02,4,2);
 for(const s of [-1,1]){
  const u=s*d*.222,width=d*.195;
  face(rear,u,1.56,width,3.04,.09,dark,.015);
  for(let k=0;k<=12;k++)face(rear,u-width/2+k*width/12,1.56,.055,2.95,.06,steel,.075);
  for(const y of [.20,1.35,2.95])face(rear,u,y,width,.07,.06,steel,.08);
 }
 // Mount the sign on the front of the lowest cornice, not behind its ribs.
 face(rear,0,4.02,d*.63,1.10,.25,green,1.01);
 sign(rear,0,4.02,d*.61,1.03,'景成  CITY VIEW RESTAURANT','33 WALTER U LUM PLACE',green,1.15);
 cornice(rear,H-.12,d*.65,1.03);
 return H;
}
