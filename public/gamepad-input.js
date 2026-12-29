// Desktop gamepad motion is separate from the immersive WebXR controller path.
export function analogStick(x=0,y=0,deadzone=.16){
 x=Number.isFinite(x)?x:0;y=Number.isFinite(y)?y:0;
 const n=Math.hypot(x,y);if(n<=deadzone)return [0,0];
 const magnitude=Math.min(1,(n-deadzone)/(1-deadzone));return [x/n*magnitude,y/n*magnitude];
}
export function readDesktopPad(pads){
 const pad=Array.from(pads||[]).find(p=>p?.connected!==false&&p?.axes?.length>=4);
 if(!pad)return {moveX:0,moveY:0,lookX:0,lookY:0,run:false,interact:false};
 const [moveX,moveY]=analogStick(pad.axes[0],pad.axes[1]),[lookX,lookY]=analogStick(pad.axes[2],pad.axes[3]);
 const pressed=i=>Boolean(pad.buttons?.[i]?.pressed||pad.buttons?.[i]?.value>.5);
 return {moveX,moveY,lookX,lookY,run:pressed(10),interact:pressed(0)};
}
