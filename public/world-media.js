// Task 13: one selected world program per browser session. No files or streams are copied.
export function createWorldMedia(){
 let current=null;
 return {select(source){current=source;},clear(source){if(current===source)current=null;},get current(){return current;}};
}
export const worldMedia=createWorldMedia();
let apiPromise;
export function youtubeAPI(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 if(!apiPromise)apiPromise=new Promise((resolve,reject)=>{
  const prior=window.onYouTubeIframeAPIReady;
  window.onYouTubeIframeAPIReady=()=>{prior?.();resolve(window.YT);};
  const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=()=>{apiPromise=null;reject(Error('YouTube unavailable'));};document.head.append(script);
 });
 return apiPromise;
}
export function worldYoutubeURL(raw,origin){
 const u=new URL(raw);u.searchParams.set('enablejsapi','1');u.searchParams.set('origin',origin);return u.href;
}
export function createWorldTVPublisher(name,bus=worldMedia){
 let source=null,player=null,ready=false,generation=0;
 function clear(){generation++;ready=false;if(source)bus.clear(source);source=null;const old=player;player=null;return old;}
 function local(texture,video){clear();source={name,kind:'local',texture,video};bus.select(source);}
 // The caller owns and replaces the iframe when switching to a new program.
 function youtube(iframe,id){
  clear();const token=generation;
  source={name,kind:'youtube',id,snapshot(){if(!ready||!player)return null;try{return {time:player.getCurrentTime(),state:player.getPlayerState()};}catch{return null;}}};bus.select(source);
  youtubeAPI().then(YT=>{if(token!==generation)return;player=new YT.Player(iframe,{events:{onReady:()=>{if(token===generation)ready=true;},onError:()=>{if(token===generation)ready=false;}}});}).catch(()=>{});
 }
 function detach(iframe){const old=clear();if(!old)return iframe;const next=iframe.cloneNode(false);next.removeAttribute('src');iframe.replaceWith(next);try{old.destroy();}catch{}return next;}
 return {local,youtube,clear,detach};
}
