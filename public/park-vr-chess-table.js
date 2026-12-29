import {SEATS,COLORS,GLYPHS,POINTS,idAt,point,rotate,newGame,play,undo,targets,botMove,inCheck} from './park-vr-chess-core.js';
const THEMES={'Carved Wood':['#d9ad72','#5a3721'],'Light Green':['#c1ddb3','#34563e'],'White':['#f6f0e0','#49453d'],'Warm Maple':['#e2bd89','#80572e'],'Slate Blue':['#829cab','#253b4a']};
const SIZE=900, PAD=32, STEP=(SIZE-2*PAD)/26;
const pixel=(r,c)=>[PAD+c*STEP,PAD+r*STEP];
function shape(ctx){const l=PAD-STEP*.55,h=SIZE-l,a=PAD+6.45*STEP,b=SIZE-a;ctx.beginPath();[[a,l],[b,l],[b,a],[h,a],[h,b],[b,b],[b,h],[a,h],[a,b],[l,b],[l,a],[a,a]].forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath()}
function grid(ctx,theme,base=true){ctx.clearRect(0,0,SIZE,SIZE);const [fill,ink]=THEMES[theme];ctx.save();shape(ctx);ctx.clip();ctx.fillStyle=fill;ctx.fillRect(0,0,SIZE,SIZE);
 if(base&&theme==='Carved Wood'){for(let i=0;i<160;i++){ctx.strokeStyle=i%2?'#5b341408':'#fff8d710';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(0,i*6);ctx.bezierCurveTo(280,i*6+5,650,i*6-7,SIZE,i*6+2);ctx.stroke()}}
 ctx.strokeStyle=ink;ctx.lineWidth=1.7;ctx.beginPath();for(let n=0;n<27;n++){const lo=n>=7&&n<=19?0:7,hi=26-lo;let [x,y]=pixel(n,lo);ctx.moveTo(x,y);[x,y]=pixel(n,hi);ctx.lineTo(x,y);[x,y]=pixel(lo,n);ctx.moveTo(x,y);[x,y]=pixel(hi,n);ctx.lineTo(x,y)}
 for(let s=0;s<4;s++)for(const [a,b] of [[[0,12],[2,14]],[[0,14],[2,12]]]){ctx.moveTo(...pixel(...rotate(...a,s)));ctx.lineTo(...pixel(...rotate(...b,s)))}
 ctx.stroke();ctx.restore()}
function node(tag,txt,attrs={}){const n=document.createElement(tag);if(txt)n.textContent=txt;for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);return n}
export function mountParkVRChess(T,group,{top,span}){
 const root=new T.Group();root.name='Task 41 · Park VR Chess';root.position.y=top;group.add(root);
 const cv=document.createElement('canvas');cv.width=cv.height=SIZE;const ctx=cv.getContext('2d');
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 // Span is the full board footprint including the outer margin of the discs.
 const surface=new T.Mesh(new T.PlaneGeometry(span,span),new T.MeshStandardMaterial({map,transparent:true,roughness:.65,depthWrite:true}));surface.rotation.x=-Math.PI/2;surface.position.y=.0015;root.add(surface);
 const spacing=span*STEP/SIZE, radius=spacing*.42;
 const geom=new T.CylinderGeometry(radius,radius,.007,24);const tile=new T.PlaneGeometry(radius*2,radius*2);const discs=new Map();
 const labels=new Map();
 function face(p){const key=p.seat+p.type;if(labels.has(key))return labels.get(key);const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle=COLORS[p.seat];x.beginPath();x.arc(64,64,62,0,Math.PI*2);x.fill();x.strokeStyle='#ffffff55';x.lineWidth=3;x.beginPath();x.arc(64,64,50,0,Math.PI*2);x.stroke();x.fillStyle=p.seat===1?'#451529':'#fff1cf';x.font='bold 72px serif';x.textAlign='center';x.textBaseline='middle';x.fillText(GLYPHS[p.type],64,66);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false});labels.set(key,m);return m}
 const materials=COLORS.map(color=>new T.MeshStandardMaterial({color,roughness:.4}));
 const markGeo=new T.RingGeometry(radius*.78,radius*1.12,24),markMat=new T.MeshBasicMaterial({color:0xf7dc71,side:T.DoubleSide});
 const marks=new T.Group();root.add(marks);
 let state=newGame(),seat=0,humans=1,chosenHumans=1,chosenSeat=0,first=0,direction=1,theme='Carved Wood',selected=null,legalIds=[],timer=null,viewMode='board',started=false;
 const isHuman=s=>((s-chosenSeat+4)%4)<humans;
 const panel=node('div',null,{class:'park-vr-chess'});panel.innerHTML='<style>#panel:has(.park-vr-chess){width:min(860px,96vw);max-height:94dvh;background:#142b27;color:#f8edd7;border:1px solid #658779;padding:18px;overflow:auto}.park-vr-chess{font:14px system-ui}.park-vr-chess h2{margin:0 0 8px}.park-vr-chess .controls{display:flex;flex-wrap:wrap;gap:8px;align-items:end}.park-vr-chess label{display:flex;flex-direction:column;gap:3px;font-size:12px}.park-vr-chess :is(select,button){background:#1b4138;color:#f8edd7;border:1px solid #659381;border-radius:7px;padding:7px;cursor:pointer}.park-vr-chess canvas{width:min(100%,66vh);height:auto;display:block;margin:8px auto;background:#1b5c48;border:5px solid #2b7b61;border-radius:18px;touch-action:manipulation}.park-vr-chess .perspective{transform:scaleY(.82);transform-origin:center center}.park-vr-chess [aria-live]{padding:8px 0;font-weight:700}.park-vr-chess .hint{font-size:12px;color:#c7d7cb}.park-vr-chess ol{max-height:85px;overflow:auto;margin:4px}</style>';
 panel.append(node('h2','Park VR Chess'),node('div','533 intersections · 4 seats · 88 starting pieces',{class:'hint'}));
 const controls=node('div',null,{class:'controls'}),status=node('div',null,{'aria-live':'polite'}),boardCanvas=node('canvas',null,{'aria-label':'Four-player chess board, click a piece then a highlighted intersection'});boardCanvas.width=boardCanvas.height=SIZE;const bc=boardCanvas.getContext('2d');
 function select(label,opts,value,change){const l=node('label',label),s=node('select');for(const [v,t] of opts){s.append(node('option',t,{value:v}))}s.value=value;s.onchange=()=>change(s.value);l.append(s);controls.append(l);return s}
 const seatSelect=select('Seat',SEATS.map((s,i)=>[i,s]),0,v=>{seat=+v;drawPanel()});
 const modeSelect=select('Players',[[1,'Solo + 3 AI'],[2,'2 humans + 2 AI'],[3,'3 humans + AI'],[4,'4 local humans']],1,v=>{chosenHumans=+v});
 const firstSelect=select('Starts',SEATS.map((s,i)=>[i,s]),0,v=>{first=+v});
 const dirSelect=select('Order',[[1,'Clockwise'],[-1,'Counterclockwise']],1,v=>{direction=+v});
 select('Board color',Object.keys(THEMES).map(s=>[s,s]),theme,v=>{theme=v;refresh()});
 const button=(label,fn)=>{const b=node('button',label,{type:'button'});b.onclick=fn;controls.append(b);return b};
 button('New game',()=>{clearTimeout(timer);state=newGame(first,direction);humans=chosenHumans;chosenSeat=seat;started=true;selected=null;legalIds=[];refresh();schedule()});
 button('Undo',()=>{clearTimeout(timer);if(undo(state)){while(humans<4&&!isHuman(state.turn)&&state.history.length)undo(state);selected=null;legalIds=[];refresh()}schedule()});
 button('Board view',()=>{viewMode='board';boardCanvas.classList.remove('perspective');drawPanel()});
 button('Reset view',()=>{seat=0;seatSelect.value='0';viewMode='perspective';boardCanvas.classList.add('perspective');drawPanel()});
 const history=node('ol');const detail=node('details');detail.append(node('summary','Move history'),history);
 panel.append(controls,status,boardCanvas,node('div','Select a piece, then a marked destination. New game applies seat, player count, starting seat and turn direction. Seat changes during play rotate the view only. Local preview: online rooms and headset settings pending. Rules are provisional.',{class:'hint'}),detail);
 function drawPanel(){
  // North is nearest to the viewer by default, looking south.
  const n=(2-seat+4)%4;bc.clearRect(0,0,SIZE,SIZE);bc.save();bc.translate(SIZE/2,SIZE/2);bc.rotate(n*Math.PI/2);bc.translate(-SIZE/2,-SIZE/2);grid(bc,theme);
  for(const id of legalIds){const p=point(id),[x,y]=pixel(p.r,p.c);bc.fillStyle='#f5df65';bc.beginPath();bc.arc(x,y,STEP*.17,0,Math.PI*2);bc.fill()}
  for(const {id,r,c} of POINTS){const p=state.board[id];if(!p)continue;const [x,y]=pixel(r,c);bc.fillStyle=COLORS[p.seat];bc.beginPath();bc.arc(x,y,STEP*.43,0,Math.PI*2);bc.fill();bc.lineWidth=id===selected?4:1.4;bc.strokeStyle=id===selected?'#fff36e':'#ffffff66';bc.stroke();bc.save();bc.translate(x,y);bc.rotate(-n*Math.PI/2);bc.fillStyle=p.seat===1?'#451529':'#fff1cf';bc.font='bold '+STEP*.53+'px serif';bc.textAlign='center';bc.textBaseline='middle';bc.fillText(GLYPHS[p.type],0,1);bc.restore()}
  bc.restore();status.textContent=state.winner!==null?SEATS[state.winner]+' wins':state.draw?'Draw':SEATS[state.turn]+' · '+(isHuman(state.turn)?'Your turn':'AI thinking')+(inCheck(state.board,state.turn)?' · Check':'');history.replaceChildren(...state.history.slice(-20).map(h=>node('li',SEATS[h.seat]+' '+GLYPHS[h.type]+' '+h.from+' → '+h.to)));
 }
 function refresh(){
  grid(ctx,theme);map.needsUpdate=true;
  for(const o of discs.values())root.remove(o);discs.clear();marks.clear();
  for(const {id,r,c} of POINTS){const p=state.board[id];if(!p)continue;const [x,y]=pixel(r,c);const g=new T.Group();g.position.set((x/SIZE-.5)*span,.006,(y/SIZE-.5)*span);
   const disc=new T.Mesh(geom,materials[p.seat]);g.add(disc);const token=new T.Mesh(tile,face(p));token.rotation.x=-Math.PI/2;
   // South, East, West glyphs face North; North faces South.
   token.rotation.z=p.seat===0?0:Math.PI;token.position.y=.004;g.add(token);root.add(g);discs.set(id,g);
  }
  for(const id of legalIds){const p=point(id),[x,y]=pixel(p.r,p.c);const m=new T.Mesh(markGeo,markMat);m.rotation.x=-Math.PI/2;m.position.set((x/SIZE-.5)*span,.014,(y/SIZE-.5)*span);marks.add(m)}
  drawPanel()
 }
 function schedule(){clearTimeout(timer);if(!started||state.winner!==null||state.draw||isHuman(state.turn))return;timer=setTimeout(()=>{const m=botMove(state);if(m)play(state,m.from,m.to);selected=null;legalIds=[];refresh();if(m)schedule()},400)}
 function choose(id){if(!id||state.winner!==null||state.draw)return;if(!started)started=true;if(!isHuman(state.turn)){schedule();return}if(selected&&legalIds.includes(id)){play(state,selected,id);selected=null;legalIds=[];refresh();schedule();return}selected=state.board[id]?.seat===state.turn?id:null;legalIds=selected?targets(state.board,selected):[];refresh()}
 boardCanvas.onclick=e=>{const rect=boardCanvas.getBoundingClientRect(),bx=boardCanvas.clientLeft*rect.width/boardCanvas.offsetWidth,by=boardCanvas.clientTop*rect.height/boardCanvas.offsetHeight,x=(e.clientX-rect.left-bx)/(rect.width-2*bx)*SIZE,y=(e.clientY-rect.top-by)/(rect.height-2*by)*SIZE;const c=Math.round((x-PAD)/STEP),r=Math.round((y-PAD)/STEP),n=(2-seat+4)%4;choose(idAt(...rotate(r,c,4-n)))};
 refresh();return {panel,name:'Park VR Chess',choose,hit(ray){const hit=ray.intersectObject(surface,false)[0];if(!hit)return;const p=root.worldToLocal(hit.point.clone());const c=Math.round((p.x/span*SIZE+SIZE/2-PAD)/STEP),r=Math.round((p.z/span*SIZE+SIZE/2-PAD)/STEP);return idAt(r,c)},get state(){return state}};
}
