// Task 41: upper-hemisphere inspection camera, measured in world metres.
export const DOME_MIN=.0254,DOME_MAX=45,DOME_LOW=.045,DOME_HIGH=Math.PI/2-.001;
const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
export function domeFromOffset(x,y,z){
 const radius=clamp(Math.hypot(x,y,z)||1,DOME_MIN,DOME_MAX);
 return {radius,azimuth:Math.atan2(x,z),elevation:clamp(Math.atan2(y,Math.hypot(x,z)),DOME_LOW,DOME_HIGH)};
}
export function domeZoom(dome,factor){return {...dome,radius:clamp(dome.radius*factor,DOME_MIN,DOME_MAX)}}
export function domeTurn(dome,dx,dy){return {...dome,azimuth:dome.azimuth-dx*.006,elevation:clamp(dome.elevation+dy*.006,DOME_LOW,DOME_HIGH)}}
export function domeOffset({radius,elevation,azimuth}){
 const h=radius*Math.cos(elevation);
 return [h*Math.sin(azimuth),radius*Math.sin(elevation),h*Math.cos(azimuth)];
}
