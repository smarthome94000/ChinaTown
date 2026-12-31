// Project 71: manual weather visuals, independent of clock and future API.
export const WEATHER_PRESETS=Object.freeze({
 clear:Object.freeze({label:'Clear',cloud:0,rain:0,wind:2}),
 cloudy:Object.freeze({label:'Cloudy',cloud:.62,rain:0,wind:4}),
 rain:Object.freeze({label:'Rain',cloud:.94,rain:.82,wind:5})
});
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
export const RAIN_MAX=1100,RAIN_RADIUS=19,RAIN_HEIGHT=16;
export function transitionWeather(current,target,dt){
 const blend=1-Math.exp(-Math.max(0,Math.min(.1,dt))/.7);
 return {cloud:current.cloud+(target.cloud-current.cloud)*blend,rain:current.rain+(target.rain-current.rain)*blend,wind:current.wind+(target.wind-current.wind)*blend};
}
const cloudVertex=`
 varying vec3 vDirection;
 void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
`;
const cloudFragment=`
 varying vec3 vDirection;
 uniform float coverage;uniform float drift;uniform float nightMix;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453123);}
 float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
 float fbm(vec2 p){float total=0.0,amp=.52;mat2 rot=mat2(.8,-.6,.6,.8);for(int i=0;i<5;i++){total+=amp*noise(p);p=rot*p*2.02+vec2(11.5,7.3);amp*=.5;}return total;}
 void main(){
  vec3 d=normalize(vDirection);
  float horizon=smoothstep(-.045,.15,d.y);
  if(horizon<.001||coverage<.002)discard;
  vec2 p=d.xz/max(.14,d.y+.17)*2.1+vec2(drift*.024,drift*.008);
  float broad=fbm(p);float detail=fbm(p*2.5+vec2(5.0,13.0));
  float cloudField=.78*broad+.22*detail;
  float edge=mix(.82,.15,coverage);
  float density=smoothstep(edge,edge+.17,cloudField);
  float core=smoothstep(edge+.08,edge+.33,cloudField);
  float shade=clamp(.38+core*.50+detail*.16,0.,1.);
  vec3 day=mix(vec3(.50,.56,.62),vec3(.94,.96,.98),shade);
  day=mix(day,vec3(.45,.49,.55),smoothstep(.70,1.,coverage)*.72);
  vec3 night=mix(vec3(.035,.048,.073),vec3(.15,.18,.22),shade);
  float alpha=horizon*density*min(1.,coverage*1.45);
  gl_FragColor=vec4(mix(day,night,nightMix),alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`;
export function createWeatherEffects(T,scene,{random=Math.random}={}){
 let mode='clear',target=WEATHER_PRESETS.clear,state={...target},drift=0,nightMix=0,previous=null;
 const eye=new T.Vector3(),lastEye=new T.Vector3();
 const clouds=new T.Mesh(new T.SphereGeometry(1450,48,24),new T.ShaderMaterial({
  uniforms:{coverage:{value:0},drift:{value:0},nightMix:{value:0}},
  vertexShader:cloudVertex,fragmentShader:cloudFragment,side:T.BackSide,transparent:true,depthWrite:false,fog:false
 }));
 clouds.name='Project 71 drifting cloud sky';clouds.renderOrder=5;clouds.visible=false;clouds.frustumCulled=false;scene.add(clouds);
 const rainGeo=new T.BufferGeometry(),positions=new Float32Array(RAIN_MAX*6),drops=new Float32Array(RAIN_MAX*4);
 rainGeo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));rainGeo.setDrawRange(0,0);
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xaac5dc,transparent:true,opacity:0,depthWrite:false,fog:true}));
 rain.name='Project 71 local rain streaks';rain.visible=false;rain.frustumCulled=false;rain.renderOrder=10;scene.add(rain);
 const dayOvercast=new T.Color(0x939fa9),nightOvercast=new T.Color(0x202d3d),overcast=new T.Color();
 function spawn(i,top=false){
  const p=i*4;drops[p]=eye.x+(random()*2-1)*RAIN_RADIUS;drops[p+1]=top?eye.y+RAIN_HEIGHT:eye.y-2+random()*(RAIN_HEIGHT+2);drops[p+2]=eye.z+(random()*2-1)*RAIN_RADIUS;drops[p+3]=7+random()*5;
 }
 function setMode(id){if(!WEATHER_PRESETS[id])return false;mode=id;target=WEATHER_PRESETS[id];return true;}
 function update(dt,camera,{night=false,hemi,sun,showRain=true}={}){
  dt=clamp(dt,0,.1);state=transitionWeather(state,target,dt);
  if(Math.abs(state.cloud-target.cloud)<.001)state.cloud=target.cloud;
  if(Math.abs(state.rain-target.rain)<.001)state.rain=target.rain;
  camera.getWorldPosition(eye);clouds.position.copy(eye);
  nightMix+=(Number(night)-nightMix)*Math.min(1,dt*3);
  drift=(drift+state.wind*dt*.4)%10000;
  clouds.material.uniforms.coverage.value=state.cloud;clouds.material.uniforms.drift.value=drift;clouds.material.uniforms.nightMix.value=nightMix;
  clouds.visible=state.cloud>.002;
  // Day/night owns the baseline illumination; this is a bounded post-cycle multiplier.
  if(state.cloud>.002){
   overcast.copy(dayOvercast).lerp(nightOvercast,nightMix);
   scene.background?.lerp?.(overcast,state.cloud*.42);
   scene.fog?.color?.lerp?.(overcast,state.cloud*.42);
   if(sun)sun.intensity*=1-state.cloud*.55;
   if(hemi)hemi.intensity*=1-state.cloud*.14;
  }
  const count=showRain?Math.round(RAIN_MAX*state.rain):0;
  rain.visible=count>0;rainGeo.setDrawRange(0,count*2);
  if(!count){previous=null;return;}
  if(previous===null||lastEye.distanceToSquared(eye)>RAIN_RADIUS*RAIN_RADIUS){for(let i=0;i<RAIN_MAX;i++)spawn(i);previous=true;}
  lastEye.copy(eye);
  const wind=state.wind*.30;
  for(let i=0;i<count;i++){
   const p=i*4,j=i*6,speed=drops[p+3];
   drops[p]+=wind*dt;drops[p+1]-=speed*dt;drops[p+2]+=wind*.45*dt;
   if(drops[p+1]<eye.y-2||Math.abs(drops[p]-eye.x)>RAIN_RADIUS||Math.abs(drops[p+2]-eye.z)>RAIN_RADIUS)spawn(i,true);
   const x=drops[p],y=drops[p+1],z=drops[p+2],length=.18+speed*.022;
   positions[j]=x;positions[j+1]=y;positions[j+2]=z;
   positions[j+3]=x-wind*.028;positions[j+4]=y+length;positions[j+5]=z-wind*.013;
  }
  rainGeo.attributes.position.needsUpdate=true;
  rain.material.opacity=state.rain*(night?.58:.37);
 }
 return {setMode,update,clouds,rain,get mode(){return mode;},get state(){return {...state};}};
}
