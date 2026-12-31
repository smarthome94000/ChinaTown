import {createParkChessRoomPreview} from './park-chess-room-preview.js';
import {createParkChessGlow} from './park-chess-night-glow.js';
import {createPieceVisuals} from './park-chess-piece-visuals.js';
import {SEATS,COLORS,GLYPHS,POINTS,idAt,point,rotate,newGame,play,undoFour,targets,botMove,inCheck,aiRestartReason,AI_STALEMATE_MOVES} from './park-vr-chess-core.js';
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
export const CARPET_OFFSET=-17.5, CARPET_SPAN=50*.3048;
export const CARPET_THICKNESS=2*.0254, CARPET_RISER=.066, CARPET_SURFACE_HEIGHT=CARPET_RISER+CARPET_THICKNESS;
export function carpetMatPlan(span){
 const scale=CARPET_SPAN/span;
 return {scale,height:CARPET_SURFACE_HEIGHT,thickness:CARPET_THICKNESS/scale,riser:CARPET_RISER/scale,inset:.035/scale};
}
// North-facing player reads all glyphs upright. Only the black North set was rotated.
export const pieceFacing=seat=>Math.PI;
export const controlsSeat=(seat,chosenSeat,humans)=>((seat-chosenSeat+4)%4)<humans;
export function boardPointAt(x,z,span){
 const c=Math.round((x/span*SIZE+SIZE/2-PAD)/STEP),r=Math.round((z/span*SIZE+SIZE/2-PAD)/STEP);
 return idAt(r,c);
}
export function mountParkVRChess(T,group,{top,span,deck=.32}){
 const glow=createParkChessGlow();
 const root=new T.Group();root.name='Task 41 · Park VR Chess';root.position.y=top;group.add(root);
 const cv=document.createElement('canvas');cv.width=cv.height=SIZE;const ctx=cv.getContext('2d');
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 // Span is the full board footprint including the outer margin of the discs.
 const surface=new T.Mesh(new T.PlaneGeometry(span,span),glow.register(new T.MeshStandardMaterial({map,transparent:true,roughness:.65,depthWrite:true}),map,'table'));surface.rotation.x=-Math.PI/2;surface.position.y=.0015;root.add(surface);
 // A lawn-coloured, solid mat; the artwork is on the box's one opaque top face.
 // A slightly inset, dark-green underlay lifts it clear of even the tallest grass.
 const mat=carpetMatPlan(span);
 const rug=new T.Group();rug.name='Task 41 · raised two-inch lawn chess mat';rug.position.set(0,mat.height,CARPET_OFFSET);rug.scale.setScalar(mat.scale);group.add(rug);
 const rugCanvas=document.createElement('canvas');rugCanvas.width=rugCanvas.height=SIZE;const rugCtx=rugCanvas.getContext('2d');
 const rugMap=new T.CanvasTexture(rugCanvas);rugMap.colorSpace=T.SRGBColorSpace;rugMap.anisotropy=4;
 const edgeMat=new T.MeshStandardMaterial({color:0x456442,roughness:1});
 // Use the original cross-shaped board map as the emission mask; green lawn border stays dark.
 const topMat=glow.register(new T.MeshStandardMaterial({map:rugMap,roughness:.92}),map,'lawn');
 const rugSurface=new T.Mesh(new T.BoxGeometry(span,mat.thickness,span),[edgeMat,edgeMat,topMat,edgeMat,edgeMat,edgeMat]);rugSurface.position.y=-mat.thickness/2;rug.add(rugSurface);
 const underlay=new T.Mesh(new T.BoxGeometry(span-2*mat.inset,mat.riser,span-2*mat.inset),new T.MeshStandardMaterial({color:0x334e30,roughness:1}));underlay.position.y=-mat.thickness-mat.riser/2;rug.add(underlay);
 const spacing=span*STEP/SIZE, radius=spacing*.42;
 const {geom,tile,bodyMaterial,face,faceY}=createPieceVisuals(T,radius,glow);const discs=new Map();
 const markGeo=new T.RingGeometry(radius*.78,radius*1.12,24),markMat=new T.MeshBasicMaterial({color:0xf7dc71,side:T.DoubleSide});
 const marks=new T.Group(),rugMarks=new T.Group();root.add(marks);rug.add(rugMarks);const rugDiscs=new Map();
 let state=newGame(),seat=0,humans=0,chosenHumans=0,chosenSeat=0,first=0,matchFirst=0,direction=1,theme='Carved Wood',selected=null,legalIds=[],timer=null,started=true,aiPaused=false,viewAction=()=>{};
 const isHuman=s=>controlsSeat(s,chosenSeat,humans);
 const panel=node('div',null,{class:'park-vr-chess'});
 const hud=node('div',null,{id:'parkChessHUD'});hud.hidden=true;hud.style.cssText='position:absolute;left:14px;bottom:48px;max-width:min(310px,95vw);padding:9px;background:#142b27e8;border:1px solid #658779;border-radius:6px;color:#f8edd7;display:flex;flex-wrap:wrap;gap:5px;z-index:2';
 const hudStatus=node('div',null,{'aria-live':'polite'});hudStatus.style.cssText='width:100%;font-weight:700';hud.append(hudStatus);
 for(const [label,action] of [['Table','table'],['North lawn','carpet'],['Settings','settings'],['Undo','undo'],['Exit','exit']]){const b=node('button',label,{type:'button'});b.onclick=()=>action==='undo'?undoMove():viewAction(action);hud.append(b)}
 const aiToggle=node('button','Pause AI',{type:'button'});aiToggle.hidden=true;aiToggle.onclick=()=>{aiPaused=!aiPaused;clearTimeout(timer);drawPanel();schedule()};hud.append(aiToggle);
 document.body.append(hud);
 panel.append(node('h2','Park VR Chess'));
 const turnOrder=node('div',null,{class:'turn-order'}),controls=node('div',null,{class:'controls'}),status=node('div',null,{'aria-live':'polite',class:'match-status'});
 function select(label,opts,value,change){const l=node('label',label),s=node('select');for(const [v,t] of opts){s.append(node('option',t,{value:v}))}s.value=value;if(change)s.onchange=()=>change(s.value);else{s.disabled=true;s.title='Available in a later update';}l.append(s);controls.append(l);return s}
 const button=(label,fn,cls='')=>{const b=node('button',label,{type:'button',class:cls});if(fn)b.onclick=fn;else{b.disabled=true;b.title='Available in a later update';}controls.append(b);return b};
 button('New game',()=>{clearTimeout(timer);state=newGame(first,direction);matchFirst=first;humans=chosenHumans;chosenSeat=seat;started=true;aiPaused=false;selected=null;legalIds=[];refresh();schedule();viewAction('close')},'new-match');
 const roomPreview=createParkChessRoomPreview(document,{onMenuToggle:()=>viewAction('room-menu')});
 const openOnline=()=>{roomPreview.updatePlayers(+onlinePlayers.value,seat);roomPreview.open();};
 const playOnline=button('Play Online',openOnline);playOnline.title='Preview online room layout only';
 const onlinePlayers=select('Online players',[[2,'2 humans + 2 AI bots'],[3,'3 humans + 1 AI bot'],[4,'4 humans']],2,v=>roomPreview.updatePlayers(+v,seat));
 button('Create room',null);
 controls.append(roomPreview.room);
 button('Download Offline',null);
 const modeSelect=select('Players',[[0,'AI Mode · 4 bots'],[1,'Solo vs 3 AI bots'],[2,'2 humans + 2 AI'],[3,'3 humans + AI'],[4,'Freestyle Mode · all seats']],0,v=>{chosenHumans=+v});
 const seatSelect=select('Your seat',SEATS.map((s,i)=>[i,s+' · '+['Black','Pink','Blue','Gold'][i]]),0,v=>{seat=+v;roomPreview.updatePlayers(+onlinePlayers.value,seat);viewAction('seat',seat)});
 const firstSelect=select('First player',SEATS.map((s,i)=>[i,s]),0,v=>{first=+v});
 const dirSelect=select('Turn direction',[[1,'Clockwise'],[-1,'Counterclockwise']],1,v=>{direction=+v});
 select('Board color',Object.keys(THEMES).map(s=>[s,s]),theme,v=>{theme=v;refresh()});
 function undoMove(){clearTimeout(timer);if(undoFour(state)){if(humans===0)aiPaused=true;selected=null;legalIds=[];refresh()}schedule()}
 const history=node('ol');const detail=node('details',null,{class:'move-history',open:''});detail.append(node('summary','Move history'),history);
 const footer=node('div',null,{class:'controls bottom-actions'});
 const undo=node('button','Take back moves',{type:'button'});undo.onclick=undoMove;
 const reset=node('button','Reset view',{type:'button'});reset.onclick=()=>{seat=0;seatSelect.value='0';viewAction('reset')};
 footer.append(undo,reset);
 const help=node('details',null,{class:'rules-help'});help.append(node('summary','Controls and rules'),node('div','Pick up a piece on the table or north lawn, then select or drag to a marked destination. Both surfaces share one match. By default, AI Mode starts automatically when Chinatown loads, with four bots, restarting after a win, draw or 20 capture-free moves with two sides remaining, even after leaving Chess Mode; Freestyle Mode lets you play each side in turn. Undo reverses up to four completed moves; AI Mode pauses after undo. New game applies the settings. WASD or left gamepad stick to move; drag empty space with the left mouse button, right-drag, or use the right gamepad stick to look around. Chess zoom is temporarily disabled. Local play; rules are provisional.',{class:'hint'}));
 panel.append(turnOrder,controls,status,detail,footer,help);
 function drawPanel(){
  turnOrder.textContent=Array.from({length:4},(_,i)=>SEATS[(matchFirst+i*state.direction+4)%4]).join(' → ');
  aiToggle.hidden=humans!==0;aiToggle.textContent=aiPaused?'Resume AI':'Pause AI';
  const restart=humans===0?aiRestartReason(state):null;
  status.textContent=state.winner!==null?SEATS[state.winner]+' wins':state.draw?'Draw':restart==='no-capture'?'Draw · '+AI_STALEMATE_MOVES+' moves without capture':SEATS[state.turn]+' · '+(isHuman(state.turn)?'Your turn':aiPaused?'AI paused':'AI thinking')+(inCheck(state.board,state.turn)?' · Check':'');
  if(restart)status.textContent+=aiPaused?' · AI paused':' · Restarting';hudStatus.textContent=status.textContent+(selected?' · Piece lifted':'');history.replaceChildren(...(state.history.length?state.history.slice(-20).map(h=>node('li',SEATS[h.seat]+' '+GLYPHS[h.type]+' '+h.from+' → '+h.to)):[node('li','New game. '+SEATS[matchFirst]+' starts; '+(state.direction===1?'clockwise':'counterclockwise')+' order.')]));history.start=Math.max(1,state.history.length-19);undo.disabled=!state.history.length;
 }
 function refresh(){
  grid(ctx,theme);map.needsUpdate=true;
  rugCtx.fillStyle='#466743';rugCtx.fillRect(0,0,SIZE,SIZE);rugCtx.drawImage(cv,0,0);rugMap.needsUpdate=true;
  for(const o of discs.values())root.remove(o);discs.clear();for(const o of rugDiscs.values())rug.remove(o);rugDiscs.clear();marks.clear();rugMarks.clear();
  for(const {id,r,c} of POINTS){const p=state.board[id];if(!p)continue;const [x,y]=pixel(r,c);const g=new T.Group();g.position.set((x/SIZE-.5)*span,id===selected?.044:.006,(y/SIZE-.5)*span);
   const disc=new T.Mesh(geom,bodyMaterial(p.seat));disc.userData.pointId=id;g.add(disc);const token=new T.Mesh(tile,face(p));token.rotation.x=-Math.PI/2;
   // Correct the North/black glyphs; the other three colors retain their existing orientation.
   token.rotation.z=pieceFacing(p.seat);token.position.y=faceY;g.add(token);root.add(g);discs.set(id,g);const copy=g.clone();rug.add(copy);rugDiscs.set(id,copy);
  }
  for(const id of [...legalIds,...(selected?[selected]:[])]){const p=point(id),[x,y]=pixel(p.r,p.c);const m=new T.Mesh(markGeo,markMat);m.rotation.x=-Math.PI/2;m.position.set((x/SIZE-.5)*span,.014,(y/SIZE-.5)*span);marks.add(m);rugMarks.add(m.clone())}
  drawPanel()
 }
 // Preview motion never mutates the logical board; both views follow the same piece.
 const dragPlane=new T.Plane(),dragPoint=new T.Vector3(),dragOrigin=new T.Vector3();
 function projected(ray,carpet){const board=carpet?rug:root;board.updateWorldMatrix(true,false);board.getWorldPosition(dragOrigin);dragPlane.setFromNormalAndCoplanarPoint(new T.Vector3(0,1,0),dragOrigin);const p=ray.ray.intersectPlane(dragPlane,dragPoint);return p?board.worldToLocal(p):null;}
 function inspectSelected(carpet){
  const board=carpet?rug:root,piece=(carpet?rugDiscs:discs).get(selected);if(!piece)return null;
  board.updateWorldMatrix(true,false);const p=piece.position.clone();p.y+=.004;return board.localToWorld(p);
 }
 function inspectPoint(ray,carpet){
  const board=carpet?rug:root,p=projected(ray,carpet);if(!p||Math.abs(p.x)>span/2||Math.abs(p.z)>span/2)return null;
  const id=boardPointAt(p.x,p.z,span),piece=(carpet?rugDiscs:discs).get(id);
  if(piece){p.copy(piece.position);p.y+=.004;}else p.y=.002;
  return board.localToWorld(p);
 }
 function moveHeld(ray,carpet){if(!selected)return;const p=projected(ray,carpet);if(!p)return;for(const objects of [discs,rugDiscs]){const piece=objects.get(selected);if(piece)piece.position.set(p.x,.044,p.z);}}
 function cancelHeld(){if(selected){selected=null;legalIds=[];refresh();}}
 function dropHeld(ray,carpet){if(!selected)return;const p=projected(ray,carpet),id=p&&boardPointAt(p.x,p.z,span);if(id&&legalIds.includes(id)){choose(id);return;}cancelHeld();}
 function schedule(){
  clearTimeout(timer);timer=null;
  if(!started||(humans===0&&aiPaused))return;
  if(humans===0&&aiRestartReason(state)){
   timer=setTimeout(()=>{
    if(aiPaused||humans!==0)return;
    state=newGame(matchFirst,state.direction);selected=null;legalIds=[];refresh();schedule();
   },1500);return;
  }
  if(state.winner!==null||state.draw||isHuman(state.turn))return;
  timer=setTimeout(()=>{
   if(humans===0&&aiPaused)return;
   const m=botMove(state);
   if(m)play(state,m.from,m.to);
   else if(humans===0)state.draw=true;
   selected=null;legalIds=[];refresh();
   if(m||humans===0)schedule();
  },3000+Math.floor(Math.random()*3001));
 }
 function choose(id){if(!id||state.winner!==null||state.draw)return;if(!started)started=true;if(!isHuman(state.turn))return;if(selected&&legalIds.includes(id)){play(state,selected,id);selected=null;legalIds=[];refresh();schedule();return}selected=state.board[id]?.seat===state.turn?id:null;legalIds=selected?targets(state.board,selected):[];refresh()}
 refresh();schedule();return {panel,hud,roomPreview,name:'Park VR Chess',openOnline,choose,setNight:glow.setNight,setViewAction(fn){viewAction=fn},setActive(on){if(humans===0)return;if(on)schedule();else{clearTimeout(timer);timer=null;}},get selected(){return selected},get seat(){return seat},inspectPoint,inspectSelected,moveHeld,dropHeld,cancelHeld,pick(ray){root.updateWorldMatrix(true,true);rug.updateWorldMatrix(true,true);
  const objects=[surface,rugSurface,...Array.from(discs.values(),g=>g.children[0]),...Array.from(rugDiscs.values(),g=>g.children[0])];
  for(const hit of ray.intersectObjects(objects,false)){if(hit.object.userData.pointId)return {id:hit.object.userData.pointId,carpet:hit.object.parent.parent===rug};
   const carpet=hit.object===rugSurface;if(carpet&&hit.face?.normal.y<.99)continue;const local=(carpet?rug:root).worldToLocal(hit.point.clone());const id=boardPointAt(local.x,local.z,span);if(id)return {id,carpet};
  }
 },hit(ray){return this.pick(ray)?.id},get state(){return state}};
}
