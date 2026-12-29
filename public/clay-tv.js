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
// Accept a public playlist URL, one video URL, or a line-separated video queue.
export function youtubeQueue(value,repeat=false){
 const lines=String(value).trim().split(/\s+/).filter(Boolean);
 if(!lines.length)return null;
 let list=null;const ids=[];
 for(const line of lines){
  try{const u=new URL(line);if(['http:','https:'].includes(u.protocol)&&['youtube.com','www.youtube.com','m.youtube.com','youtu.be','www.youtube-nocookie.com','youtube-nocookie.com'].includes(u.hostname.toLowerCase())){
    const candidate=u.searchParams.get('list');if(candidate&&/^[\w-]{2,150}$/.test(candidate)){if(lines.length!==1)return null;list=candidate;break;}
  }}catch{}
  const id=youtubeId(line);if(!id)return null;ids.push(id);
 }
 const p=new URLSearchParams({autoplay:'1',playsinline:'1',rel:'0'});
 let path;
 if(list){path='videoseries';p.set('list',list);}
 else{path=ids[0];if(ids.length>1||repeat)p.set('playlist',(repeat?ids:ids.slice(1)).join(','));}
 if(repeat)p.set('loop','1');
 return 'https://www.youtube-nocookie.com/embed/'+path+'?'+p;
}
export function createClayTV(T,scene,renderer,mount){
 const {x,y,z,width,height,rotation}=mount,group=new T.Group();group.name='Clay Street outdoor TV';group.position.set(x,y,z);group.rotation.y=rotation;scene.add(group);
 const frame=new T.Mesh(new T.BoxGeometry(width+.16,height+.16,.12),new T.MeshStandardMaterial({color:0x25292b,roughness:.54}));group.add(frame);
 const screen=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({color:0x050709,toneMapped:false}));screen.name='Clay TV screen';screen.position.z=.063;group.add(screen);
 const mediaWidth=Math.min(width,height*16/9),mediaHeight=mediaWidth*9/16;
 const media=new T.Mesh(new T.PlaneGeometry(mediaWidth,mediaHeight),new T.MeshBasicMaterial({color:0x050709,toneMapped:false}));media.position.z=.065;group.add(media);
 const video=document.createElement('video');video.playsInline=true;video.preload='metadata';video.style.cssText='position:fixed;left:-10000px;width:480px;height:270px';document.body.append(video);
 const tex=new T.VideoTexture(video);tex.colorSpace=T.SRGBColorSpace;
 const iframe=document.createElement('iframe');iframe.title='Clay Street YouTube TV';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';
 iframe.style.cssText='position:absolute;left:0;top:0;width:640px;height:360px;border:0;transform-origin:0 0;visibility:hidden;pointer-events:none';renderer.domElement.parentElement.append(iframe);
 const controls=document.createElement('div');controls.innerHTML='<h2>Clay Street TV</h2><label>YouTube video or playlist links<textarea data-links rows="3" placeholder="Paste a playlist URL or one video link per line" style="display:block;width:100%;box-sizing:border-box;margin:8px 0"></textarea></label><button data-youtube>Play YouTube playlist</button><button data-pick>Choose PC videos</button><input type="file" data-files multiple accept="video/*,.mp4,.webm,.mov,.avi,.wmv" hidden><p><label><input type="checkbox" data-repeat style="width:auto"> Repeat playlist</label></p><button data-prev>Previous PC video</button><button data-next>Next PC video</button><button data-pause>Pause / resume PC video</button><button data-off>Turn off</button><label>PC video volume <input type="range" data-volume min="0" max="1" step=".05" value=".7"></label><small data-status role="status">Paste a YouTube playlist link or select videos from your PC. Local files stay on your device.</small>';
 const q=s=>controls.querySelector(s),status=s=>q('[data-status]').textContent=s;
 let kind='off',files=[],urls=[],index=0;video.volume=.7;
 function map(t){media.material.map=t;media.material.color.set(t?0xffffff:0x050709);media.material.needsUpdate=true;}
 function off(){kind='off';iframe.removeAttribute('src');iframe.style.visibility='hidden';video.pause();video.removeAttribute('src');video.load();urls.forEach(u=>URL.revokeObjectURL(u));urls=[];files=[];map(null);status('TV off');}
 function local(i){index=i;kind='local';video.src=urls[i];map(tex);status('Playing '+files[i].name+' ('+(i+1)+'/'+files.length+')');video.play().catch(()=>status('Playback could not start. Try browser-supported MP4 or WebM.'));}
 function step(n){if(kind!=='local'||!files.length)return;const next=index+n;if(next>=0&&next<files.length)local(next);else if(q('[data-repeat]').checked)local((next+files.length)%files.length);else status('End of PC playlist');}
 q('[data-youtube]').onclick=()=>{const src=youtubeQueue(q('[data-links]').value,q('[data-repeat]').checked);if(!src){status('Enter a valid YouTube playlist URL or video links.');return;}off();kind='youtube';iframe.src=src;status('YouTube playlist loaded. Use the on-screen YouTube controls while this panel is open. Some videos disallow embeds.');};
 q('[data-pick]').onclick=()=>q('[data-files]').click();
 q('[data-files]').onchange=e=>{const selected=Array.from(e.target.files||[]);e.target.value='';if(!selected.length)return;off();files=selected;urls=files.map(f=>URL.createObjectURL(f));local(0);};
 q('[data-prev]').onclick=()=>step(-1);q('[data-next]').onclick=()=>step(1);
 q('[data-pause]').onclick=()=>{if(kind==='local'){if(video.paused)video.play().catch(()=>status('Unable to resume'));else video.pause();}};
 q('[data-off]').onclick=off;q('[data-volume]').oninput=e=>video.volume=Number(e.target.value);
 video.addEventListener('ended',()=>step(1));video.addEventListener('error',()=>{if(kind==='local')status('Unsupported video format. Try H.264 MP4 or WebM.');});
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
