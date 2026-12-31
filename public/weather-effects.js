// Project 71: manual weather visuals, independent of clock and future API.
export const WEATHER_PRESETS=Object.freeze({
 clear:Object.freeze({label:'Clear',cloud:0,rain:0,snow:0,wind:2}),
 cloudy:Object.freeze({label:'Cloudy',cloud:.62,rain:0,snow:0,wind:4}),
 rain:Object.freeze({label:'Rain',cloud:.94,rain:.82,snow:0,wind:5}),
 snow:Object.freeze({label:'Snow',cloud:.83,rain:0,snow:.80,wind:3})
});
export const weatherConditionWord=mode=>({clear:'Clear',cloudy:'Cloudy',rain:'Rainy',snow:'Snowy'})[mode];
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
// Weather keeps the solar face behind cloud geometry, but removes its bright rays.
const residualWeather=state=>Math.max(state?.cloud??0,state?.rain??0,state?.snow??0);
export function sunRaysVisible(mode,state){return mode==='clear'&&residualWeather(state)<=.02;}
export function sunArtworkOpacity(mode,state){const residual=residualWeather(state);return 1-.55*clamp(mode==='clear'?residual:Math.max(.55,residual));}
export const RAIN_MAX=1100,RAIN_RADIUS=19,RAIN_HEIGHT=16,SNOW_MAX=800;
export function transitionWeather(current,target,dt){
 const blend=1-Math.exp(-Math.max(0,Math.min(.1,dt))/.7);
 return {cloud:current.cloud+(target.cloud-current.cloud)*blend,rain:current.rain+(target.rain-current.rain)*blend,snow:(current.snow??0)+((target.snow??0)-(current.snow??0))*blend,wind:current.wind+(target.wind-current.wind)*blend};
}
// Seamless fractal noise is generated once on the CPU, not 10 noise octaves per screen pixel.
export function makeCloudNoise(size=128){
 const data=new Uint8Array(size*size),smooth=t=>t*t*(3-2*t);
 const hash=(x,y)=>{let n=Math.imul(x,374761393)^Math.imul(y,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967295;};
 const noise=(x,y,period)=>{const i=Math.floor(x),j=Math.floor(y),u=smooth(x-i),v=smooth(y-j);const h=(a,b)=>hash((a%period+period)%period,(b%period+period)%period);return (h(i,j)*(1-u)+h(i+1,j)*u)*(1-v)+(h(i,j+1)*(1-u)+h(i+1,j+1)*u)*v;};
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){let sum=0,weight=0,amp=.52;for(const period of [4,8,16,32,64]){sum+=amp*noise(x/size*period,y/size*period,period);weight+=amp;amp*=.5;}data[y*size+x]=Math.round(sum/weight*255);}
 return data;
}
const cloudVertex=`
 varying vec3 vDirection;
 void main(){vDirection=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
`;
const cloudFragment=`
 varying vec3 vDirection;
 uniform float coverage;uniform float drift;uniform float nightMix;uniform sampler2D noiseMap;
 void main(){
  vec3 d=normalize(vDirection);
  float horizon=smoothstep(-.045,.15,d.y);
  if(horizon<.001||coverage<.002)discard;
  vec2 p=d.xz/max(.14,d.y+.17)*2.1+vec2(drift*.024,drift*.008);
  float broad=texture2D(noiseMap,p*.25).r;float detail=texture2D(noiseMap,p*.625+vec2(.31,.73)).r;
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
export function createWeatherEffects(T,scene,{random=Math.random,roadMaterial=null,onConditionChange=()=>{}}={}){
 let mode='clear',conditionLabel='Clear',target=WEATHER_PRESETS.clear,state={...target},drift=0,nightMix=0,previous=null;
 const eye=new T.Vector3(),lastEye=new T.Vector3();
 const cloudNoise=new T.DataTexture(makeCloudNoise(),128,128,T.RedFormat,T.UnsignedByteType);cloudNoise.wrapS=cloudNoise.wrapT=T.RepeatWrapping;cloudNoise.minFilter=T.LinearMipmapLinearFilter;cloudNoise.magFilter=T.LinearFilter;cloudNoise.generateMipmaps=true;cloudNoise.needsUpdate=true;
 const clouds=new T.Mesh(new T.SphereGeometry(1450,40,20),new T.ShaderMaterial({
  uniforms:{coverage:{value:0},drift:{value:0},nightMix:{value:0},noiseMap:{value:cloudNoise}},
  vertexShader:cloudVertex,fragmentShader:cloudFragment,side:T.BackSide,transparent:true,depthWrite:false,fog:false
 }));
 clouds.name='Project 71 drifting cloud sky';clouds.renderOrder=5;clouds.visible=false;clouds.frustumCulled=false;scene.add(clouds);
 const rainGeo=new T.BufferGeometry(),positions=new Float32Array(RAIN_MAX*6),colors=new Float32Array(RAIN_MAX*6),drops=new Float32Array(RAIN_MAX*5);
 rainGeo.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));rainGeo.setAttribute('color',new T.BufferAttribute(colors,3).setUsage(T.DynamicDrawUsage));rainGeo.setDrawRange(0,0);
 const rain=new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xffffff,vertexColors:true,transparent:true,opacity:0,depthWrite:false,fog:true}));
 rain.name='Project 71 local rain streaks';rain.visible=false;rain.frustumCulled=false;rain.renderOrder=10;scene.add(rain);
 // Lightweight, camera-local drifting flakes; no textures fetched or accumulation.
 const snowGeo=new T.BufferGeometry(),flakes=new Float32Array(SNOW_MAX*3),fallSpeeds=new Float32Array(SNOW_MAX),snowEye=new T.Vector3();
 snowGeo.setAttribute('position',new T.BufferAttribute(flakes,3).setUsage(T.DynamicDrawUsage));snowGeo.setDrawRange(0,0);
 const flakeMask=new Uint8Array(16*16*4);
 for(let y=0;y<16;y++)for(let x=0;x<16;x++){const i=(y*16+x)*4;flakeMask[i]=flakeMask[i+1]=flakeMask[i+2]=255;flakeMask[i+3]=Math.round(255*clamp((7.6-Math.hypot(x-7.5,y-7.5))/2));}
 const flakeMap=new T.DataTexture(flakeMask,16,16);flakeMap.needsUpdate=true;
 const snow=new T.Points(snowGeo,new T.PointsMaterial({color:0xeef5ff,map:flakeMap,size:.075,transparent:true,opacity:0,depthWrite:false,fog:true}));
 snow.name='Project 71 local snowflakes';snow.visible=false;snow.frustumCulled=false;snow.renderOrder=10;scene.add(snow);
 let snowReady=false;
 function spawnFlake(i,top=false){const j=i*3;flakes[j]=eye.x+(random()*2-1)*RAIN_RADIUS;flakes[j+1]=top?eye.y+RAIN_HEIGHT:eye.y-2+random()*(RAIN_HEIGHT+2);flakes[j+2]=eye.z+(random()*2-1)*RAIN_RADIUS;fallSpeeds[i]=.55+random()*1.1;}
 function updateSnow(dt,show){
  const count=show?Math.round(SNOW_MAX*state.snow):0;
  snow.visible=count>0;snowGeo.setDrawRange(0,count);
  if(!count){snowReady=false;return;}
  if(!snowReady||snowEye.distanceToSquared(eye)>RAIN_RADIUS*RAIN_RADIUS){for(let i=0;i<SNOW_MAX;i++)spawnFlake(i);snowReady=true;}
  snowEye.copy(eye);
  for(let i=0;i<count;i++){const j=i*3;flakes[j]+=dt*(state.wind*.12+Math.sin(drift+i)*.35);flakes[j+1]-=dt*fallSpeeds[i];flakes[j+2]+=dt*Math.cos(drift+i)*.25;if(flakes[j+1]<eye.y-2||Math.abs(flakes[j]-eye.x)>RAIN_RADIUS||Math.abs(flakes[j+2]-eye.z)>RAIN_RADIUS)spawnFlake(i,true);}
  snowGeo.attributes.position.needsUpdate=true;snow.material.opacity=state.snow;
 }
 const dryRoad=roadMaterial?.color?.clone(),wetRoad=dryRoad?.clone().multiplyScalar(.63),dryRoughness=roadMaterial?.roughness;
 const dayOvercast=new T.Color(0x939fa9),nightOvercast=new T.Color(0x202d3d),overcast=new T.Color();
 function spawn(i,top=false){
  const p=i*5;drops[p]=eye.x+(random()*2-1)*RAIN_RADIUS;drops[p+1]=top?eye.y+RAIN_HEIGHT:eye.y-2+random()*(RAIN_HEIGHT+2);drops[p+2]=eye.z+(random()*2-1)*RAIN_RADIUS;drops[p+3]=6+random()*7;drops[p+4]=.3+random()*.7;
 }
 function setMode(id,custom=null,label=null){if(!Object.hasOwn(WEATHER_PRESETS,id))return false;mode=id;target=custom?{...WEATHER_PRESETS[id],cloud:clamp(custom.cloud),rain:clamp(custom.rain),snow:clamp(custom.snow),wind:clamp(custom.wind,0,15)}:WEATHER_PRESETS[id];const nextLabel=label??weatherConditionWord(mode);if(conditionLabel!==nextLabel){conditionLabel=nextLabel;onConditionChange(nextLabel);}return true;}
 function update(dt,camera,{night=false,hemi,sun,showRain=true}={}){
  dt=clamp(dt,0,.1);state=transitionWeather(state,target,dt);
  if(Math.abs(state.cloud-target.cloud)<.001)state.cloud=target.cloud;
  if(Math.abs(state.rain-target.rain)<.001)state.rain=target.rain;
  if(Math.abs(state.snow-target.snow)<.001)state.snow=target.snow;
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
  if(dryRoad){const wet=clamp(state.rain/.82);roadMaterial.color.copy(dryRoad).lerp(wetRoad,wet);roadMaterial.roughness=dryRoughness+( .32-dryRoughness)*wet;}
  updateSnow(dt,showRain);
  const count=showRain?Math.round(RAIN_MAX*state.rain):0;
  rain.visible=count>0;rainGeo.setDrawRange(0,count*2);
  if(!count){previous=null;return;}
  if(previous===null||lastEye.distanceToSquared(eye)>RAIN_RADIUS*RAIN_RADIUS){for(let i=0;i<RAIN_MAX;i++)spawn(i);previous=true;}
  lastEye.copy(eye);
  const wind=state.wind*.30;
  for(let i=0;i<count;i++){
   const p=i*5,j=i*6,speed=drops[p+3];
   drops[p]+=wind*dt;drops[p+1]-=speed*dt;drops[p+2]+=wind*.45*dt;
   if(drops[p+1]<eye.y-2||Math.abs(drops[p]-eye.x)>RAIN_RADIUS||Math.abs(drops[p+2]-eye.z)>RAIN_RADIUS)spawn(i,true);
   const x=drops[p],y=drops[p+1],z=drops[p+2],length=.12+speed*.025+drops[p+4]*.13;
   positions[j]=x;positions[j+1]=y;positions[j+2]=z;
   positions[j+3]=x-wind*length/speed;positions[j+4]=y+length;positions[j+5]=z-wind*.45*length/speed;
   const distance=Math.hypot(x-eye.x,z-eye.z),strength=drops[p+4]*clamp((distance-.30)/1.5)*clamp((RAIN_RADIUS-distance)/4,.2,1);
   colors[j]=.52*strength;colors[j+1]=.68*strength;colors[j+2]=.82*strength;
   colors[j+3]=.15*strength;colors[j+4]=.22*strength;colors[j+5]=.30*strength;
  }
  rainGeo.attributes.position.needsUpdate=true;rainGeo.attributes.color.needsUpdate=true;
  rain.material.opacity=state.rain*(night?.75:.52);
 }
 onConditionChange(weatherConditionWord(mode));
 return {setMode,update,clouds,rain,snow,get mode(){return mode;},get sunArtworkOpacity(){return sunArtworkOpacity(mode,state);},get sunRaysVisible(){return sunRaysVisible(mode,state);},get state(){return {...state};}};
}
