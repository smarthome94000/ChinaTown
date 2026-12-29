// Task 39: six distinct exterior buildings in the existing C01 lot.
export function task39Plan(x,w,north,south){
 if(!(w>0&&south>north))throw new Error('Invalid Task 39 site bounds');
 const left=x-w/2,depth=south-north,gap=.08;
 const make=(id,x0,x1,z0,z1,h,front)=>({id,x:(x0+x1)/2,z:(z0+z1)/2,w:x1-x0-gap,d:z1-z0-gap,h,front});
 const z1=north+depth*.32,z2=north+depth*.67,z3=north+depth*.86;
 const a=left+w*.30,b=left+w*.70;
 return [
 make('B6',left,a,north,z1,10.8,'north'),
 make('B5',a,b,north,z1,12.5,'north'),
 make('B4',b,left+w,north,z1,10.8,'north'),
 make('B3',left,left+w,z1,z2,27.6,'west'),
 make('B2',left,left+w,z2,z3,10.5,'east'),
 make('B1',left,left+w,z3,south,8.5,'south')
 ];
}
export function buildTask39(T,api,plan){
 const {box,rect,label,pagodaTier,modelEmpressOfChina}=api;
 const glass='#526b80',frame='#42443c',red='#a63c30',gold='#d7b66b',green='#24644e',cream='#ded0b4';
 // Front panel local coordinates: north is negative Z, east is positive X.
 function panel(b,side,u,y,w,h,c,off=.07,thick=.10){
  const {x,z,d}=b;
  if(side==='north'||side==='south')box(x+u,y,z+(side==='north'?-1:1)*(d/2+off),w,h,thick,c);
  else box(x+(side==='east'?1:-1)*(b.w/2+off),y,z+u,thick,h,w,c);
 }
 function sign(b,side,title,sub,y,w,h,color,off=.25){
  const {x,z,d}=b,px=side==='east'?x+b.w/2+off:side==='west'?x-b.w/2-off:x,
  pz=side==='north'?z-d/2-off:side==='south'?z+d/2+off:z;
  label(title,sub,px,y,pz,w,h,{north:Math.PI,south:0,west:-Math.PI/2,east:Math.PI/2}[side],color);
 }
 function storefront(b,side,title,sub,color,bank=false){
  const span=side==='north'||side==='south'?b.w:b.d;
  const door=Math.min(span*.32,2.15),win=(span-door-.45)/2;
  panel(b,side,0,1.85,span-.12,3.5,frame,.05);
  panel(b,side,0,1.45,door,2.8,glass,.12);
  panel(b,side,0,1.45,.065,2.8,gold,.20);
  for(const s of [-1,1]){
   panel(b,side,s*door*.30,1.24,.075,.42,gold,.21);
   panel(b,side,s*(door+win)/2,1.55,Math.max(.25,win-.15),2.55,glass,.12);
   panel(b,side,s*(door+win)/2,2.28,Math.max(.25,win-.15),.075,gold,.19);
   if(bank)for(let k=-1;k<=1;k++)panel(b,side,s*(door+win)/2+k*win*.22,2.28,.035,1.05,gold,.22);
  }
  panel(b,side,0,3.5,span-.18,.75,color,.19,.20);
  sign(b,side,title,sub,3.52,span-.25,.63,color,.32);
  panel(b,side,0,.24,span-.18,.22,cream,.13,.16);
 }
 function ordinary(b,title,sub,frontColor,body){
  const {x,z,w,d,h}=b;
  rect(x,z,w,d);
  box(x,h/2,z,w,h,d,body);
  box(x,h+.12,z,w+.06,.24,d+.06,'#656760');
  box(x,h+.34,z,w-.32,.20,d-.32,'#858580');
  for(const side of ['north','south','east','west']){
   const span=side==='north'||side==='south'?w:d;
   const n=Math.max(1,Math.floor(span/2.5));
   for(let y=5.15;y<h-.75;y+=2.9){
    for(let i=0;i<n;i++){
     const u=(i+.5)*span/n-span/2,ww=Math.min(1.65,span/n*.75);
     panel(b,side,u,y,ww+.16,1.95,cream,.065);panel(b,side,u,y,ww,1.75,glass,.14);
     panel(b,side,u,y,.06,1.75,frame,.20);
    }
    panel(b,side,0,y-1.08,span,.12,cream,.13);
   }
  }
  storefront(b,b.front,title,sub,frontColor);
  if(b.id==='B4')storefront(b,'east','GREAT TEA','茶館',frontColor);
  if(b.id==='B6')storefront(b,'west','CHINATOWN','GRANT AVENUE',frontColor);
  if(b.id==='B1')storefront(b,'east','CLAY STREET','商店',frontColor);
  if(b.id==='B2')storefront(b,'west','CHINATOWN','商店',frontColor);
  box(x,h+.55,z,w*.35,.6,Math.min(2,d*.3),'#8d9187');
 }
 for(const b of plan){
  if(b.id==='B3'){modelEmpressOfChina(T,api,b.x,b.z,b.w,b.d);continue;}
  if(b.id==='B5'){
   const {x,z,w,d}=b;rect(x,z,w,d);
   box(x,2.1,z,w,4.2,d,cream);
   box(x,4.65,z,w*.85,.9,d*.88,red);
   storefront(b,'north','東西銀行','EAST WEST BANK',red,true);
   for(const s of [-1,1]){
    const px=x+s*(w*.44);
    box(px,1.95,z-d/2-.06,.25,3.8,.28,red);
    box(px,.27,z-d/2-.06,.39,.34,.42,gold);
    box(px,3.83,z-d/2-.06,.39,.22,.42,gold);
   }
   // Three progressively smaller tiled, upturned green roof tiers.
   for(let i=0;i<3;i++){
    const factor=1-i*.18,rw=w*.92*factor,rd=d*.9*factor,y=5.15+i*2.05;
    if(i>0){
     box(x,y-.68,z,rw*.87,1.3,rd*.87,red);
     for(const s of [-1,1])box(x+s*rw*.27,y-.65,z-rd*.44,.17,1.15,.15,gold);
    }
    pagodaTier(x,z,y,rw,rd,1.12,green,red);
    // Gold tile ridges and crest caps at the visible eave.
    for(let j=1;j<Math.ceil(rw/.32);j++){
     const px=x-rw/2+j*rw/Math.ceil(rw/.32);
     box(px,y+.05,z-rd/2,.065,.10,.22,'#438a68');
    }
    box(x,y+1.13,z,rw*.17,.15,rd*.18,gold);
   }
   continue;
  }
  const style={B4:['GREAT TEA','茶館','#a8492e','#ded0b4'],B6:['CHINATOWN','GRANT AVENUE','#276c4b','#d7c6a9'],B2:['CHINATOWN','商店','#a87936','#b8b2a1'],B1:['CLAY STREET','商店','#276c4b','#c4b09a']}[b.id];
  ordinary(b,...style);
 }
}
