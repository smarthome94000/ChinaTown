import {createWorldTVPublisher,worldYoutubeURL} from './world-media.js';
// Golden Harvest Market: television mounted on the west pedestrian gate pillar.
export const TV_MOUNT=Object.freeze({pillarOffset:-7.45,centerY:1.85,pillarDepth:.65,pillarWidth:.55,edgeGap:.0254,standoff:.0127});
export function tvDimensions(m=TV_MOUNT){const width=m.pillarDepth-2*m.edgeGap;return {width,height:width*9/16};}
export function youtubeId(value){
 try{
  const raw=String(value).trim();if(/^[\w-]{11}$/.test(raw))return raw;
  const u=new URL(raw);if(!['https:','http:'].includes(u.protocol))return null;
  const h=u.hostname.toLowerCase(),p=u.pathname.split('/').filter(Boolean);
  const id=h==='youtu.be'?p[0]:['youtube.com','www.youtube.com','m.youtube.com','www.youtube-nocookie.com','youtube-nocookie.com'].includes(h)?(p[0]==='watch'?u.searchParams.get('v'):['embed','shorts','live'].includes(p[0])?p[1]:null):null;
  return /^[\w-]{11}$/.test(id||'')?id:null;
 }catch{return null}
}
// Map the four iframe corners to the projected screen corners (CSS perspective transform).
export function screenTransform(p,w=480,h=270){
 const [[x0,y0],[x1,y1],[x2,y2],[x3,y3]]=p;
 const dx1=x1-x2,dx2=x3-x2,dx3=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,dy3=y0-y1+y2-y3;
 const det=dx1*dy2-dx2*dy1;
 if(Math.abs(det)<1e-8)return null;
 const g=(dx3*dy2-dx2*dy3)/det,k=(dx1*dy3-dx3*dy1)/det;
 return [(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1];
}
export function createMarketTV(T,scene,renderer,panel,gx,gz){
 const mount=TV_MOUNT,{width,height}=tvDimensions(),center=new T.Vector3(gx+mount.pillarOffset-mount.pillarWidth/2-mount.standoff-.012,mount.centerY,gz);
 const group=new T.Group();group.name='Golden Harvest pillar TV';group.position.copy(center);group.rotation.y=-Math.PI/2;scene.add(group);
 const frame=new T.Mesh(new T.BoxGeometry(width,height,.024),new T.MeshStandardMaterial({color:0x151818,roughness:.68}));group.add(frame);
 const sw=width-.012,sh=height-.012;
 const screen=new T.Mesh(new T.PlaneGeometry(sw,sh),new T.MeshBasicMaterial({color:0x020303,toneMapped:false}));screen.position.z=.013;group.add(screen);
 const video=document.createElement('video');video.playsInline=true;video.preload='metadata';video.style.cssText='position:fixed;left:-10000px;top:0;width:480px;height:270px;pointer-events:none';document.body.append(video);
 const texture=new T.VideoTexture(video);texture.colorSpace=T.SRGBColorSpace;
 const audioCover=document.createElement('canvas');audioCover.width=480;audioCover.height=270;const ctx=audioCover.getContext('2d');ctx.fillStyle='#101c1b';ctx.fillRect(0,0,480,270);ctx.fillStyle='#d6b878';ctx.font='bold 58px sans-serif';ctx.textAlign='center';ctx.fillText('♫',240,140);ctx.font='22px sans-serif';ctx.fillText('Local audio',240,180);
 const audioTexture=new T.CanvasTexture(audioCover);audioTexture.colorSpace=T.SRGBColorSpace;
 const publisher=createWorldTVPublisher('Golden Harvest TV');
 let iframe=document.createElement('iframe');iframe.title='Golden Harvest Market YouTube TV';iframe.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';iframe.allowFullscreen=true;iframe.referrerPolicy='strict-origin-when-cross-origin';iframe.style.cssText='position:absolute;left:0;top:0;width:480px;height:270px;border:0;transform-origin:0 0;visibility:hidden;pointer-events:none';renderer.domElement.parentElement.append(iframe);
 const controls=document.createElement('details');controls.className='market-tv';controls.innerHTML='<summary>YouTube TV</summary><button type="button" data-pick>Choose video from PC</button><input data-files type="file" multiple accept="video/*,audio/*,.mp4,.webm,.mov,.wmv,.avi,.mp3,.m4a,.ogg" hidden><label style="display:flex;gap:8px;justify-content:flex-start;align-items:center"><input data-repeat type="checkbox" style="width:auto">Repeat playlist</label><small>Local files stay on this device.</small><label>YouTube link<input data-link type="url" placeholder="Paste a YouTube link" style="display:block;width:100%;margin-top:5px"></label><button type="button" data-play>Play</button><button type="button" data-view>TV View</button><button type="button" data-off>Turn off</button><small data-status role="status">PC videos play on the screen in VR. YouTube embeds play in the browser.</small>';
 panel.insertBefore(controls,panel.lastElementChild);
 const q=s=>controls.querySelector(s),status=s=>q('[data-status]').textContent=s;
 let urls=[],items=[],index=0,kind='off',focus=false;
 function screenMap(map){screen.material.map=map;screen.material.color.set(map?0xffffff:0x020303);screen.material.needsUpdate=true}
 function clearLocal(){video.pause();video.removeAttribute('src');video.load();for(const u of urls)URL.revokeObjectURL(u);urls=[];items=[];}
 function stopYouTube(){iframe=publisher.detach(iframe);iframe.removeAttribute('src');iframe.style.visibility='hidden';}
 function off(){clearLocal();stopYouTube();kind='off';screenMap(null);status('TV off');}
 function playLocal(i){index=i;const f=items[i];if(!f)return;kind='local';video.src=urls[i];screenMap(f.type.startsWith('audio/')||/\.(mp3|m4a|wav|flac|aac)$/i.test(f.name)?audioTexture:texture);publisher.local(screen.material.map,video);
  status('Playing '+f.name+' ('+(i+1)+'/'+items.length+')');video.play().catch(()=>status('Playback could not start. Try a browser-supported MP4, WebM or MP3.'));
 }
 q('[data-pick]').onclick=()=>q('[data-files]').click();
 q('[data-files]').onchange=e=>{const files=Array.from(e.target.files||[]);e.target.value='';if(!files.length)return;off();items=files;urls=files.map(f=>URL.createObjectURL(f));playLocal(0);};
 video.addEventListener('ended',()=>{if(kind!=='local')return;if(index+1<items.length)playLocal(index+1);else if(q('[data-repeat]').checked)playLocal(0);else status('Playlist finished');});
 video.addEventListener('error',()=>{if(kind==='local')status('This file cannot be decoded by your browser. Try MP4 (H.264/AAC), WebM or MP3.');});
 q('[data-play]').onclick=()=>{const value=q('[data-link]').value.trim();if(!value&&kind==='local'){video.play().catch(()=>status('Unable to resume playback'));return;}const id=youtubeId(value);if(!id){status('Enter a valid YouTube video link.');return;}off();kind='youtube';iframe.src=worldYoutubeURL('https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&playsinline=1&rel=0',location.origin);publisher.youtube(iframe,id);status('YouTube loaded. Use TV View if the video needs a click to start.');};
 q('[data-off]').onclick=off;
 q('[data-view]').onclick=()=>{focus=!focus;q('[data-view]').textContent=focus?'Return to game view':'TV View';};
 controls.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()});
 const ray=new T.Raycaster(),point=new T.Vector3();let visible=true,lastCheck=0;
 const corners=[[-sw/2,sh/2],[sw/2,sh/2],[sw/2,-sh/2],[-sw/2,-sh/2]].map(([x,y])=>new T.Vector3(x,y,.014));
 function update(camera,enabled){
  const menuOpen=panel.isConnected&&!document.getElementById('panel').hidden;
  if(!menuOpen&&focus){focus=false;q('[data-view]').textContent='TV View';}
  if(focus&&menuOpen&&enabled){camera.position.set(center.x-1.2,center.y,center.z);camera.lookAt(center);}
  if(kind!=='youtube'||!enabled){iframe.style.visibility='hidden';return;}
  camera.updateMatrixWorld();group.updateMatrixWorld();
  const target=screen.getWorldPosition(point),eye=camera.getWorldPosition(new T.Vector3());
  if(eye.x>=target.x||eye.distanceTo(target)>35){iframe.style.visibility='hidden';return;}
  const p=corners.map(v=>group.localToWorld(v.clone()).project(camera));
  if(p.some(v=>v.z< -1||v.z>1)||p.every(v=>v.x< -1)||p.every(v=>v.x>1)||p.every(v=>v.y< -1)||p.every(v=>v.y>1)){iframe.style.visibility='hidden';return;}
  if(performance.now()-lastCheck>120||focus){lastCheck=performance.now();ray.set(eye,target.clone().sub(eye).normalize());ray.far=Math.max(0,eye.distanceTo(target)-.025);
   visible=!ray.intersectObjects(scene.children,true).some(hit=>hit.object.visible&&hit.object!==screen&&hit.object!==frame&&!(hit.object.material?.transparent&&hit.object.material.opacity<.5));
  }
  const bounds=renderer.domElement.getBoundingClientRect(),xy=p.map(v=>[(v.x+1)*bounds.width/2,(1-v.y)*bounds.height/2]),matrix=screenTransform(xy);
  if(!visible||!matrix){iframe.style.visibility='hidden';return;}
  iframe.style.transform='matrix3d('+matrix.join(',')+')';iframe.style.visibility='visible';iframe.style.pointerEvents=menuOpen?'auto':'none';
 }
 return {update};
}
