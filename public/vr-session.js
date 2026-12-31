// Keep a genuine immersive session request in the click event; never fake headset support.
export function xrEnvironment({xr,secure=true,allowed=true}={}) {
 if(!secure)return 'insecure';
 if(!allowed)return 'blocked';
 if(!xr||typeof xr.requestSession!=='function')return 'no-api';
 return 'available';
}
export async function probeVR(env) {
 const state=xrEnvironment(env);
 if(state!=='available')return state;
 try {return await env.xr.isSessionSupported('immersive-vr')?'ready':'no-headset';}
 catch {return 'check-failed';}
}
// Windows PC headsets can be sensitive to feature negotiation. Keep the
// existing floor-tracking request on other devices (including phone VR).
export function preferredVRProfile(userAgent=''){
 return /Windows NT/i.test(userAgent)&&!/Windows Phone/i.test(userAgent)?'basic':'floor';
}
export function alternateVRProfile(profile){return profile==='basic'?'floor':'basic';}
export function requestVR(xr,profile='floor'){
 if(profile==='basic')return xr.requestSession('immersive-vr');
 return xr.requestSession('immersive-vr',{optionalFeatures:['local-floor']});
}
export function profileLabel(profile){return profile==='basic'?'basic immersive session':'immersive session with optional floor tracking';}
export async function chooseReferenceSpace(session){
 try {await session.requestReferenceSpace('local-floor');return {type:'local-floor',height:0};}
 catch {await session.requestReferenceSpace('local');return {type:'local',height:1.67};}
}
export function vrMessage(state){
 switch(state){
 case 'insecure':return 'Use the HTTPS version of Chinatown.';
 case 'blocked':return 'Open Chinatown directly in a new browser tab instead of an embedded preview.';
 case 'no-api':return 'This browser has no WebXR API. On PC, open the direct HTTPS link in a current WebXR-capable browser with SteamVR running.';
 case 'no-headset':return 'No immersive headset detected yet. Start SteamVR, confirm the headset is ready, then retry.';
 case 'check-failed':return 'Headset detection failed. You can still retry Enter VR.';
 default:return 'Headset detected. Select Enter VR.';
 }
}
export function vrError(error,stage='session request'){
 if(stage!=='session request')return 'VR headset connected, but Chinatown could not initialize its '+stage+' ('+(error?.name||'Error')+'). '+(error?.message||'')+' Retry Enter VR.';
 switch(error?.name){
 case 'NotSupportedError':return 'No compatible immersive session. Check that SteamVR is running and is the active OpenXR runtime.';
 case 'SecurityError':case 'NotAllowedError':return 'VR access was denied. Open the direct HTTPS page, allow the browser prompt and click Enter VR again.';
 case 'InvalidStateError':return 'Another VR session may be active or the page is not focused. Close the other VR experience and retry.';
 case 'AbortError':return 'The headset connection was interrupted. Check SteamVR and retry.';
 default:return 'Could not start immersive VR. Check SteamVR and retry.'+(error?.name?' ('+error.name+')':'');
 }
}

 // Match the working Cyber Chess graphics setup while retaining Three.js's WebGL2 city renderer.
export function createXRContext(canvas){
 const options={alpha:true,antialias:true,depth:true,stencil:false,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'default'};
 try{const gl=canvas.getContext('webgl2',{...options,xrCompatible:true});if(gl)return gl;}catch{}
 return canvas.getContext('webgl2',options);
}
export async function prepareXRGraphics(gl){
 if(typeof gl.makeXRCompatible!=='function')throw new Error('Browser lacks makeXRCompatible');
 await gl.makeXRCompatible();
}
