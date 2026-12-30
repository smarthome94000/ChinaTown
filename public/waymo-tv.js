import {youtubeId,screenTransform} from './market-tv.js';
import {worldMedia,youtubeAPI} from './world-media.js';
export function mirrorState(){const enabled=[true,false,false];return {enabled:i=>enabled[i]===true,toggle(i){if(i!==1&&i!==2)return false;return enabled[i]=!enabled[i];},reset(){enabled[1]=enabled[2]=false;}};}
export function syncCommand(master,mirror){return {seek:Math.abs(master.time-mirror.time)>1.25?master.time:null,play:master.state===1&&mirror.state!==1&&mirror.state!==3,pause:master.state!==1&&(mirror.state===1||mirror.state===3)};}
// The housing dimensions are authoritative: the screen and mirror control are inset on its front face.
export function waymoScreenFit(i,w,h=.56*w,depth=.032){
 const rear=i===1||i===2,buttonHeight=rear ? .062*w : 0,gap=rear ? .022*w : 0;
 const videoWidth=Math.min(w*(rear ? .68 : .80),(h-.07*w-buttonHeight-gap)*16/9),videoHeight=videoWidth*9/16;
 const stackHeight=videoHeight+buttonHeight+gap;
 return {videoWidth,videoHeight,videoY:rear?(buttonHeight+gap)/2:0,buttonWidth:w*.43,buttonHeight,buttonY:rear?-stackHeight/2+buttonHeight/2:0,faceZ:depth/2+.0015};
}
export function createWaymoTV(T,cabin,renderer){
 const state=mirrorState(),screens=[],buttons=[],players=[null,null,null],ready=[false,false,false],slots=[0,0,0],hosts=[];
 const video=document.createElement('video');video.playsInline=true;video.preload='metadata';document.body.append(video);video.style.cssText='position:fixed;left:-10000px;width:480px;height:270px';
 const texture=new T.VideoTexture(video);texture.colorSpace=T.SRGBColorSpace;
 let kind='off',id='',urls=[],items=[],index=0,lastSync=0,active=false,activeWorld=null;
 const rearWorld=i=>i>0?activeWorld:null;
 const programKind=i=>rearWorld(i)?.kind??kind;
 const programId=i=>rearWorld(i)?.id??id;
 const controls=document.createElement('div');controls.innerHTML='<h2>Waymo TV · Screen 1</h2><label>YouTube link<input data-link type="url" placeholder="Paste YouTube link"></label><button data-play>Play YouTube</button><button data-pick>Choose video from PC</button><input data-files type="file" multiple accept="video/*,.mp4,.webm,.mov,.avi,.wmv" hidden><button data-pause>Pause / resume</button><button data-off>Turn off</button><label>Rear Mirror source<select data-source><option value="world">World TV when available</option><option value="dashboard">Dashboard TV only</option></select></label><small data-world role="status"></small><small data-status role="status">Choose a local video or YouTube link. Local files stay on your device.</small>';
 const q=s=>controls.querySelector(s),status=s=>q('[data-status]').textContent=s;
 const blank=0x10151b;
 function labelTexture(text,fill){const c=document.createElement('canvas');c.width=256;c.height=64;const ctx=c.getContext('2d');ctx.fillStyle=fill;ctx.fillRect(0,0,256,64);ctx.fillStyle='white';ctx.font='32px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,128,32);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
 function refresh(){
  for(let i=0;i<3;i++){const s=screens[i];const map=state.enabled(i)&&programKind(i)==='local'?(rearWorld(i)?.texture??texture):null;s.material.map=map;s.material.color.set(map?0xffffff:blank);s.material.needsUpdate=true;}
  for(let j=0;j<2;j++){const b=buttons[j],map=state.enabled(j+1)?b.userData.on:b.userData.off;b.material.map=map;b.material.needsUpdate=true;}
 }
 function register(i,x,y,z,w,h=.56*w,depth=.032){
  const fit=waymoScreenFit(i,w,h,depth);
  const s=new T.Mesh(new T.PlaneGeometry(fit.videoWidth,fit.videoHeight),new T.MeshBasicMaterial({color:blank,toneMapped:false}));s.name='Waymo TV Screen '+(i+1);s.position.set(x,y+fit.videoY,z+fit.faceZ);cabin.add(s);screens[i]=s;
  const host=document.createElement('div');host.style.cssText='position:absolute;left:0;top:0;width:480px;height:270px;transform-origin:0 0;visibility:hidden;pointer-events:none;overflow:hidden';renderer.domElement.parentElement.append(host);hosts[i]=host;
  if(i){const b=new T.Mesh(new T.PlaneGeometry(fit.buttonWidth,fit.buttonHeight),new T.MeshBasicMaterial({toneMapped:false}));b.name='Screen '+(i+1)+' Mirror';b.position.set(x,y+fit.buttonY,z+fit.faceZ);b.userData.off=labelTexture('Mirror','#46576b');b.userData.on=labelTexture('Mirror','#16835f');b.material.map=b.userData.off;cabin.add(b);buttons[i-1]=b;}
 }
 function destroy(i){slots[i]++;try{players[i]?.destroy();}catch{}players[i]=null;ready[i]=false;hosts[i]?.replaceChildren();if(hosts[i])hosts[i].style.visibility='hidden';}
 async function spawn(i){
  destroy(i);const token=slots[i],current=programId(i),source=rearWorld(i);
  try{const YT=await youtubeAPI();if(token!==slots[i]||programKind(i)!=='youtube'||programId(i)!==current||rearWorld(i)!==source||!state.enabled(i))return;
   const div=document.createElement('div');hosts[i].append(div);
   players[i]=new YT.Player(div,{width:480,height:270,videoId:current,playerVars:{autoplay:1,playsinline:1,controls:i?0:1,rel:0,origin:location.origin},events:{onReady:e=>{if(token!==slots[i])return;ready[i]=true;const iframe=e.target.getIframe?.();if(iframe)iframe.style.cssText='display:block;width:100%;height:100%;border:0;margin:0;padding:0';if(i){e.target.mute();}else{e.target.playVideo();status('YouTube ready. Click Play or pause/resume if needed.');}},onError:()=>{if(token===slots[i])status('YouTube video unavailable or embedding blocked.');}}});
  }catch(e){status('YouTube player could not load.');}
 }
 function off(){kind='off';id='';activeWorld=null;video.pause();video.removeAttribute('src');video.load();urls.forEach(u=>URL.revokeObjectURL(u));urls=[];items=[];for(let i=0;i<3;i++)destroy(i);refresh();status('TV off');}
 function local(i){index=i;kind='local';video.src=urls[i];refresh();status('Playing '+items[i].name);video.play().catch(()=>status('Could not play this file. Try H.264 MP4 or WebM.'));}
 q('[data-pick]').onclick=()=>q('[data-files]').click();
 q('[data-files]').onchange=e=>{const files=Array.from(e.target.files||[]);e.target.value='';if(!files.length)return;off();items=files;urls=files.map(f=>URL.createObjectURL(f));local(0);};
 video.addEventListener('ended',()=>{if(kind==='local'&&index+1<items.length)local(index+1);});
 video.addEventListener('error',()=>{if(kind==='local')status('Unsupported or unreadable local video. Try MP4 or WebM.');});
 q('[data-play]').onclick=()=>{const next=youtubeId(q('[data-link]').value);if(!next){status('Enter a valid YouTube video link.');return;}off();kind='youtube';id=next;refresh();for(let i=0;i<3;i++)if(state.enabled(i))spawn(i);};
 q('[data-pause]').onclick=()=>{if(kind==='local'){if(video.paused)video.play().catch(()=>status('Playback blocked'));else video.pause();}else if(ready[0]){const p=players[0];if(p.getPlayerState()===1)p.pauseVideo();else p.playVideo();}};
 q('[data-off]').onclick=off;controls.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation();});
 const ray=new T.Raycaster(),ndc=new T.Vector2();
 function toggle(i){const on=state.toggle(i);refresh();if(programKind(i)==='youtube'&&on)spawn(i);else destroy(i);}
 function click(e,camera,open){if(!active||e.button!==0)return false;const r=renderer.domElement.getBoundingClientRect();ndc.set(document.pointerLockElement===renderer.domElement?0:2*(e.clientX-r.left)/r.width-1,document.pointerLockElement===renderer.domElement?0:1-2*(e.clientY-r.top)/r.height);camera.updateMatrixWorld();cabin.updateMatrixWorld(true);ray.far=Infinity;ray.setFromCamera(ndc,camera);const hit=ray.intersectObjects(cabin.children,true)[0]?.object;if(hit===screens[0]){open(controls);return true;}const j=buttons.indexOf(hit);if(j>=0){toggle(j+1);return true;}return false;}
 function update(camera,enabled){
  if(!enabled&&active){off();state.reset();refresh();}active=enabled;
  if(!enabled){hosts.forEach(h=>h.style.visibility='hidden');return;}
  const nextWorld=q('[data-source]').value==='world'?worldMedia.current:null;
  if(nextWorld!==activeWorld){activeWorld=nextWorld;for(let i=1;i<3;i++){destroy(i);if(state.enabled(i)&&programKind(i)==='youtube')spawn(i);}refresh();lastSync=0;}
  q('[data-world]').textContent=activeWorld?'Rear Mirror: '+activeWorld.name:'Rear Mirror: dashboard TV';
  if(![0,1,2].some(i=>state.enabled(i)&&programKind(i)==='youtube')){hosts.forEach(h=>h.style.visibility='hidden');return;}
  if(performance.now()-lastSync>650){lastSync=performance.now();for(let i=1;i<3;i++)if(ready[i]&&state.enabled(i)&&programKind(i)==='youtube'){try{const source=rearWorld(i),m=players[0],master=source?source.snapshot?.():(ready[0]?{time:m.getCurrentTime(),state:m.getPlayerState()}:null);const p=players[i];p.mute();if(!master){p.pauseVideo();continue;}const cmd=syncCommand(master,{time:p.getCurrentTime(),state:p.getPlayerState()});if(cmd.seek!==null)p.seekTo(cmd.seek,true);if(cmd.play)p.playVideo();if(cmd.pause)p.pauseVideo();}catch{}}}
  camera.updateMatrixWorld();cabin.updateMatrixWorld(true);const eye=camera.getWorldPosition(new T.Vector3()),bounds=renderer.domElement.getBoundingClientRect();
  for(let i=0;i<3;i++){const h=hosts[i],s=screens[i];h.style.visibility='hidden';if(!state.enabled(i)||programKind(i)!=='youtube'||!ready[i])continue;
   const target=s.getWorldPosition(new T.Vector3()),localEye=s.worldToLocal(eye.clone());if(localEye.z<=0)continue;
   const delta=target.clone().sub(eye);ray.set(eye,delta.clone().normalize());ray.far=Math.max(0,delta.length()-.008);if(ray.intersectObjects(cabin.children,true).some(hit=>hit.object!==s))continue;ray.far=Infinity;
   const {width:w,height:hh}=s.geometry.parameters;
   const p=[[-w/2,hh/2],[w/2,hh/2],[w/2,-hh/2],[-w/2,-hh/2]].map(([x,y])=>s.localToWorld(new T.Vector3(x,y,0)).project(camera));
   if(p.some(v=>v.z< -1||v.z>1)||p.every(v=>v.x< -1)||p.every(v=>v.x>1)||p.every(v=>v.y< -1)||p.every(v=>v.y>1))continue;
   const matrix=screenTransform(p.map(v=>[(v.x+1)*bounds.width/2,(1-v.y)*bounds.height/2]));if(!matrix)continue;
   h.style.transform='matrix3d('+matrix.join(',')+')';h.style.visibility='visible';
  }
  ray.far=Infinity;
 }
 return {register,click,update};
}
