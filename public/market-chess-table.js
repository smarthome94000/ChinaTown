import * as T from './vendor/three.module.js';
import {MARKET_CHESS_SPEC as spec, createGame, names, points, zone, key, marketChessCenterFromBeams} from './market-chess-core.js';

// Reused painted court shapes from the owner's Cyber Chess reference.
const courtHeight={Q:.8,B:.72,N:.75,T:.62,P:.5};
function courtGeometry(type){
 const faces=[],tau=2*Math.PI,{sin,cos}=Math;
 function tri(a,b,c,m){faces.push([a,b,c,m])}
 function loft(rows,m=0,n=20,fn=([z,r],a)=>[r*cos(a),r*sin(a),z]){
  let prev;
  rows.forEach((row,j)=>{
   const ring=Array.from({length:n},(_,i)=>fn(row,i*tau/n,j));
   if(prev) for(let i=0;i<n;i++){
    const k=(i+1)%n,mat=typeof m==='function'?m(i,j):m;
    tri(prev[i],prev[k],ring[k],mat);tri(prev[i],ring[k],ring[i],mat);
   }
   prev=ring;
  });
 }
 function bead(x,y,z,r,m=2,n=10,ry=r,rz=r){
  loft(Array.from({length:7},(_,i)=>Math.PI*(i/6-.5)),m,Math.max(6,n-2),(p,a)=>[x+r*cos(p)*cos(a),y+ry*cos(p)*sin(a),z+rz*sin(p)]);
 }
 function band(h,r,w=1,m=1){
  loft([[h-w,0],[h-w,r-w],[h-w*.65,r-.23*w],[h,r],[h+w*.65,r-.23*w],[h+w,r-w],[h+w,0]],m,16);
 }
 function facets(rows,m,n=32,twist=0){
  loft(rows,m,n,([z,r],a,j)=>[r*cos(a+twist*j),r*sin(a+twist*j),z]);
 }
 const pawn=type==='P';
 band(1.15,15,1.15);band(3,14.6,1,3);
 loft([[3,0],[3,12],[4,14],[6,14.6],[8,14.4],[11,12.3],[12,10],[12,0]]);
 band(12,13,1.2);band(13.3,11,.5,2);
 for(let i=0;i<12;i++){
  const a=i*tau/12;
  const pt=(d,r,z)=>[cos(a+d)*r,sin(a+d)*r,z];
  const quad=[pt(0,14.3,4.3),pt(.13,14.8,6.8),pt(0,13.1,10.3),pt(-.13,14.8,6.8)];
  for(let k=0;k<4;k++)tri(quad[k],quad[(k+1)%4],pt(0,15,6.8),k%2?2:1);
 }
 if(type==='N'){
  const oval=([z,y,w,d],a)=>[w*cos(a),y+d*sin(a),z];
  loft([[12,0,0,0],[12,0,10,10],[16,-1,9,10],[23,-4,7.5,8],[31,-6,6,6],[38,-5,6,7],[43,-2,6,7],[46,0,4,5],[47,0,0,0]],0,24,oval);
  loft([[25,12,0,0],[26,12,3,3],[29,11,4.4,5],[33,9,4.2,6],[38,5,5.6,7.4],[41,3,6,7],[45,1,5,6],[47,0,3,4],[48,0,0,0]],0,20,oval);
  for(const s of [-1,1]){
   loft([[43,0,2,3],[48,1,1.8,2],[53,3,0,0]],1,10,(row,a)=>{let p=oval(row,a);p[0]+=s*3.4;return p});
   bead(s*5.45,5.5,39,1.2,2,12,2.2,2.2);bead(s*6.1,5.65,39,1,3,10,1.25,1.3);
   bead(s*3.3,14.2,29.5,1,3,8,1,1.5);
   for(let i=0;i<5;i++)bead(s*(8.8-i*.65),-2-i,16+i*4,1.05,i%2?1:2,8,2.6,2.1);
  }
  for(let i=0;i<=12;i++){
   const p=i/12;
   bead(0,-12.5+12*p**4,15+34*Math.sin(p*1.49),2.2,i%2?1:3,8,2.5,2.35);
  }
  loft([[30,11,4.45,5.4],[31.6,10.4,4.6,5.9]],1,20,oval);
 }else if(pawn){
  loft([[12,8],[15,6],[17,6],[18,8]],0);band(17,9,.8);
  facets([[17,0],[17,6],[18,9],[20,11],[23,11.7],[26,11],[29,9],[32,5],[34,2],[34,0]],i=>i%8<2?3:i%8===2?2:0,32,.18);
  band(34,4,.8);bead(0,0,37.9,3.5,2,16);
 }else{
  const h={Q:39,B:32,T:31}[type];
  const stem=[[13,10.5],[16,9],[20,7.5],[h-6,6.1],[h-1,6.7],[h,9]];
  facets(stem,i=>i%8===0?1:i%8===1?4:0,32,.24);
  band(h,11,1.5);band(h+2,9,.8,2);loft([[h,7],[h+6,7]],3);band(h+5,8,.9);
  if(type==='B'){
   facets([[36,0],[36,6],[38,9],[41,10.5],[44,10.4],[47,9.5],[50,7],[54,2],[54,0]],i=>i%8===0?2:i%8<4?4:0,32);
   for(let i=0;i<4;i++){
    const a=i*tau/4;
    for(let j=0;j<4;j++){
     const b=j*tau/4,d=sin(b)*2.7;
     bead(10*cos(a)-d*sin(a),10*sin(a)+d*cos(a),43+cos(b)*3,1.9,1,8);
    }
    bead(10.8*cos(a),10.8*sin(a),43,1.65,2);
   }
   bead(0,0,55,2.35,2,12);
  }else if(type==='Q'){
   loft([[44,7,0],[48,9,0],[52,11,0],[54,12,4],[55,12,4],[55,10,4],[50,7,0],[49,0,0]],(i,j)=>j>=4?1:i%4===0?4:0,32,([z,r,w],a)=>[r*cos(a),r*sin(a),z+w*(1+cos(8*a))/2]);
   for(let i=0;i<8;i++){const a=i*tau/8;bead(12*cos(a),12*sin(a),59,1.34,2);bead(10.6*cos(a),10.6*sin(a),51,1.2,2)}
   bead(0,0,50,7.3,0,20);band(57,3,.65);bead(0,0,60,3,2,16);
  }else{
   loft([[36,8],[39,11],[43,12],[43,0]],0);band(40,12.4,.85);band(43,12.6,.7,2);
   for(let i=0;i<8;i++){
    const a=i*tau/8;
    const ring=z=>[[9,-.22],[12.5,-.22],[12.5,.22],[9,.22]].map(([r,d])=>[r*cos(a+d),r*sin(a+d),z]);
    const l=ring(43),u=ring(48);
    for(let j=0;j<4;j++){const k=(j+1)%4;tri(l[j],l[k],u[k],1);tri(l[j],u[k],u[j],1)}
    tri(u[0],u[1],u[2],2);tri(u[2],u[3],u[0],2);
   }
  }
 }
 const top=faces.reduce((h,f)=>Math.max(h,f[0][2],f[1][2],f[2][2]),0);
 const width={P:.76*.60,N:.96,Q:1,B:.9,T:.94}[type];
 return faces.map(([a,b,c,m])=>[...[a,b,c].map(([x,y,z])=>[x*width*.001,y*width*.001,z/top*courtHeight[type]*kingBaseTotal]),m]);
}
const kingBaseTotal=.075;

const colors=['#6bcfff','#ffbb36','#8cf690','#ff87bf'];
const symbols={G:'♚',Q:'♛',T:'♜',N:'♞',B:'♝',P:'♟'};
const spacing=.63/16;
const palette=side=>[new T.Color(colors[side]),new T.Color('#b86b3c'),new T.Color('#ffcf7a'),new T.Color('#331d19'),new T.Color(colors[side]).multiplyScalar(.45)];
const geoCache=new Map();
function pieceGeometry(type,side){
 const id=type+side;if(geoCache.has(id))return geoCache.get(id);
 let geo;
 if(type==='G'){
  // A simplified crowned king, until the original detailed king asset is integrated.
  geo=new T.LatheGeometry([[0,0],[.012,0],[.014,.005],[.01,.012],[.006,.02],[.008,.043],[.013,.049],[.009,.055],[.012,.064],[.006,.072],[0,.075]].map(p=>new T.Vector2(...p)),16);
  const p=geo.getAttribute('position'),rgb=[];const col=palette(side)[0];for(let i=0;i<p.count;i++)rgb.push(col.r,col.g,col.b);geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
 }else{
  const pos=[],rgb=[],pal=palette(side);for(const [a,b,c,m] of courtGeometry(type)){for(const [x,y,z] of [a,c,b]){pos.push(x,z,y);const col=pal[m];rgb.push(col.r,col.g,col.b)}}
  geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals();
 }
 geoCache.set(id,geo);return geo;
}
export function marketChessPlacement(x,z,w,d,beams=null){
 if(beams)return marketChessCenterFromBeams(beams);
 return {x:x+w/2-.225-spec.approximateWallOffset,z:z+d/2-.1-spec.approximateWallOffset};
}
export const boardToPanel=(x,y)=>[15-x,15-y];
export const panelToBoard=(x,y)=>[15-x,15-y];
export function createMarketChess(scene,x,z,floor=.17,rug=null){
 const name='Cyber Chess';const table=new T.Group();table.position.set(x,floor,z);scene.add(table);
 const jade=new T.MeshStandardMaterial({color:'#24554b',roughness:.4}),edge=new T.MeshStandardMaterial({color:'#173630',roughness:.4}),gold=new T.MeshStandardMaterial({color:'#ad8c50',metalness:.5,roughness:.45});
 function block(w,h,d,x,y,z,mat){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);table.add(m);return m}
 const h=spec.tableHeight;
 for(const a of [-.29,.29])for(const b of [-.29,.29]){block(.057,h-.11,.057,a,(h-.11)/2,b,jade);block(.068,.04,.068,a,.02,b,edge);}
 for(const a of [-.29,.29]){block(.58,.09,.032,0,h-.15,a,edge);block(.032,.09,.58,a,h-.15,0,edge)}
 block(.742,.035,.742,0,h-.058,0,edge);block(.762,.025,.762,0,h-.027,0,jade);block(.70,.015,.70,0,h-.0075,0,gold);
 const board=new T.Group();board.position.y=h;table.add(board);
 const sqGeo=new T.BoxGeometry(spacing-.0007,.002,spacing-.0007),light=new T.MeshStandardMaterial({color:'#ece8dd'}),dark=new T.MeshStandardMaterial({color:'#1b2224'}),selectMat=new T.MeshStandardMaterial({color:'#e6b650'}),legalMat=new T.MeshStandardMaterial({color:'#519777'});
 const squares=new Map();for(const [a,b] of points){let m=new T.Mesh(sqGeo,(a+b)%2?dark:light);m.position.set((a-7.5)*spacing,.001,(b-7.5)*spacing);board.add(m);m.userData.cell=[a,b];squares.set(key(a,b),m)}
 const figures=new T.Group();board.add(figures);const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.47,side:T.DoubleSide});
 const mirror=new T.Group(),markers=new T.Group();
 const tile=new T.PlaneGeometry(.98,.98);
 if(rug){
  mirror.position.set(rug.x,floor+.003,rug.z);
  mirror.scale.set(rug.stepX,1,rug.stepZ);
  mirror.add(markers);scene.add(mirror);
 }
 function hit(caster){
  const ray=caster.ray;
  const {origin:o,direction:v}=ray;
  if(!rug||Math.abs(o.x-rug.x)>rug.w/2||Math.abs(o.z-rug.z)>rug.d/2||v.y>=0)return;
  for(const mesh of caster.intersectObjects([table,mirror],true)){
   const cell=mesh.object.userData.cell;
   if(cell)return cell;
   if(mesh.object.parent===table)return;
  }
  const distance=(floor-o.y)/v.y;
  if(distance<0)return;
  const a=Math.floor(8+(o.x+distance*v.x-rug.x)/rug.stepX);
  const b=Math.floor(8+(o.z+distance*v.z-rug.z)/rug.stepZ);
  if(squares.has(key(a,b))&&a>=0&&a<16&&b>=0&&b<16)return [a,b];
 }
 const panel=document.createElement('div');panel.className='market-chess';
 function el(tag,txt){const n=document.createElement(tag);if(txt)n.textContent=txt;return n}
 const style=el('style',`
 #panel:has(.market-chess){left:12px;top:12px;transform:none;width:min(304px,94vw);max-height:calc(100dvh - 24px);box-sizing:border-box;background:#241b13f5;color:#fff4e2;border:1px solid #897860;border-radius:18px;padding:18px;scrollbar-color:#96836d #291f16;overscroll-behavior:contain}
 #panel .market-chess h2{font:800 23px system-ui;margin:2px 0 14px}
 .market-chess{font:14px/1.45 system-ui}
 #panel .market-chess label{display:block;font-weight:700;padding:6px 0}
 .market-chess :is(button,select){display:block;width:100%;box-sizing:border-box;color:inherit;font:700 14px system-ui;background:#403023;border:1px solid #88765f;padding:11px;border-radius:9px;margin:5px 0;cursor:pointer}
 .market-chess button:hover:enabled{background:#60462d}
 .market-chess :disabled{opacity:.55;cursor:default}
 .market-chess summary{cursor:pointer;padding:5px 0}
 .market-chess [aria-live]{background:#32251a;border:1px solid #806b56;border-radius:12px;padding:12px}
 .market-chess p{margin:6px 0 12px}
 .market-chess small{display:block;color:#e0cdb5;margin:5px 0 12px}
 `);
 function field(title,items){
  const label=el('label',title),select=el('select');
  for(const [value,text] of items){const option=el('option',text);option.value=value;select.append(option)}
  select.value=items[0][0];label.append(select);panel.append(label);return select;
 }
 const help=el('details'),order=el('p'),status=el('p'),history=el('p'),log=el('details');
 help.append(el('summary','How to play'),el('p','AI Mode starts automatically and restarts after a finished game. To change modes, open the menu, choose settings, and press New game. Hide the menu to aim with the crosshair. Pick up a piece on either board and release on a highlighted square, or click twice. Freestyle lets you play all four sides in turn.'));
 status.setAttribute('aria-live','polite');history.style.whiteSpace='pre-line';
 log.append(el('summary','Move history'),history);
 const newGame=el('button','New game'),undo=el('button','Take back moves'),hide=el('button','Hide menu'),online=el('button','Play Online');
 online.disabled=true;
 panel.append(style,el('h2','Cyber Chess 4'),help,order,newGame,online,el('small','Online rooms unavailable in this build.'));
 const modes=field('Players',[['bots','AI Mode · 4 bots'],['free','Freestyle'],['solo','Solo vs 3 A.i Bots'],['pair','2 local players + 2 bots']]);
 const seats=names.map((n,i)=>[String(i),n+' · '+['Blue','Gold','Light Green','Pink'][i]]);
 const seat=field('Your seat',seats),first=field('First player',[['seat','Your seat moves first'],...seats]);
 const direction=field('Turn direction',[['1','Clockwise'],['-1','Counterclockwise']]);
 const theme=field('Board color',[['classic','Black & White'],['jade','Jade & Ivory'],['wood','Walnut & Honey']]);
 panel.append(status,log,undo,hide);
 hide.onclick=()=>document.getElementById('close').click();
 theme.onchange=()=>{
  const [a,b]={classic:['#ece8dd','#1b2224'],jade:['#fff5dc','#206556'],wood:['#f5d29b','#74452b']}[theme.value];
  light.color.set(a);dark.color.set(b);
  rug?.recolor?.(theme.value==='classic'?'#56595e':b,theme.value==='classic'?'#ffffff':a);
 };
 panel.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()});
 const game=createGame(render);
 function render(){
  const chosen=game.selected,legal=new Set(game.destinations.map(([a,b])=>key(a,b)));
  for(const [a,b] of points){const k=key(a,b);squares.get(k).material=chosen?.x===a&&chosen?.y===b?selectMat:legal.has(k)?legalMat:(a+b)%2?dark:light}
  figures.clear();
  if(rug){
   mirror.clear();markers.clear();mirror.add(markers);
   for(const [a,b] of points){
    const mat=squares.get(key(a,b)).material;
    if(mat!==selectMat&&mat!==legalMat)continue;
    const mark=new T.Mesh(tile,mat);mark.rotation.x=-Math.PI/2;
    mark.position.set(a-7.5,0,b-7.5);mark.userData.cell=[a,b];markers.add(mark);
   }
  }
  for(const p of game.pieces.values()){
   const m=new T.Mesh(pieceGeometry(p.type,p.side),material);
   m.position.set((p.x-7.5)*spacing,.002,(p.y-7.5)*spacing);m.rotation.y=spec.facingYaw[p.side];m.scale.setScalar(.82);m.userData.cell=[p.x,p.y];figures.add(m);
   const raised=chosen===p;
   if(raised)m.position.y+=.014;
   if(rug){
    const copy=m.clone();
    const size=10*.0254/kingBaseTotal;
    copy.position.set(p.x-7.5,.0127-.003+(raised ? .10 : 0),p.y-7.5);
    copy.scale.set(size/rug.stepX,size,size/rug.stepZ);
    mirror.add(copy);
   }
  }
  order.textContent=game.order;status.textContent=game.message;undo.disabled=!game.undoReady;history.textContent=game.history.join('\n')||'No moves yet';
 }
 function start(){
  const side=Number(seat.value),opening=first.value==='seat'?side:Number(first.value);
  const bots=[0,1,2,3].filter(i=>modes.value==='bots'||(modes.value==='solo'&&i!==side)||(modes.value==='pair'&&i%2!==side%2));
  game.reset(bots.length===4?-1:side,opening,Number(direction.value),bots,bots.length===4?'running':null);
 }
 let playing=true;
 newGame.onclick=()=>{start();playing=true;hide.onclick()};undo.onclick=()=>game.takeBack();
 start();return {name,x,z,panel,game,table,hit,mirror,rug,get playing(){return playing}};
}
