import {createWorldTVPublisher,worldYoutubeURL} from './world-media.js';
import {youtubeId,screenTransform} from './market-tv.js';
// South side of Clay, immediately west of Kearny: north-facing facade.
export const isClayTVLot=(row,col,half,slot)=>row===4&&col===3&&half===1&&slot===2;
export function clayTVMount(x,z,w,d,h){
 const gap=5*.3048,roofGap=2.5*.3048,bezel=.08,rows=Math.floor((h-4)/3),firstRemoved=Math.max(0,rows-3);
 // Lift the original cinema frame 2.5 feet without changing its dimensions.
 const width=w-2*(gap+bezel),top=h-roofGap-bezel;
 const lowerLimit=firstRemoved?5.35+3*(firstRemoved-1)+1.1+.18:4.4;
 const height=Math.min(width/2.2,h-gap-bezel-lowerLimit);
 return {x,y:top-height/2,z:z-d/2-.09,width,height,top,bottom:top-height,rotation:Math.PI,firstRemoved,rows,gap,roofGap,bezel};
}
export function hideClayTVWindow(m,floor){return !!m&&floor>=m.firstRemoved&&floor<m.rows;}
export function intersectsClayTV(m,x,y,w,h){
 return !!m&&Math.abs(x-m.x)<(w+m.width)/2+.14&&y+h/2>m.bottom-.14&&y-h/2<m.top+.14;
}
// Clay TV accepts exactly one video; playlist and loop parameters are never forwarded.
export const CLAY_PC_LIMIT=20,CLAY_PC_VISIBLE_ROWS=4;
export function youtubeVideo(value){
 const raw=String(value).trim();
 if(!raw||/\s/.test(raw))return null;
 const id=youtubeId(raw);if(!id)return null;
 return 'https://www.youtube-nocookie.com/embed/'+id+'?'+new URLSearchParams({autoplay:'1',playsinline:'1',rel:'0'});
}
export function pcPlaylistFiles(input){return Array.from(input||[]).slice(0,CLAY_PC_LIMIT);}
export function pcPlaylistStep(index,count,delta,repeat){
 if(count<1||index<0||index>=count)return null;
 const next=index+delta;
 if(next>=0&&next<count)return next;
 return repeat?((next%count)+count)%count:null;
}
export function createClayTV(T,scene,renderer,mount){
 const {x,y,z,width,height,rotation}=mount,group=new T.Group();group.name='Clay Street outdoor TV';group.position.set(x,y,z);group.rotation.y=rotation;scene.add(group);
 const frame=new T.Mesh(new T.BoxGeometry(width+.16,height+.16,.12),new T.MeshStandardMaterial({color:0x25292b,roughness:.54}));group.add(frame);
 const screen=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({color:0x050709,toneMapped:false}));screen.name='Clay TV screen';screen.position.z=.063;group.add(screen);
 const mediaWidth=Math.min(width,height*16/9),mediaHeight=mediaWidth*9/16;
 const media=new T.Mesh(new T.PlaneGeometry(mediaWidth,mediaHeight),new T.MeshBasicMaterial({color:0x050709,toneMapped:false}));media.position.z=.065;group.add(media);
 const video=document.createElement('video');video.playsInline=true;video.preload='metadata';video.style.cssText='position:fixed;left:-10000px;width:480px;height:270px';document.body.append(video);
 const tex=new T.VideoTexture(video);tex.colorSpace=T.SRGBColorSpace;
 const publisher=createWorldTVPublisher('Clay Street TV');
 let iframe=document.createElement('iframe');iframe.title='Clay Street YouTube TV';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';
 iframe.style.cssText='position:absolute;left:0;top:0;width:640px;height:360px;border:0;transform-origin:0 0;visibility:hidden;pointer-events:none';renderer.domElement.parentElement.append(iframe);
 const controls=document.createElement('div');controls.className='clay-tv-controls';
 controls.innerHTML=`<style>
 .clay-tv-controls section{display:grid;gap:8px;margin:12px 0}
 .clay-tv-controls h3{font-size:15px;margin:0;color:#eee5d5}
 .clay-tv-controls input[data-links]{width:100%;min-width:0;padding:9px;background:#edf0ed;color:#1d2b2b;border:1px solid #718784;border-radius:5px}
 .clay-tv-controls .clay-actions{display:flex;gap:6px;flex-wrap:wrap}
 .clay-tv-controls details{border:1px solid #ffffff30;border-radius:6px;padding:6px 8px}
 .clay-tv-controls summary{cursor:pointer;padding:5px 0;font-weight:600}
 .clay-tv-controls [data-list]{list-style:none;margin:4px 0 0;padding:0;max-height:${CLAY_PC_VISIBLE_ROWS*36}px;overflow-y:auto;overscroll-behavior:contain;scrollbar-color:#708d86 #172526}
 .clay-tv-controls [data-list] li{height:36px;min-width:0;display:block}
 .clay-tv-controls [data-list] button{display:block;width:100%;height:36px;text-align:left;padding:6px 8px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;border-radius:3px;background:transparent}
 .clay-tv-controls [data-list] button[aria-current=true]{background:#365c50;color:#f9e8b9;border-color:#d0b47a}
 .clay-tv-controls [data-list] button:hover,.clay-tv-controls [data-list] button:focus-visible{background:#3f5554}
 .clay-tv-controls .clay-repeat{display:flex;align-items:center;justify-content:flex-start;gap:8px;margin:0}
 .clay-tv-controls [data-repeat]{width:auto;flex:none}
 .clay-tv-controls [data-status]{display:block;overflow-wrap:anywhere;margin-top:8px}
 </style><h2>Clay Street TV</h2>
 <section aria-label="YouTube video"><h3>YouTube</h3><input type="text" data-links aria-label="YouTube video link" placeholder="Paste one YouTube video link"><button type="button" data-youtube>Play YouTube video</button></section>
 <section aria-label="PC video playlist"><h3>PC video playlist</h3><button type="button" data-pick>Choose PC videos</button><input type="file" data-files multiple accept="video/*,.mp4,.webm,.mov,.avi,.wmv" hidden>
 <details open><summary data-count>Videos · 0 / ${CLAY_PC_LIMIT}</summary><ol data-list aria-label="PC playlist"></ol><small data-empty>No PC videos selected.</small></details>
 <label class="clay-repeat"><input type="checkbox" data-repeat> Repeat PC playlist</label>
 <div class="clay-actions"><button data-prev type="button">Previous</button><button data-next type="button">Next</button><button data-pause type="button">Pause / resume</button></div>
 <label>PC video volume <input type="range" data-volume min="0" max="1" step=".05" value=".7"></label></section>
 <button data-off type="button">Turn off</button><small data-status role="status">Paste a video link or choose PC videos. Local files stay on your device.</small>`;
 const q=s=>controls.querySelector(s),status=s=>q('[data-status]').textContent=s;
 let kind='off',files=[],urls=[],index=-1,attempt=0;video.volume=.7;
 function map(t){media.material.map=t;media.material.color.set(t?0xffffff:0x050709);media.material.needsUpdate=true;}
 function renderPlaylist(){
  const list=q('[data-list]');q('[data-count]').textContent='Videos · '+files.length+' / '+CLAY_PC_LIMIT;q('[data-empty]').hidden=files.length>0;
  list.replaceChildren(...files.map((f,i)=>{const row=document.createElement('li'),btn=document.createElement('button');btn.type='button';btn.textContent=(i+1)+'. '+f.name;btn.title=f.name;btn.setAttribute('aria-current',String(kind==='local'&&index===i));btn.onclick=()=>local(i);row.append(btn);return row;}));
  highlight();
 }
 function highlight(){
  const list=q('[data-list]');for(let i=0;i<list.children.length;i++)list.children[i].firstElementChild.setAttribute('aria-current',String(kind==='local'&&index===i));
  if(kind==='local'&&index>=0){const top=index*36,bottom=top+36;if(top<list.scrollTop)list.scrollTop=top;else if(bottom>list.scrollTop+CLAY_PC_VISIBLE_ROWS*36)list.scrollTop=bottom-CLAY_PC_VISIBLE_ROWS*36;}
  for(const s of ['[data-prev]','[data-next]','[data-pause]'])q(s).disabled=kind!=='local';
 }
 function stopPlayback(){attempt++;kind='off';iframe=publisher.detach(iframe);iframe.removeAttribute('src');iframe.style.visibility='hidden';video.pause();video.removeAttribute('src');video.load();map(null);highlight();}
 function off(){stopPlayback();status('TV off');}
 function local(i){
  if(i<0||i>=files.length)return;
  if(kind==='youtube'){iframe=publisher.detach(iframe);iframe.removeAttribute('src');iframe.style.visibility='hidden';}
  index=i;kind='local';const token=++attempt;video.src=urls[i];map(tex);publisher.local(tex,video);highlight();
  status('Playing '+files[i].name+' ('+(i+1)+'/'+files.length+')');video.play().catch(()=>{if(token===attempt)status('Playback could not start. Try browser-supported MP4 or WebM.');});
 }
 function step(n){if(kind!=='local'||!files.length)return;const next=pcPlaylistStep(index,files.length,n,q('[data-repeat]').checked);if(next!==null)local(next);else status(n<0?'Start of PC playlist':'End of PC playlist');}
 q('[data-youtube]').onclick=()=>{const src=youtubeVideo(q('[data-links]').value);if(!src){status('Enter one valid YouTube video link. Playlist links are not supported.');return;}stopPlayback();kind='youtube';iframe.src=worldYoutubeURL(src,location.origin);publisher.youtube(iframe,youtubeId(q('[data-links]').value));status('YouTube video loaded. Some videos disallow embeds.');};
 q('[data-pick]').onclick=()=>q('[data-files]').click();
 q('[data-files]').onchange=e=>{const selected=Array.from(e.target.files||[]);e.target.value='';if(!selected.length)return;stopPlayback();urls.forEach(u=>URL.revokeObjectURL(u));files=pcPlaylistFiles(selected);urls=files.map(f=>URL.createObjectURL(f));index=-1;renderPlaylist();local(0);if(selected.length>CLAY_PC_LIMIT)status('Loaded the first '+CLAY_PC_LIMIT+' videos. Playing '+files[0].name+' (1/'+files.length+').');};
 q('[data-prev]').onclick=()=>step(-1);q('[data-next]').onclick=()=>step(1);
 q('[data-pause]').onclick=()=>{if(kind==='local'){if(video.paused)video.play().catch(()=>status('Unable to resume'));else video.pause();}};
 q('[data-off]').onclick=off;q('[data-volume]').oninput=e=>video.volume=Number(e.target.value);
 video.addEventListener('ended',()=>step(1));video.addEventListener('error',()=>{if(kind==='local')status('Unsupported video format. Try H.264 MP4 or WebM.');});
 renderPlaylist();
 controls.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();});
 const ray=new T.Raycaster(),eye=new T.Vector3(),target=new T.Vector3();let lastCheck=0,visible=false;
 const corners=[[-mediaWidth/2,mediaHeight/2],[mediaWidth/2,mediaHeight/2],[mediaWidth/2,-mediaHeight/2],[-mediaWidth/2,-mediaHeight/2]].map(([a,b])=>new T.Vector3(a,b,.067));
 function update(camera,enabled){
  if(kind!=='youtube'||!enabled){iframe.style.visibility='hidden';return;}
  camera.updateMatrixWorld();group.updateMatrixWorld();camera.getWorldPosition(eye);screen.getWorldPosition(target);
  if(eye.z>=target.z||eye.distanceTo(target)>120){iframe.style.visibility='hidden';return;}
  const p=corners.map(v=>group.localToWorld(v.clone()).project(camera));
  if(p.some(v=>v.z< -1||v.z>1)||p.every(v=>v.x< -1)||p.every(v=>v.x>1)||p.every(v=>v.y< -1)||p.every(v=>v.y>1)){iframe.style.visibility='hidden';return;}
  if(performance.now()-lastCheck>350||!lastCheck){lastCheck=performance.now();ray.set(eye,target.clone().sub(eye).normalize());ray.far=Math.max(0,eye.distanceTo(target)-.10);
   visible=!ray.intersectObjects(scene.children,true).some(h=>h.object.visible&&h.object!==screen&&h.object!==media&&h.object!==frame&&!(h.object.material?.transparent&&h.object.material.opacity<.5));}
  const bounds=renderer.domElement.getBoundingClientRect(),matrix=screenTransform(p.map(v=>[(v.x+1)*bounds.width/2,(1-v.y)*bounds.height/2]),640,360);
  if(!visible||!matrix){iframe.style.visibility='hidden';return;}
  iframe.style.transform='matrix3d('+matrix.join(',')+')';iframe.style.visibility='visible';iframe.style.pointerEvents=controls.isConnected&&!document.getElementById('panel').hidden?'auto':'none';
 }
 return {controls,update};
}
