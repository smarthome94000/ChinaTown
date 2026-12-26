// WebXR standard-mapped thumbstick axes; fall back to two-axis controllers.
export function stickAxes(axes){const i=axes.length>=4?2:0;const x=Number(axes[i])||0,y=Number(axes[i+1])||0;const magnitude=Math.hypot(x,y);if(magnitude<.18)return{x:0,y:0};const scale=Math.min(1,(magnitude-.18)/.82)/magnitude;return{x:x*scale,y:y*scale};}
export function moveDelta(x,y,heading,dt){const speed=2.3*Math.min(.05,Math.max(0,dt));return{x:(Math.cos(heading)*x+Math.sin(heading)*y)*speed,z:(-Math.sin(heading)*x+Math.cos(heading)*y)*speed};}
export function snapDirection(x,latched){return !latched&&Math.abs(x)>.62?Math.sign(x):0;}
