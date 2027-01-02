import {loadFloorRobotRear,floorRobotBase,ROAD_SURFACE_Y} from './task21-floor-robot.js';
import {createGuestOnline} from './guest-online.js';
import {PLAYER_AVATARS,DEFAULT_AVATAR_ID,validAvatar,createAvatarView} from './task21-player-avatars.js';
import {isWindowGlass,windowPool,windowLightSampler} from './district-window-lighting.js?v=2';
import {buildTransamericaPyramid,isPyramidLot} from './transamerica-pyramid.js?v=blue-green-1';
import {isMerchantBlock,buildMerchantBlock} from './merchant-block.js?v=6';
import {buildPyramidPark,pyramidPark,inPyramidPark} from './transamerica-park.js?v=3';
import {createDayNight,addBusCycleLights} from './day-night-cycle.js';
import {createFireworks,nightAllowsFireworks} from './task-2027-fireworks.js?v=7';
import {createWeatherEffects,WEATHER_PRESETS} from './weather-effects.js?v=sf3';
import {createSurfaceWeathering,GROUND_COLORS} from './task4-environmental-weathering.js?v=1';
import {createSunOcclusion} from './sun-occlusion.js?v=1';
import {installSFWeather} from './sf-weather.js?v=1';
import {createCitySound} from './city-sound.js?v=11';
import {readDesktopPad} from './gamepad-input.js';
import {STANCE_KEYS,RESERVED_PLAYER_KEYS,EYE_HEIGHT,JUMP_DURATION,jumpOffset,applyPlayerPose,floorForPlayer,floorRobotExitKey} from './player-stance.js';
import {CARPET_OFFSET,CARPET_SPAN} from './park-vr-chess-table.js';
import {isEmpressLot,modelEmpressOfChina} from './empress-of-china.js';
import {task39Plan,buildTask39} from './task39-site.js';
import {createParkPigeons} from './park-pigeons.js?v=3';
import {teaGarden,gardenLift,eave as pavilionEave} from './tea-garden.js';
import {park,parkLot,addPark} from './clay-park.js';
import {addMarketWallArt} from './market-wall-art.js';
import {createMarketTV} from './market-tv.js';
import {isClayTVLot,clayTVMount,hideClayTVWindow,intersectsClayTV,createClayTV} from './clay-tv.js';
import {createWaymoTV} from './waymo-tv.js?v=screen-housing-fit13e-world-mirror';
import {createMarketChess,marketChessPlacement} from './market-chess-table.js';
import {createNewCharacters} from './task21-new-characters.js';
import {createCyberTrio} from './task21-cyber-trio.js';
import {createFutureMen} from './task21-future-man.js';
import {createCornerCleaners,sutterCornerCap} from './grant-cleaners.js';
import {createLongWalkerAnimation} from './long-walker.js';
import {createStreetAnimation} from './street-animation.js';
import {cityRoster,advanceStreetWalkers} from './task21-pedestrian-roster.js';
import {createKings} from './king.js';
import * as T from './vendor/three.module.js';
import {stickAxes,moveDelta,snapDirection,movementFrame} from './vr-input.js?v=vr-speed2';
import {xrEnvironment,probeVR,requestVR,vrMessage,vrError,createXRContext,prepareXRGraphics,preferredVRProfile,alternateVRProfile,profileLabel} from './vr-session.js';
import {SIGN_PALETTES,businessFor,businessFaces,bladePlacement,fasciaPlacement,allowBusinessBalcony} from './business-signs.js';
import {loadSignFont} from './sign-font.js';
import {CANOPY_RED,CANOPY_WHITE,canopyParts,sideStorefront,streetSide} from './storefront.js';
import {createStorefrontPhotos,storefrontBays} from './storefront-photos.js?v=vr-sharp4';
import {makeAutonomousCar} from './autonomous-car.js?v=task13-cabin-fit';
import {createWaymoLights} from './waymo-lights.js?v=task-cleanup-1';
import {createRenderGovernor,vrRenderQuality,applyVRRenderQuality,createVRTextureClarity,createVRFrameGovernor,vrAdaptiveFoveation,createVRSharpMaps,streetLampCount,shouldRedrawMiniMap} from './render-performance.js?v=vr-clarity4';
import {createNpcCrowd} from './npc-crowd.js';
import {createBlockWalkers} from './block-walkers.js';
import {loadPhotoRiderViews,photoRiderFrame} from './rider-photos.js';
import {renderStreetSigns} from './street-signs.js';
import {renderKearnyClaySignals} from './task26-traffic-lights.js';
import {nsRules,ewRules,commercial,laneCenters,frontage,northSouthAlleys,alleyForBlock,alleyAtPosition,alleyLots,ALLEY_SIDEWALK_WIDTH,grantSidewalkSegments,facadeSetback,EW_SIDEWALK_WIDTH,COMMERCIAL_SIDEWALK_WIDTH,commercialGapFootprint} from './road-rules.js';
import {fleetPlan,cityBusFleetPlan,articulatedBusFleetPlan,trafficPose} from './traffic.js?v=passenger2';
import {loadCityBus,loadArticulatedBus,BUS_SEATS,ARTICULATED_BUS_SEATS,busCurbPoint,busBoardDistance,busAtTerminal,busInteriorPlan,busNearDoor,moveBusPassenger,busDoorCurbPoint} from './city-bus.js?v=passenger4';
import {createCrossingController,carHitsPerson,inRoad} from './task26-crossings.js?v=rain-suspend1';
import {loadImportedAssets,placeAsset} from './imported-assets.js';
import {STEP_X,STEP_Z,COLS,ROWS,CITY_WIDTH,CITY_DEPTH,GATE_X,GATE_Z,GATE_COL,GATE_ROW,GATE_POSTS,GATE_LIONS,GATE_LION_Z,GATE_LANTERNS,gateColliders,keepHydrant,SPAWN_X,SPAWN_Z,SHOP_COL,northSouth,eastWest,shops,identify,bounds,clamp,blocked} from './layout.js';
const $=id=>document.getElementById(id), scene=new T.Scene(), camera=new T.PerspectiveCamera(65,innerWidth/innerHeight,.1,6000);
let renderer;
try{const canvas=document.createElement('canvas');const context=createXRContext(canvas);if(!context)throw Error('WebGL2 unavailable');renderer=new T.WebGLRenderer({canvas,context,antialias:true});}catch(e){$('status').textContent='WebGL unavailable — enable hardware acceleration in your browser.';throw e}
const desktopFinePointer=matchMedia('(pointer:fine) and (hover:hover)');
// Render above native resolution on capable PC monitors; the existing governor
// still lowers pixel load when frame times remain high.
const renderGovernor=createRenderGovernor(desktopFinePointer.matches?Math.max(1.5,devicePixelRatio):devicePixelRatio);
renderer.xr.enabled=true;renderer.xr.setReferenceSpaceType('local-floor');renderer.setPixelRatio(renderGovernor.scale);renderer.setSize(innerWidth,innerHeight);renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;$('world').append(renderer.domElement);
scene.background=new T.Color('#a7c7db');scene.fog=new T.Fog('#a7c7db',180,950);
const hemi=new T.HemisphereLight('#dcefff','#75664e',2.2), sun=new T.DirectionalLight('#fff1d1',2.8);sun.position.set(-230,360,170);scene.add(hemi,sun);
const [imported]=await Promise.all([loadImportedAssets(),loadSignFont()]);
const clerks=[];
const desktopStreetLampPositions=[];
let clerkStyle=0;
const batches=new Map(), rects=[], signBatches=new Map(), rand=(()=>{let s=280;return ()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296})();
const palette=['#b99d85','#b77c65','#c6b9a2','#d2c4a3','#927c6e','#d0ae91','#aab4a2','#c2a584','#b5b4a4'];
const materials=new Map(), material=c=>{if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,roughness:.84}));return materials.get(c)};
// Task 14: building glass only. Keep the city's seeded layout RNG independent.
const windowGroups=[];
const storefrontPhotos=createStorefrontPhotos(T,scene);
const nightGlass=['#101c29','#ffc37c','#ffe1ab','#fff0d1','#f6b272'].map(color=>
 new T.MeshBasicMaterial({color,toneMapped:false}));
const nightBatch=new T.MeshBasicMaterial({toneMapped:false});
function registerWindows(m,color,items=null){
 if(!isWindowGlass(color))return;
 const pools=items?items.map(([x,,z])=>windowPool(x,z,color)):[windowPool(m.position.x,m.position.z,color)];
 windowGroups.push({m,day:m.material,count:m.isInstancedMesh?m.count:1,colors:null,pools});
}
function setWindowLights(on){
 storefrontPhotos.setNight(on);
 // Separate exact lighting quotas for each targeted block; preserve 75% elsewhere.
 const sample=on?windowLightSampler(windowGroups):null;
 for(const group of windowGroups){
  const {m,day,count}=group;
  if(!on){
   m.material=day;
   if(m.isInstancedMesh)m.instanceColor=null;
   continue;
  }
  if(m.isInstancedMesh){
   m.material=nightBatch;
   m.instanceColor=group.colors;
  }
  for(let i=0;i<count;i++){
   const active=sample(group.pools[i]);
   const shade=nightGlass[active?1+Math.floor(Math.random()*4):0];
   if(m.isInstancedMesh)m.setColorAt(i,shade.color);
   else m.material=shade;
  }
  if(m.isInstancedMesh){
   group.colors=m.instanceColor;
   group.colors.needsUpdate=true;
  }
 }
}
function box(x,y,z,w,h,d,c,ry=0){storefrontPhotos.capture(x,y,z,w,h,d,c,ry);if(!batches.has(c))batches.set(c,[]);batches.get(c).push([x,y,z,w,h,d,ry]);}
const rect=(x,z,w,d)=>rects.push({x,z,w,d});
function mesh(g,c,x,y,z,parent=scene){const m=new T.Mesh(g,material(c));m.position.set(x,y,z);if(g.isShapeGeometry||g.type==='ShapeGeometry')registerWindows(m,c);parent.add(m);return m}
function label(text,sub,x,y,z,w,h,rotation=0,bg='#253f37'){const key=JSON.stringify([text,sub,bg]);let b=signBatches.get(key);if(!b){const cv=document.createElement('canvas');cv.width=512;cv.height=128;const c=cv.getContext('2d');c.fillStyle=bg;c.fillRect(0,0,512,128);c.strokeStyle='#d0b36d';c.lineWidth=5;c.strokeRect(6,6,500,116);c.fillStyle='#fff2ce';c.textAlign='center';c.font='bold 39px ChinatownSigns, Georgia, sans-serif';c.fillText(text,256,53,484);c.font='27px ChinatownSigns, sans-serif';c.fillText(sub,256,99,484);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;b={material:new T.MeshBasicMaterial({map:t,side:T.DoubleSide}),placements:[]};signBatches.set(key,b);}b.placements.push([x,y,z,w,h,rotation]);}
box(CITY_WIDTH/2,ROAD_SURFACE_Y-.3,-CITY_DEPTH/2,CITY_WIDTH+50,.6,CITY_DEPTH+60,'#53595a');
const sidewalk='#a7a39b',white='#f5f2e5',yellow='#d8ba56';
function arrow(x,z,direction){const yaw={north:0,east:-Math.PI/2,south:Math.PI,west:Math.PI/2}[direction];const at=(u,v)=>[x+u*Math.cos(yaw)+v*Math.sin(yaw),z-u*Math.sin(yaw)+v*Math.cos(yaw)];const [sx,sz]=at(0,.35);box(sx,.045,sz,.22,.025,2.7,white,yaw);for(const s of [-1,1]){const [ax,az]=at(s*.45,-.9);box(ax,.046,az,.22,.025,1.25,white,yaw+s*.78);}}
function markRoad(rule,axis,center,start,end){const line=(v,o,len,paint)=>axis==='z'?box(center+o,.025,v,.12,.022,len,paint):box(v,.025,center+o,len,.022,.12,paint);const lanes=laneCenters(rule);for(let i=1;i<lanes.length;i++){const o=(lanes[i-1]+lanes[i])/2;if(rule.directions.length===2&&i===lanes.length/2){for(const d of [-.13,.13])line((start+end)/2,o+d,end-start,yellow);}else for(let v=start+3;v<end-2;v+=8)line(v,o,3.5,white);}if(rule.directions.length===1)for(const v of [start+(end-start)*.32,start+(end-start)*.68])for(const o of lanes)arrow(axis==='z'?center+o:v,axis==='z'?v:center+o,rule.directions[0]);}
// Task 40: directional sign panels temporarily removed; poles remain for street names.
function streetNamePole(x,z){box(x,1.5,z,.09,3,.09,'#58645b');}
// Concrete strips and subtle slab joints, with no paving in travel lanes or alley mouths.
function concreteJoints(axis,start,end,center,width){
 for(let p=start+2.5;p<end-.3;p+=2.5){
  if(axis==='z')box(center,.173,p,width-.10,.004,.035,'#929087');
  else box(p,.173,center,.035,.004,width-.10,'#929087');
 }
}
for(let c=0;c<=COLS;c++)for(let r=0;r<ROWS;r++){
 const rule=nsRules[c],x=c*STEP_X;
 markRoad(rule,'z',x,-(r+1)*STEP_Z+ewRules[r+1].half+4,-r*STEP_Z-ewRules[r].half-4);
 if(c===GATE_COL){for(const s of [-1,1])for(const [lo,hi] of grantSidewalkSegments(r,s)){
  box(x+s*6,.07,(lo+hi)/2,4,.20,hi-lo,sidewalk);
  concreteJoints('z',lo,hi,x+s*6,4);
 }}
}
for(let r=0;r<=ROWS;r++)for(let c=0;c<COLS;c++){
 const rule=ewRules[r],z=-r*STEP_Z,x=c*STEP_X+45;
 markRoad(rule,'x',z,c*STEP_X+nsRules[c].half+4,(c+1)*STEP_X-nsRules[c+1].half-4);
 if(rule.half===4)for(const s of [-1,1]){
  const a=alleyForBlock(c,s<0?r:r-1),lo=c*STEP_X+8,hi=(c+1)*STEP_X-8;
  const ranges=a?[[lo,a.x-a.half],[a.x+a.half,hi]]:[[lo,hi]];
  for(const [l,h] of ranges){
   box((l+h)/2,.07,z+s*6,h-l,.20,4,sidewalk);
   if(s<0?r<ROWS:r>0)concreteJoints('x',l,h,z+s*(rule.half+EW_SIDEWALK_WIDTH/2),EW_SIDEWALK_WIDTH);
  }
 }
}
const commercialZ=-commercial.row*STEP_Z;
for(const c of [commercial.westCol,commercial.eastCol]){const s=c===commercial.westCol?1:-1;for(let u=-3.15;u<4;u+=1.7)box(c*STEP_X+s*(nsRules[c].half+1.6),.03,commercialZ+u,3.2,.035,.85,'#e0ddd3');}
markRoad(commercial,'x',commercialZ,commercial.westCol*STEP_X+8,commercial.eastCol*STEP_X-12);
for(const s of [-1,1])concreteJoints('x',commercial.westCol*STEP_X+8,commercial.eastCol*STEP_X-8,commercialZ+s*(commercial.half+COMMERCIAL_SIDEWALK_WIDTH/2),COMMERCIAL_SIDEWALK_WIDTH);
streetNamePole(commercial.eastCol*STEP_X-12,commercialZ+6);label('Commercial St','',commercial.eastCol*STEP_X-12,3.45,commercialZ+6,2.4,.55,Math.PI/2);
for(let c=0;c<=COLS;c++)for(let r=0;r<=ROWS;r++){const x=c*STEP_X,z=-r*STEP_Z,n=nsRules[c].half,e=ewRules[r].half;for(let u=-n+.85;u<n;u+=1.7)for(const s of [-1,1])box(x+u,.03,z+s*(e+1.6),.85,.035,3.2,'#e0ddd3');for(let u=-e+.85;u<e;u+=1.7)for(const s of [-1,1])box(x+s*(n+1.6),.03,z+u,3.2,.035,.85,'#e0ddd3');}
// New southbound alley carriageways, crossings and independent signs.
for(const a of northSouthAlleys){
 for(let row=a.southRow;row<a.northRow;row++){
  const north=-(row+1)*STEP_Z+ewRules[row+1].half,south=-row*STEP_Z-ewRules[row].half;
  markRoad(a,'z',a.x,north+3,south-3);
   for(const s of [-1,1])concreteJoints('z',north,south,a.x+s*(a.half+ALLEY_SIDEWALK_WIDTH/2),ALLEY_SIDEWALK_WIDTH);
  for(const z of [north+1.65,south-1.65])for(let u=-a.half+.85;u<a.half;u+=1.7)box(a.x+u,.035,z,.85,.035,3.1,'#e0ddd3');
  const x=a.x-a.half-1.5,z=north+5.2;
  streetNamePole(x,z);label(a.name,'',x,3.65,z,3.8,.7,Math.PI);
  label(a.name,'',x,3.65,z-.10,3.8,.7,0);
 }
}
renderStreetSigns(T,scene);
renderKearnyClaySignals(T,scene);
function businessLabel(b,x,y,z,w,h,rotation,vertical=false){const style=SIGN_PALETTES[b.style],key=JSON.stringify(['business',b.han,b.en,b.style,vertical]);let batch=signBatches.get(key);if(!batch){const cv=document.createElement('canvas');cv.width=vertical?128:768;cv.height=vertical?384:128;const c=cv.getContext('2d'),W=cv.width,H=cv.height;c.fillStyle=style.bg;c.fillRect(0,0,W,H);c.strokeStyle=style.border;c.lineWidth=5;c.strokeRect(6,6,W-12,H-12);c.strokeStyle=style.fg;c.lineWidth=1;c.strokeRect(12,12,W-24,H-24);c.fillStyle=style.fg;c.textAlign='center';c.textBaseline='middle';if(vertical){const chars=[...b.han],size=Math.min(66,Math.floor(310/chars.length));c.font='bold '+size+'px ChinatownSigns, sans-serif';chars.forEach((ch,i)=>c.fillText(ch,W/2,25+(i+.5)*310/chars.length,W-25));c.font='bold 11px sans-serif';c.fillText(b.en,W/2,H-20,W-20);}else{c.font='bold 67px ChinatownSigns, sans-serif';c.fillText(b.han,W/2,49,W-40);c.font='bold 22px sans-serif';c.fillText(b.en,W/2,101,W-36);}const texture=new T.CanvasTexture(cv);texture.colorSpace=T.SRGBColorSpace;batch={material:new T.MeshBasicMaterial({map:texture,side:T.FrontSide}),placements:[]};signBatches.set(key,batch);}batch.placements.push([x,y,z,w,h,rotation]);}
function addBusinessSigns(b,x,z,w,d,front,side){for(const f of businessFaces(x,z,w,d,front,side)){const horizontal=fasciaPlacement(f);if(f.axis==='z'){horizontal[1]=4.25;horizontal[2]=f.face+f.side*.42;horizontal[4]=.72;}businessLabel(b,...horizontal);
 const p=bladePlacement(f);if(f.axis==='z'){const shift=f.side*1.35;p.body[2]+=shift;for(const plane of p.planes)plane.z+=shift;for(const bracket of p.brackets){bracket[2]+=shift/2;bracket[5]+=1.35;}}box(...p.body,'#252e33');for(const bracket of p.brackets)box(...bracket,'#43494a');for(const plane of p.planes)businessLabel(b,plane.x,plane.y,plane.z,p.w,p.h,plane.rotation,true);
}}
// Task 27: lightly gray-tinted, framed ground-floor glazing at Golden Harvest Market only.
const marketGlassMaterial=new T.MeshBasicMaterial({color:'#c6c6c6',transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide});
const empressGlassMaterial=new T.MeshBasicMaterial({color:'#394b5e',transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide});
function marketGlass(x,y,z,w,h,d,options={}){
 const acrossX=w>d,span=acrossX?w:d,geometry=new T.PlaneGeometry(span,h);
 const pane=new T.Mesh(geometry,options.empress?empressGlassMaterial:marketGlassMaterial);
 pane.name=options.empress?'Empress medium-dark tinted storefront glass':'Golden Harvest clear street glass';
 pane.position.set(x,y,z);if(!acrossX)pane.rotation.y=Math.PI/2;
 scene.add(pane);
 // Slim neutral-gray perimeter rails and mullions, all within the original pane.
 const frame=options.frame||'#5b6060',rail=.10,depth=.13;
 const bar=(u,v,a,b)=>acrossX?box(x+u,y+v,z,a,b,depth,frame):box(x,y+v,z+u,depth,b,a,frame);
 for(const v of [-h/2+rail/2,h/2-rail/2])bar(0,v,span,rail);
 if(Number.isFinite(options.crossbar))bar(0,options.crossbar,span,rail);
 const bays=options.bays||Math.max(1,Math.ceil(span/3.2));
 for(let i=0;i<=bays;i++){
  const u=(i/bays-.5)*(span-rail);
  bar(u,0,rail,h-2*rail);
 }
}
const marketFloorY=.176; // thin carpet over the .17 entrance
function marketRug(x,z,w,d){
 // Keep the raised lot outside the market carpet only.
 const key='#a49887';
 batches.set(key,(batches.get(key)||[]).flatMap(item=>{
  const [cx,y,cz,width,h,depth,ry]=item;
  const a=cx-width/2,b=cx+width/2,c=cz-depth/2,e=cz+depth/2;
  const l=Math.max(a,x-w/2),r=Math.min(b,x+w/2),n=Math.max(c,z-d/2),s=Math.min(e,z+d/2);
  if(ry||l>=r||n>=s)return [item];
  return [[a,l,c,e],[r,b,c,e],[l,r,c,n],[l,r,s,e]]
   .filter(([i,j,k,m])=>j>i&&m>k)
   .map(([i,j,k,m])=>[(i+j)/2,y,(k+m)/2,j-i,h,m-k,0]);
 }));
 const canvas=document.createElement('canvas'),scale=1536/Math.max(w,d);
 const W=canvas.width=2*Math.round(w*scale/2),H=canvas.height=2*Math.round(d*scale/2);
 const ctx=canvas.getContext('2d'),cell=Math.round(((w+d)/2-2*3.048)*.90*scale/16);
 ctx.fillStyle='#b5ddf5';ctx.fillRect(0,0,W,H);
 const left=Math.round(W/2)-8*cell,top=Math.round(H/2)-8*cell;
 for(let r=0;r<16;r++)for(let c=0;c<16;c++){
   if((c<4||c>=12)&&(r<4||r>=12))continue;
   ctx.fillStyle=(r+c)%2?'#ffffff':'#56595e';
   ctx.fillRect(left+c*cell,top+r*cell,cell,cell);
 }
 ctx.strokeStyle='#56595e';ctx.lineWidth=2;ctx.beginPath();
 for(const [u,v] of [[4,0],[12,0],[12,4],[16,4],[16,12],[12,12],[12,16],[4,16],[4,12],[0,12],[0,4],[4,4]])ctx.lineTo(left+u*cell,top+v*cell);
 ctx.closePath();ctx.stroke();

 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
 const rug=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshStandardMaterial({map,roughness:1}));
 rug.name='Golden Harvest wall-to-wall chess carpet';
 // Close the edge where the slab ends and the lower shop floor continues.
 const baseY=.17,backY=marketFloorY-.0005;
 const backing=new T.Mesh(new T.BoxGeometry(w,backY-baseY,d),new T.MeshStandardMaterial({color:'#b5ddf5',roughness:1}));
 backing.position.set(x,(backY+baseY)/2,z);scene.add(backing);
 rug.material.polygonOffset=true; rug.material.polygonOffsetFactor=-1; rug.material.polygonOffsetUnits=-1;
 rug.rotation.x=-Math.PI/2;rug.position.set(x,marketFloorY,z);scene.add(rug);
 function recolor(dark,light){
  for(let r=0;r<16;r++)for(let c=0;c<16;c++){
   if((c<4||c>=12)&&(r<4||r>=12))continue;
   ctx.fillStyle=(r+c)%2?light:dark;
   ctx.fillRect(left+c*cell,top+r*cell,cell,cell);
  }
  ctx.strokeStyle=dark;ctx.stroke();map.needsUpdate=true;
 }
 return {x,z,w,d,recolor,stepX:cell*w/W,stepZ:cell*d/H};
}
let marketChess=null,chessEntered=false;
function inChessRoom(){
 const r=marketChess?.rug;
 return !!r&&Math.abs(pos.x-r.x)<=r.w/2&&Math.abs(pos.z-r.z)<=r.d/2;
}
function chessMenuAvailable(){
 return inChessRoom()&&(marketChess.playing||Math.hypot(pos.x-marketChess.x,pos.z-marketChess.z)<1.8);
}
function chessOpen(){return !$('panel').hidden&&marketChess?.panel.isConnected}

let clayMount=null;
function building(x,z,w,d,h,color,shop,front=1,side=0,legacyHeight=h,tv=null,appearance=null){
  // Use consistent rectangular procedural buildings; imported curved shells are excluded.
  const face=z+d/2*front, back=z-d/2*front, upper=h-3.8;
  const clearMarket=shop?.name==='Golden Harvest Market'&&shop.row===GATE_ROW&&front===1&&side===1;
  const clearCorner=Boolean(shop?.corner),clearStreet=clearMarket||clearCorner;
  box(x,3.8+upper/2,z,w,upper,d,color);box(x,h+.22,z,w+.6,.44,d+.6,'#5c5950');box(x,h+.65,z,w-.5,.45,d-.5,'#746d5e');box(x,3.85,face,w+.18,.30,.32,'#d5c4a1');
  if(shop){
    box(x,1.9,back,w,3.8,.45,color);for(const s of [-1,1]){if(clearStreet&&s===side)marketGlass(x+s*w/2,1.9,z,.45,3.8,d);else box(x+s*w/2,1.9,z,.45,3.8,d,color);}rect(x,back,w,.5);rect(x-w/2,z,.5,d);rect(x+w/2,z,.5,d);
    if(!clearMarket)box(x,.095,z,w-.5,.15,d-.5,'#bb9c6e');box(x,1.2,face,w-5,2.4,.25,'#49645d'); // split front into open doorway
    // door is at center; replace solid visual with separate display sections
    const arr=batches.get('#49645d');arr.pop();
    for(const px of [x-(w+3)/4,x+(w+3)/4]){
      if(clearMarket){
        // Reserve the original photo assignments without rendering the opaque pictures.
        storefrontPhotos.capture(px,1.45,face,(w-3)/2,2.9,.20,'#638b8e');
        marketGlass(px,1.9,face,(w-3)/2,3.8,.20);
      }else if(clearCorner)marketGlass(px,1.9,face,(w-3)/2,3.8,.20);else box(px,1.45,face,(w-3)/2,2.9,.20,'#638b8e');
    }
    rect(x-(w+3)/4,face,(w-3)/2,.3);rect(x+(w+3)/4,face,(w-3)/2,.3);
    if(!clearMarket){box(x,0.55,z-4*front,5,1.1,1.2,'#81583c');box(x,1.13,z-4*front,5.2,.15,1.35,'#d3ac76');rect(x,z-4*front,5.2,1.35);}
    const shelfX=clearMarket?x-w/2+1.1:clearCorner?x-side*(w/2-1.1):x-Math.min(7,w/2-1.1);
    for(let k=0;k<4;k++){box(shelfX,1.35+k*.65,z-4*front,1.2,.12,4,'#ae9169');for(let q=0;q<5;q++)box(shelfX,1.55+k*.65,z+(-5.6+q*.7)*front,.5,.32,.45,['#a75034','#c99e52','#71845a'][q%3]);}
    rect(shelfX,z-4*front,1.3,4);
    if(!clearMarket){box(x+(clearCorner?side:1)*Math.min(7,w/2-1.3),.65,z-4*front,2,1.3,3,'#9d563b');rect(x+(clearCorner?side:1)*Math.min(7,w/2-1.3),z-4*front,2,3);}
    if(clearMarket){addMarketWallArt(T,scene,x,z,w,d,marketFloorY);const rug=marketRug(x,z+.0625,w-.45,d-.325);const center=marketChessPlacement(x,z,w,d);marketChess=createMarketChess(scene,center.x,center.z,marketFloorY,rug);rect(center.x,center.z,.762,.762);}
    shop.entry={x,z:face+front*1.6};shop.counter={x,z:z-2.4*front};if(clearCorner){shop.x=x;shop.z=z;shop.front=front;}
    shop.hasClerk=!clearMarket;
    const styleIndex=clearCorner?8+['NE','SW','SE'].indexOf(shop.corner):clerkStyle++;
    if(shop.hasClerk)clerks.push({role:'clerk',styleIndex,x,y:.15,z:z-5.2*front,yaw:front===1?Math.PI:0});
  }else{box(x,1.9,z,w,3.8,d,'#77736a');rect(x,z,w,d);for(const bay of storefrontBays(appearance?.width??w,Math.round((appearance?.x??x)+z))){const scale=w/(appearance?.width??w),px=x+bay.center*scale;box(px,1.45,face,bay.width*scale,2.7,.17,'#47605d');box(px,1.45,face+front*.12,.13,2.7,.1,'#a6a59b');}
    if(front===1){rand();rand();} // preserve seeded building appearance
  }
  // New walk-in lots consume the exact pre-upgrade random draws of their old exterior.
  if(clearCorner&&front===1){rand();rand();}
  rand(); // preserve the seeded neighborhood layout
  // Only the eleven interactive merchant shops are awning-free; other storefronts keep their trim.
   if(!shop)for(const p of canopyParts(x,z,w,d,'z',front))box(...p);
  if(side){const sf=sideStorefront(x,z,w,d,side);for(const p of sf.parts){if(shop&&(p[6]===CANOPY_RED||p[6]===CANOPY_WHITE))continue;if(clearStreet&&p[1]+p[4]/2<3){if(clearMarket)storefrontPhotos.capture(...p);continue;}box(...p);}}
  addBusinessSigns(businessFor(appearance?.x??x,z,shop),x,z,w,d,front,clearCorner?0:side);
   const floorRolls=Array.from({length:Math.floor((legacyHeight-4)/3)},()=>rand());
  for(let floor=0;floor<Math.floor((h-4)/3);floor++){const y=5.35+floor*3;for(let k=-1;k<=1;k++){let px=x+k*w/3.5;if(hideClayTVWindow(tv,floor)||intersectsClayTV(tv,px,y,2.7,2.2))continue;box(px,y,face+front*.08,2.5,2,.2,'#e0d2b6');box(px,y,face+front*.20,2.15,1.67,.12,'#4a6268');box(px,y,face+front*.29,.10,1.67,.1,'#c3c4af');box(px,y-.97,face+front*.2,2.7,.14,.40,'#d0c0a2');}for(let k=-1;k<=1;k++){box(x+w/2+.08,y,z+k*d/4,.2,1.7,2.25,'#4a6268');box(x-w/2-.08,y,z+k*d/4,.2,1.7,2.25,'#4a6268');}
    if(!hideClayTVWindow(tv,floor)&&!intersectsClayTV(tv,x,y-.45,w*.68,1.2)&&!clearCorner&&floorRolls[floor]>.55&&allowBusinessBalcony(appearance?.x??x,z,floor)){box(x,y-.9,face+front*.58,w*.68,.17,1.2,'#65594b');box(x,y-.42,face+front*1.11,w*.68,.12,.12,'#39403b');for(let k=-3;k<=3;k++)box(x+k*w/10,y-.65,face+front*1.11,.08,.7,.08,'#39403b');}
  }
  for(let k=0;k<Math.floor(w/4);k++)box(x-w/2+2+k*4,h-.23,face+(clearCorner?front*.09:.09),2.8,.22,.23,'#d5c4a0');
  box(x+Math.min(5,w/2-1.8),h+1.05,z-3,3.2,1.2,3,'#6a6c66');
}

 // Real-world directory: each confirmed address is an independent, editable record.
 const realLocations=[{id:'480-grant',name:'Jade Bazaar',address:'480 Grant Ave, San Francisco, CA 94108',category:'Jewelry store and repair service',description:'Jade jewelry, bangles, gemstones, pearls, custom jewelry and jewelry repair. Southeast corner of Grant Avenue and Pine Street.',phone:'(415) 288-1112',website:'https://jade-bazaar.com/',yelp:'https://www.yelp.com/biz/jade-bazaar-san-francisco',row:1,col:GATE_COL,half:1,slot:0,x:GATE_X+18,z:-STEP_Z-53,entry:{x:GATE_X+6,z:-2*STEP_Z+18},mapX:GATE_X+12,mapZ:-2*STEP_Z+18},{id:'506-grant',name:'506 Grant Avenue',address:'506 Grant Ave, San Francisco, CA 94108',category:'Corner building',description:'Three-story red corner building at the northeast corner of Grant Avenue and Pine Street, based on the supplied reference photograph.',row:2,col:GATE_COL,half:0,slot:0,x:GATE_X+18,z:-2*STEP_Z-27,entry:{x:GATE_X+6,z:-2*STEP_Z-20},mapX:GATE_X+12,mapZ:-2*STEP_Z-18}];
 realLocations.push(
 {id:'660-california',name:'Old St. Mary’s Cathedral',address:'660 California St, San Francisco, CA 94108',category:'Historic church',description:'Northeast corner of Grant and California. Reference-based red brick Gothic exterior and clock tower.',row:3,col:GATE_COL,half:0,slot:0,x:GATE_X+18,z:-267,entry:{x:GATE_X+6,z:-263},mapX:GATE_X+12,mapZ:-258},
 {id:'601-grant',name:'601 Grant Avenue',address:'601 Grant Ave, San Francisco, CA 94108',category:'Historic corner building',description:'Northwest corner of Grant and California. Yellow and turquoise building with stacked pagoda roofs.',row:3,col:GATE_COL-1,half:0,slot:2,x:GATE_X-18,z:-267,entry:{x:GATE_X-6,z:-263},mapX:GATE_X-12,mapZ:-258},
 {id:'565-grant',name:'565 Grant Avenue',address:'565 Grant Ave, San Francisco, CA 94108',category:'Historic corner building',description:'Southwest corner of Grant and California. Tan brick, green trim, rooftop pagoda and external fire escapes.',row:2,col:GATE_COL-1,half:1,slot:2,x:GATE_X-18,z:-213,entry:{x:GATE_X-6,z:-217},mapX:GATE_X-12,mapZ:-222});
 function model480Grant(x,z,w,d){
  const west=x-w/2,north=z-d/2,H=12.2,brick='#b39b79',cream='#c3a77d',frame='#303b38',glass='#46585b',orange='#9d5839',green='#6b9c83',red='#8d3834';
  // Same ground footprint as the replaced building; all awnings remain overhead.
  rect(x,z,w,d);box(x,6.1,z,w,H,d,brick);box(x,12.25,z,w+.18,.32,d+.18,'#5e625c');box(x,12.48,z,w+.3,.14,d+.3,'#383f3b');
  const facade=(axis,u,y,width,height,depth,color,offset=.05)=>axis==='north'?box(x+u,y,north-offset,width,height,depth,color):box(west-offset,y,z+u,depth,height,width,color);
  function windowBay(axis,u,y,width,height,clipped=false){
   if(clipped){
    const a=width/2,b=height/2,c=.5,sh=new T.Shape();sh.moveTo(-a,-b);sh.lineTo(a,-b);sh.lineTo(a,b-c);sh.lineTo(a-c,b);sh.lineTo(-a+c,b);sh.lineTo(-a,b-c);sh.closePath();
    const panel=mesh(new T.ShapeGeometry(sh),frame,axis==='north'?x+u:west-.07,y,axis==='north'?north-.07:z+u);panel.rotation.y=axis==='north'?Math.PI:-Math.PI/2;
    const inside=mesh(new T.ShapeGeometry(sh),glass,axis==='north'?x+u:west-.1,y,axis==='north'?north-.1:z+u);inside.rotation.y=panel.rotation.y;inside.scale.set(.93,.91,1);
   }else{facade(axis,u,y,width,height,.12,frame,.08);facade(axis,u,y,width-.16,height-.16,.12,glass,.16);}
   for(const v of [-width/4,0,width/4])facade(axis,u+v,y,.055,height*.88,.10,frame,.23);
   if(!clipped)facade(axis,u,y+height*.23,width-.1,.065,.09,frame,.23);
  }
  for(const axis of ['west','north']){
   const len=axis==='west'?d:w;
   facade(axis,0,1.75,len,3.5,.14,orange,.02);
   for(let i=0;i<Math.floor(len/3.2);i++){const u=-len/2+1.65+i*3.2;windowBay(axis,u,1.9,2.75,2.8);facade(axis,u,.57,2.7,.18,.10,'#5b4834',.24);}
   facade(axis,0,5.25,len,3.4,.09,cream,.03);
   for(let i=0;i<Math.floor(len/4);i++){const u=-len/2+2.1+i*4;windowBay(axis,u,5.3,3.35,2.45,true);windowBay(axis,u,9.4,3.05,2.8);}
   for(const y of [3.58,7.12,7.34,11.78,12.1])facade(axis,0,y,len,.13,.14,'#a58b68',.10);
   for(let y=7.55;y<12;y+=.22){facade(axis,0,y,len,.017,.025,'#a08b6d',.035);for(let u=-len/2+.45+(Math.round(y/.22)%2)*.4;u<len/2;u+=.85)facade(axis,u,y+.10,.016,.19,.025,'#a08b6d',.04);}
   // Sloped, muted-green corner awning and dark-green valance.
   const aw=axis==='west'?d:w;const canopy=mesh(new T.BoxGeometry(axis==='north'?aw+.85:1.55,.13,axis==='north'?1.55:aw+.85),green,axis==='north'?x:west-.72,3.62,axis==='north'?north-.72:z);
   if(axis==='north')canopy.rotation.x=.34;else canopy.rotation.z=-.34;
   facade(axis,0,3.34,aw+.85,.32,.13,'#537d6a',1.4);
  }
  // Distinct corner turret with tan lattice parapet, red upturned roof and flagpole.
  const tx=west+2.75,tz=north+2.75,TW=5.5;
  box(tx,13.1,tz,TW,3.2,TW,brick);box(tx,15.35,tz,TW,2.5,TW,cream);
  for(const axis of ['north','west']){
   const u=axis==='north'?tx-x:tz-z;windowBay(axis,u,13.0,1.4,2.0);windowBay(axis,u,15.95,2.1,1.45,true);
   facade(axis,u,14.65,TW,.75,.10,'#c9ac80',.10);for(let n=-1;n<=1;n++){const v=u+n*1.7;facade(axis,v,14.65,1.4,.57,.07,'#ad9069',.18);const a=axis==='north'?mesh(new T.BoxGeometry(1.48,.065,.07),cream,x+v,14.65,north-.27):mesh(new T.BoxGeometry(.07,.065,1.48),cream,west-.27,14.65,z+v);const b=a.clone();scene.add(b);if(axis==='north'){a.rotation.z=.38;b.rotation.z=-.38;}else{a.rotation.x=.38;b.rotation.x=-.38;}}
  }
  box(tx,16.6,tz,6.15,.28,6.15,red);
  // Four pitched roof faces, with a gently turned-up rim at each corner.
  const R=3.25,Y=16.65,ridge=18.0;
  const p=[[-R,0,-R],[R,0,-R],[R,0,R],[-R,0,R],[0,ridge-Y,-1.9],[0,ridge-Y,1.9]];
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p.flat(),3));geo.setIndex([0,1,4,1,2,5,1,5,4,2,3,5,3,0,4,3,4,5]);geo.computeVertexNormals();const roofMesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:red,side:T.DoubleSide,roughness:.66}));roofMesh.position.set(tx,Y,tz);scene.add(roofMesh);
  for(const a of [-1,1])for(const b of [-1,1]){const curve=new T.CatmullRomCurve3([new T.Vector3(tx+a*2.6,Y+.04,tz+b*2.8),new T.Vector3(tx+a*3.2,Y+.05,tz+b*3.2),new T.Vector3(tx+a*3.37,Y+.35,tz+b*3.37)]);mesh(new T.TubeGeometry(curve,10,.11,6,false),red,0,0,0);}
  for(let v=-2.5;v<=2.5;v+=.7){box(tx+v,16.51,tz-3,.16,.21,.55,cream);box(tx-3,16.51,tz+v,.55,.21,.16,cream);}
  mesh(new T.CylinderGeometry(.035,.08,5.3,8),red,tx,20.55,tz);
  label('480','GRANT AVE',west-.33,3.04,tz,1.05,.38,-Math.PI/2,'#594d37');
 }


// 465 Grant Avenue: southwest corner of Grant and Pine. Exterior only.
function model465Grant(x,z,w,d){
 const east=x+w/2,north=z-d/2,r=2.25,bx=east-r,bz=north+r,cream='#e9dfcc',trim='#77877e',dark='#303b40',glass='#526b80',base='#96968f',navy='#222d38';
 rect(x,z,w,d);
 function body(y,h,c){
  box(x-r/2,y,z,w-r,h,d,c);
  box(east-r/2,y,z+r/2,r,h,d-r,c);
  mesh(new T.CylinderGeometry(r,r,h,32),c,bx,y,bz);
 }
 body(1.95,3.9,base);body(12.25,16.7,cream);
 const facade=(axis,u,y,ww,hh,dd,c,o=.06)=>axis==='north'?box(x+u,y,north-o,ww,hh,dd,c):box(east+o,y,z+u,dd,hh,ww,c);
 const bands=[3.9,16.55,20.6];
 for(const y of bands){box(x,y,z,w+.25,.22,d+.25,trim);box(x,y+.18,z,w+.48,.16,d+.48,cream);}
 box(x,20.94,z,w+.62,.42,d+.62,cream);box(x,21.19,z,w-.5,.12,d-.5,'#776f62');
 function window(axis,u,y,ww,hh){
  facade(axis,u,y,ww+.22,hh+.18,.12,cream,.055);
  facade(axis,u,y,ww,hh,.10,dark,.12);
  facade(axis,u,y,ww-.13,hh-.13,.10,glass,.18);
  facade(axis,u,y,.055,hh-.1,.08,dark,.25);
  facade(axis,u,y+hh*.29,ww-.1,.055,.08,dark,.25);
  facade(axis,u,y-hh/2-.12,ww+.25,.12,.23,'#d8c9b1',.12);
 }
 function arch(axis,u,y,ww,hh){
  const sh=new T.Shape(),a=ww/2,b=hh/2;sh.moveTo(-a,-b);sh.lineTo(a,-b);sh.lineTo(a,b-a);sh.absarc(0,b-a,a,0,Math.PI,false);sh.lineTo(-a,-b);sh.closePath();
  for(const [c,off,scale] of [[trim,.07,1],[glass,.11,.91]]){const m=mesh(new T.ShapeGeometry(sh),c,axis==='north'?x+u:east+off,y,axis==='north'?north-off:z+u);m.rotation.y=axis==='north'?Math.PI:Math.PI/2;m.scale.set(scale,scale,1);}
  for(const k of [-1,0,1])facade(axis,u+k*ww/4,y-.38,.055,hh*.61,.08,dark,.19);
  facade(axis,u,y+.2,ww*.9,.07,.08,dark,.19);
 }
 for(const axis of ['east','north']){
  const us=axis==='east'?[-6,-2,2,6,10]:[-8,-4,0,4];
  for(const u of us){for(const y of [5.6,8.65,11.7,14.75])window(axis,u,y,1.5,2.0);arch(axis,u,18.6,2.8,3.25);}
  for(const u of us.filter(u=>axis==='east'?u>0:u<0))window(axis,u,1.75,1.8,2.15);
 }
 // Rounded stacked bay windows face the intersection.
 for(const y of [5.6,8.65,11.7,14.75,18.6]){
  for(const a of [Math.PI/12,Math.PI/4,5*Math.PI/12]){
   const rot=Math.PI/2+a,px=bx+(r+.15)*Math.cos(a),pz=bz-(r+.15)*Math.sin(a);
   box(px,y,pz,.91,y>17?2.7:1.95,.11,dark,rot);
   box(bx+(r+.22)*Math.cos(a),y,pz-.07*Math.sin(a),.78,y>17?2.52:1.78,.10,glass,rot);
  }
 }
 // Dark entrance canopy, wrapping the corner; street-facing address on Grant only.
 box(east-.2,3.6,north+3.1,2.25,.64,6.1,navy);
 box(east-3.0,3.6,north-.25,6.2,.64,2.0,navy);
 label('GRANT PLAZA','HOTEL',east+1.0,3.6,north+3.2,5.7,.58,Math.PI/2,navy);
 label('GRANT PLAZA','HOTEL',east-3,3.6,north-1.28,5.8,.58,Math.PI,navy);
 facade('east',-7.2,1.55,2.9,2.7,.13,dark,.15);facade('east',-7.2,1.55,2.60,2.45,.10,glass,.24);facade('east',-7.2,1.55,.10,2.6,.12,cream,.32);
 label('465','GRANT AVE',east+.34,2.95,z-7.2,1.1,.36,Math.PI/2,navy);
 // Preserve fire escapes on the third floor and above; omit the second-floor platform and its connecting stairs.
 const metal='#c7c5b4',sz=z+1;
 function rail(a,b){const A=new T.Vector3(...a),B=new T.Vector3(...b),mid=A.clone().add(B).multiplyScalar(.5);const m=mesh(new T.CylinderGeometry(.045,.045,A.distanceTo(B),6),metal,mid.x,mid.y,mid.z);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());}
 for(let i=1;i<4;i++){const y=4.65+i*3.05;box(east+.55,y,sz,1.1,.13,3.4,metal);box(east+1.04,y+.77,sz,.07,.07,3.4,metal);for(let k=-3;k<=3;k++)box(east+1.04,y+.4,sz+k*.5,.05,.8,.05,metal);if(i<3){const dir=i%2?1:-1;for(let j=0;j<10;j++){const t=j/9;box(east+.63,y+t*3.05,sz+dir*(t-.5)*3.0,.72,.08,.30,metal);}rail([east+1,y+.6,sz-dir*1.5],[east+1,y+3.65,sz+dir*1.5]);}}
}



 // Reference-based California & Grant landmarks. Exterior models fit the current city grid.
 function landmarkFace(axis,x,z,edge,u,y,w,h,d,c,off=.05){
  if(axis==='south'||axis==='north')box(x+u,y,edge+(axis==='south'?off:-off),w,h,d,c);
  else box(edge+(axis==='east'?off:-off),y,z+u,d,h,w,c);
 }
 function landmarkArch(axis,x,z,edge,u,y,w,h,frame,fill){
  const s=new T.Shape(),a=w/2,b=h/2;
  s.moveTo(-a,-b);s.lineTo(a,-b);s.lineTo(a,b-a*1.3);s.quadraticCurveTo(a*.95,b-a*.6,0,b);s.quadraticCurveTo(-a*.95,b-a*.6,-a,b-a*1.3);s.closePath();
  const turn={south:0,north:Math.PI,east:Math.PI/2,west:-Math.PI/2}[axis];
  for(const [c,o,scale] of [[frame,.08,1],[fill,.14,.79]]){
   const px=axis==='south'||axis==='north'?x+u:edge+(axis==='east'?o:-o),pz=axis==='south'||axis==='north'?edge+(axis==='south'?o:-o):z+u;
   const m=mesh(new T.ShapeGeometry(s),c,px,y,pz);m.rotation.y=turn;m.scale.set(scale,scale,1);
  }
 }
 function pagodaTier(x,z,y,w,d,h,color,trim){
  const v=[],idx=[],N=8;
  for(let j=0;j<=N;j++){const u=j/N,rx=w/2*(1-u*.83),rz=d/2*(1-u*.83),Y=y+h*u*u;
   v.push(-rx,Y,-rz,rx,Y,-rz,rx,Y,rz,-rx,Y,rz);
   if(j)for(let k=0;k<4;k++){const a=(j-1)*4+k,b=(j-1)*4+(k+1)%4,c=j*4+k,e=j*4+(k+1)%4;idx.push(a,c,b,b,c,e);}
  }
  idx.push(N*4,N*4+1,N*4+2,N*4,N*4+2,N*4+3);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setIndex(idx);geo.computeVertexNormals();
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.72,side:T.DoubleSide}));m.position.set(x,0,z);scene.add(m);
  box(x,y-.08,z,w,.16,d,trim);
  for(const a of [-1,1])for(const b of [-1,1]){
   const curve=new T.CatmullRomCurve3([new T.Vector3(x+a*w*.42,y,z+b*d*.42),new T.Vector3(x+a*w*.5,y+.08,z+b*d*.5),new T.Vector3(x+a*w*.55,y+.48,z+b*d*.55)]);
   mesh(new T.TubeGeometry(curve,8,.10,5,false),trim,0,0,0);
  }
 }
 function landmarkEscape(x,z,edge,axis,levels,metal){
  const east=axis==='east'; const at=(u,o)=>east?[edge+o,z+u]:[x+u,edge-o];
  const rail=(a,b)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),m=A.clone().add(B).multiplyScalar(.5),r=mesh(new T.CylinderGeometry(.045,.045,A.distanceTo(B),6),metal,m.x,m.y,m.z);r.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B.sub(A).normalize());};
  for(let i=1;i<levels;i++){const y=4.8+i*3.3,dir=i%2?1:-1;let [px,pz]=at(0,.65);box(px,y,pz,east?1.15:4.4,.12,east?4.4:1.15,metal);
   for(let j=-4;j<=4;j++){[px,pz]=at(j*.5,1.15);box(px,y+.45,pz,.06,.86,.06,metal);}
   let A=at(-2.15,1.15),B=at(2.15,1.15);rail([A[0],y+.85,A[1]],[B[0],y+.85,B[1]]);
   if(i<levels-1){for(let j=0;j<12;j++){const t=j/11;[px,pz]=at(dir*(t-.5)*4,.68);box(px,y+3.3*t,pz,east?.8:.32,.09,east?.32:.8,metal);}
    A=at(-2*dir,1.05);B=at(2*dir,1.05);rail([A[0],y+.7,A[1]],[B[0],y+4,B[1]]);
   }
  }
 }
 function modelCaliforniaChurch(x,z,w,d){
  const brick='#985844',deep='#694032',stone='#c4b6a0',roofColor='#43494f',glass='#25383e',west=x-w/2,south=z+d/2,tx=west+4.3,tz=south-4.3;
  rect(x,z,w,d);box(x,5.7,z,w,11.4,d,brick);
  // Long pitched nave and a square clock tower at the intersection.
  const roofShape=new T.Shape();roofShape.moveTo(-w/2,0);roofShape.lineTo(w/2,0);roofShape.lineTo(0,4.3);roofShape.closePath();
  const rg=new T.ExtrudeGeometry(roofShape,{depth:d,bevelEnabled:false});mesh(rg,roofColor,x,11.4,z-d/2);
  box(tx,15.4,tz,8.6,30.8,8.6,brick);
  for(const a of [-1,1])for(const b of [-1,1]){box(tx+a*3.95,16.2,tz+b*3.95,.65,32.3,.65,deep);box(tx+a*3.95,32.7,tz+b*3.95,.9,1.3,.9,stone);box(tx+a*3.95,33.45,tz+b*3.95,.38,.5,.38,deep);}
  box(tx,30.6,tz,8.9,.4,8.9,deep);box(tx,31.1,tz,8.2,.5,8.2,brick);
  for(const axis of ['south','west']){
   const edge=axis==='south'?south:west;const cx=axis==='south'?tx:x,cz=axis==='south'?z:tz;
   for(const u of [-1.9,1.9]){landmarkArch(axis,cx,cz,edge,u,26.1,2.5,6.2,stone,glass);
   for(let j=0;j<6;j++)landmarkFace(axis,cx,cz,edge,u,24.0+j*.65,1.8,.11,.07,deep,.22);}
   const rot=axis==='south'?0:-Math.PI/2,px=axis==='south'?tx:west-.15,pz=axis==='south'?south+.15:tz;
   const disc=(r,c,depth)=>{const m=mesh(new T.CircleGeometry(r,40),c,px+(axis==='west'?-depth:0),19.5,pz+(axis==='south'?depth:0));m.rotation.y=rot;};
   disc(1.8,deep,0);disc(1.56,'#e1d5ad',.03);
   const cv=document.createElement('canvas');cv.width=cv.height=256;const ctx=cv.getContext('2d');ctx.fillStyle='#e2d4ad';ctx.beginPath();ctx.arc(128,128,124,0,2*Math.PI);ctx.fill();ctx.fillStyle='#41382e';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 23px serif';for(let i=1;i<=12;i++){let a=i*Math.PI/6;ctx.fillText(String(i),128+99*Math.sin(a),128-99*Math.cos(a));}ctx.strokeStyle='#39372f';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(174,91);ctx.lineTo(128,128);ctx.lineTo(91,72);ctx.stroke();
   const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;const clock=new T.Mesh(new T.CircleGeometry(1.51,40),new T.MeshBasicMaterial({map:tex}));clock.position.set(px+(axis==='west'?-.07:0),19.5,pz+(axis==='south'?.07:0));clock.rotation.y=rot;scene.add(clock);
  }
  for(let u=-d/2+3;u<d/2-8.8;u+=4.1){landmarkArch('west',x,z,west,u,7.3,2.15,4.8,stone,glass);landmarkFace('west',x,z,west,u,2.2,.5,4.3,.45,deep,.28);}
  landmarkArch('south',tx,z,south,0,2.9,3.55,5.5,stone,'#403430');landmarkArch('south',x,z,south,5,6.5,2.1,4.1,stone,glass);
  for(let i=0;i<4;i++)box(tx,.20+i*.17,south+.22+(3-i)*.31,4.5,.17,.65,stone);
  for(const u of [-2.6,2.6]){box(tx+u,3.4,south+.19,.7,2.8,.09,'#983c3c');}
  label('OLD ST. MARY’S','CATHEDRAL',tx,6.9,south+.18,5.2,.8,0,deep);
  box(tx,33.1,tz,.4,2.9,.4,deep);box(tx,33.7,tz,1.9,.3,.3,deep);box(tx,33.7,tz,.3,.3,1.9,deep);
 }
 function modelGrantPagoda(x,z,w,d,northwest){
  const h=northwest?13.2:16.4,wall=northwest?'#cea45e':'#a88d6d',trim=northwest?'#207c83':'#4d7865',glass='#263f43',metal=northwest?'#28656c':'#c4b6a0',east=x+w/2,front=northwest?z+d/2:z-d/2,axis=northwest?'south':'north',tx=east-3.8,tz=front+(northwest?-3.6:3.6);
  rect(x,z,w,d);box(x,h/2,z,w,h,d,wall);box(x,1.8,z,w,3.6,d,'#343c3b');
  for(const y of [3.85,h-.5])box(x,y,z,w+.2,.23,d+.2,trim);
  for(const face of [axis,'east']){
   const edge=face==='east'?east:front,len=face==='east'?d:w;
   for(let u=-len/2+2;u<len/2-1;u+=3.7){
    for(let y=5.8;y<h-1;y+=3.3){
     landmarkFace(face,x,z,edge,u,y,2.13,2.4,.18,trim,.06);
     landmarkFace(face,x,z,edge,u,y,1.84,2.1,.12,glass,.18);
     landmarkFace(face,x,z,edge,u,y,.08,2.1,.10,wall,.25);
     landmarkFace(face,x,z,edge,u,y-1.2,2.2,.14,.28,trim,.13);
    }
    landmarkFace(face,x,z,edge,u,1.7,3.15,2.8,.1,glass,.08);
    landmarkFace(face,x,z,edge,u,3.45,3.25,.72,.9,northwest?'#b43d31':['#234c87','#25292b','#a54845'][Math.floor((u+len/2)/3.7)%3],.55);
   }
   for(const u of [-len/2+.5,len/2-.5])landmarkFace(face,x,z,edge,u,h/2,.6,h,.2,trim,.04);
  }
  // Pagoda crown with turned-up roof corners and three progressively smaller tiers.
  for(let i=0;i<3;i++){
   const s=7.9-i*1.85,y=h+i*2.45;
   box(tx,y+.8,tz,s*.64,1.6,s*.64,trim);for(const a of [-1,1])for(const b of [-1,1])box(tx+a*s*.26,y+.85,tz+b*s*.26,.25,1.7,.25,northwest?'#b24430':'#78513f');
   pagodaTier(tx,tz,y+1.65,s,s,1.1,northwest?'#38695f':'#405c4c','#d5ac50');
  }
  if(northwest){box(tx,h-1.8,tz,6.8,3.1,6.8,wall);for(const face of ['south','east']){const e=face==='east'?east:front;landmarkFace(face,tx,tz,e,0,h-1.6,2.1,2.1,.12,trim,.15);const m=mesh(new T.CircleGeometry(.73,24),'#d8a33d',face==='east'?e+.25:tx,h-1.6,face==='south'?e+.25:tz);m.rotation.y=face==='east'?Math.PI/2:0;}}
  landmarkEscape(x,z,east,'east',northwest?2:4,metal);
  if(!northwest)landmarkEscape(x,z,front,'north',3,metal);
  label(northwest?'601':'565','GRANT AVE',east+.25,3.15,z-3,1.5,.42,Math.PI/2,'#303b3d');
 }

 // Rear extensions close the east-west passage between each pair of building rows.
 // Keep all street-facing facades, roads, sidewalks and existing north-south gaps fixed.
 function closeRearGap(x,z,w,d,h,color,front){
  const rear=z-front*(d/2+.5);
  box(x,h/2,rear,w,h,1,color);
  rect(x,rear,w,1);
 }
 // Northeast Grant/Pine corner: red masonry, stacked bay windows and dark cornice.
 function model506Grant(x,z,w,d){
  const red='#a44e49',dark='#343232',glass='#47575a',base='#933c3c',trim='#74635e',h=10.9,west=x-w/2,south=z+d/2;
  rect(x,z,w,d);
  box(x,h/2,z,w,h,d,red);box(x,1.7,z,w,3.4,d,base);
  box(x,h+.15,z,w+.55,.3,d+.55,dark);box(x,h+.45,z,w+.8,.3,d+.8,dark);box(x,h+.78,z,w-.4,.4,d-.4,red);
  for(const y of [3.5,6.95,10.45])box(x,y,z,w+.13,.17,d+.13,dark);
  for(const axis of ['west','south']){
   const len=axis==='west'?d:w;
   const face=(u,y,ww,hh,dd,c,off=.1)=>axis==='west'?box(west-off,y,z+u,dd,hh,ww,c):box(x+u,y,south+off,ww,hh,dd,c);
   for(let k=0;k<Math.floor(len/3.5);k++){const u=-len/2+1.8+k*3.5;face(u,1.72,2.9,2.65,.14,dark);face(u,1.72,2.66,2.4,.1,glass,.19);}
   for(const y of [5.25,8.65])for(let k=0;k<Math.floor(len/3.8);k++){const u=-len/2+2+k*3.8;face(u,y,1.75,2.25,.16,dark);face(u,y,1.48,1.96,.13,glass,.22);face(u,y,.065,1.93,.15,trim,.31);}
   face(0,3.38,len+.55,.55,1.25,base,.55);
  }
  // Two projecting window stacks on the Pine facade including the Grant corner.
  label('506','GRANT AVE',west-.32,2.85,z+4,1.2,.42,-Math.PI/2,dark);
  for(const u of [-w/2+2,w/2-2])for(const y of [5.25,8.65]){
   box(x+u,y,south+.45,3.5,3.05,.95,dark);box(x+u,y,south+1,1.85,2.12,.1,glass);
   box(x+u-1.38,y,south+.83,.7,2.12,.12,glass,-.30);box(x+u+1.38,y,south+.83,.7,2.12,.12,glass,.30);
   box(x+u,y-1.19,south+.95,2.1,.48,.15,red);box(x+u,y+1.42,south+.48,3.75,.2,1.05,dark);
  }
 }

// Task 39. Lot numbers restart at Stockton for each block, north to south.
const task39Walks=[
 {name:'Hang Ah Street',x:207,half:2.5,southRow:4,northRow:5},
 {name:'Ross Alley',x:228.5,half:3,southRow:6,northRow:7},
 {name:'Spofford Street',x:210,half:2.5,southRow:5,northRow:6}
];
function task39Lots(row){
 const lots=[],north=-(row+1)*STEP_Z+facadeSetback(ewRules[row+1]);
 const depth=-row*STEP_Z-facadeSetback(ewRules[row])-north;
 function add(id,l,r,t,b,sides,h){
  lots.push({id,x:(l+r)/2,z:north+depth*(t+b)/2,w:r-l,d:depth*(b-t),sides,h});
 }
 if(row===6){
  function strip(id,l,r,side){
   add(id,l,r,0,.24,'N'+side,16);
   add(id+1,l,r,.24,.74,side,id===5?13:19);
   add(id+2,l,r,.74,1,'S'+side,id===12?16:13);
  }
  strip(1,195,204.5,'W');
  add(4,204.5,217,0,1,'NS',22);
  strip(5,217,225.5,'E');
  strip(8,231.5,240,'W');
  add(11,240,252,0,1,'NS',19);
  strip(12,252,262,'E');
 }else if(row===4){
  add(1,195,204.5,0,.23,'NWE',16);
  add(2,195,204.5,.23,.77,'WE',19);
  add(3,195,204.5,.77,1,'SWE',13);
  add(4,209.5,215,0,.24,'NWS',13);
  add(5,215,220.5,0,.5,'NSW',19);
  add(6,220.5,226,0,.24,'NE',16);
  add(7,220.5,226,.24,.5,'E',13);
  add(8,220.5,226,.5,.74,'WE',16);
  add(9,220.5,226,.74,1,'WES',13);
  add(10,242,262,0,.24,'NWE',19);
  add(11,242,262,.24,.5,'WE',16);
  add(12,242,252,.5,.74,'W',13);
  add(13,252,262,.5,.74,'E',19);
  add(14,242,252,.74,1,'WS',16);
  add(15,252,262,.74,1,'ES',13);
 }else{
  add(1,195,201.5,0,1,'NSW',16);
  add(2,201.5,207.5,0,1,'NSE',13);
  add(3,212.5,226,0,.24,'NWE',19);
  add(4,212.5,219.25,.24,.47,'W',13);
  add(5,219.25,226,.24,.47,'E',16);
  add(6,212.5,219.25,.47,.71,'W',16);
  add(7,219.25,226,.47,.71,'E',13);
  add(8,212.5,226,.71,1,'SWE',16);
  add(9,242,251.5,0,1,'NSW',19);
  add(10,251.5,262,0,1,'NSE',16);
 }
 return lots;
}
function buildTask39Block(row){
 const walk=task39Walks.find(a=>a.southRow===row);
 const mid=-(row+.5)*STEP_Z;
 box(walk.x,.245,mid,2*walk.half,.04,STEP_Z-10,'#827d73');
 for(const s of [-1,1]){
  box(walk.x+s*(walk.half-.32),.27,mid,.55,.04,STEP_Z-10,'#bcb3a0');
  label(walk.name,'',walk.x,4.2,mid+s*29,4,.65,s>0?0:Math.PI);
 }
 if(row===4){
  // L-shaped lawn with entrances from Hang Ah and Sacramento.
  box(212.25,.25,mid-7.54,5.5,.06,15.08,'#709651');
  box(215,.25,mid+14.5,11,.06,29,'#709651');
  box(212.25,.29,mid+11,1.6,.04,36,'#d1bd95');
  box(210.5,.29,mid-7,2,.04,1.6,'#d1bd95');
  for(const dz of [4,13,22]){
   box(217,.39,mid+dz,3,.26,.7,'#605546');
   box(217,.61,mid+dz,3.1,.18,.85,'#996840');
   rect(217,mid+dz,3.1,.85);
  }
 }
 for(const {id,x,z,w,d,sides,h} of task39Lots(row)){
  const color=palette[(id+row)%palette.length];
  const merchant=id===(row===4?15:row===5?10:14);
  if(merchant){
   const shop=shops.find(s=>!s.corner&&s.row===row);
   shop.x=x;shop.z=z+d/2-5;
   storefrontPhotos.begin(x,z,true,shop,false);
   // Preserve the six original lots' seeded draws for subsequent blocks.
   for(let slot=0;slot<6;slot++){
    const legacy=10+Math.floor(rand()*5)*3;
    rand();
    if(slot===2)building(x,z,w,d,h,color,shop,1,0,legacy);
    else for(let j=0;j<(slot<3?3:1)+Math.floor((legacy-4)/3);j++)rand();
   }
   storefrontPhotos.end();
  }else{
   rect(x,z,w,d);
   box(x,h/2,z,w,h,d,color);
   box(x,h+.14,z,w,.28,d,'#504942');
   box(x,h+.33,z,w-.55,.14,d-.55,'#8d8476');
  }
  for(const side of sides){
   if(merchant&&side==='S')continue;
   const alongX=side==='N'||side==='S',sign='SE'.includes(side)?1:-1;
   const span=alongX?w:d,n=Math.max(2,Math.round(span/3.1));
   function panel(u,y,width,height,paint,offset=.06){
    if(alongX)box(x+u,y,z+sign*(d/2+offset),width,height,.12,paint);
    else box(x+sign*(w/2+offset),y,z+u,.12,height,width,paint);
   }
   panel(0,h-.25,span,.32,'#dfceae',.15);
   panel(0,3.53,span,.42,id%2?'#873f35':'#325954',.15);
   for(let i=0;i<n;i++){
    const u=span*((i+.5)/n-.5);
    panel(u,1.65,span/n-.34,2.66,'#385454');
    panel(u,1.65,.075,2.66,'#beb195',.14);
    for(let y=5.45;y<h-1;y+=3){
     panel(u,y,1.52,1.85,'#36494c');
     panel(u,y-.99,1.82,.14,'#e1cfb1',.14);
    }
   }
  }
 }
}
for(let row=0;row<ROWS;row++)for(let col=0;col<COLS;col++){
 const cx=col*90+45,cz=-row*80-40,isCommercial=row===4&&col===commercial.westCol,alley=alleyForBlock(col,row);if(isMerchantBlock(row,col)){buildMerchantBlock(T,{box,mesh,rect,label,streetNamePole,arrow});}else if(alley){const lo=col*STEP_X+8,hi=(col+1)*STEP_X-8,zn=-(row+1)*STEP_Z+ewRules[row+1].half,zs=-row*STEP_Z-ewRules[row].half;for(const [l,h] of [[lo,alley.x-alley.half],[alley.x+alley.half,hi]])box((l+h)/2,.07,(zn+zs)/2,h-l,.20,zs-zn,sidewalk);for(const [slot,lot] of alleyLots(alley).entries())if(!parkLot(row,col,slot)){
   if(isEmpressLot(row,col,1,slot,alley.name)){
    // Keep the neighboring buildings' raised plinths, but the passage floor is the existing level sidewalk.
    const f=frontage(row,1),b3=task39Plan(lot.x,lot.width,f.center-f.depth/2,-row*STEP_Z-facadeSetback(ewRules[row])).find(b=>b.id==='B3');
    for(const [lo,hi] of [[cz-25,b3.z-b3.d/2],[b3.z+b3.d/2,cz+25]])if(hi>lo)box(lot.x,.19,(lo+hi)/2,lot.width,.08,hi-lo,'#a49887');
   }else box(lot.x,.19,cz,lot.width,.08,50,'#a49887');
  }}else if(isCommercial){for(const s of [-1,1]){box(cx,.07,cz+s*18,74,.20,28,sidewalk);const f=frontage(row,s<0?1:0,true);box(cx-3.5,.19,f.center,67,.08,f.depth,'#a49887');}}else{box(cx,.07,cz,74,.20,64,sidewalk);box(cx,.19,cz,60,.08,50,'#a49887');}
 const revised=col===2&&row>=4&&row<=6;
 if(revised)buildTask39Block(row);
 else {
 // Between Grant and Kearny: close building gaps from Sutter to Sacramento and Pacific to Vallejo only.
 for(let f=0;f<2;f++)for(let k=0;k<3;k++){const edge=col===GATE_COL-1&&k===2?1:col===GATE_COL&&k===0?-1:0;const lot=alley?alleyLots(alley)[k]:null,closeSideGap=col===GATE_COL&&k===1&&((row>=eastWest.indexOf('Sutter St')&&row<eastWest.indexOf('Sacramento St'))||(row>=eastWest.indexOf('Pacific Ave')&&row<eastWest.indexOf('Vallejo St'))),baseX=lot?lot.x:col*90+25+k*20+edge*7-(closeSideGap?3.5:0),baseW=lot?lot.width:closeSideGap?27:20,footprint=commercialGapFootprint(row,col,k,baseX,baseW),x=footprint.x,w=footprint.width,{center:z,depth:buildingDepth}=frontage(row,f,isCommercial),cornerShop=shops.find(s=>s.corner&&s.row===row&&s.col===col&&s.half===f&&s.slot===k),shop=cornerShop||(col===SHOP_COL&&k===(row===3?1:2)&&f===0?shops.find(s=>!s.corner&&s.row===row):null);const h=10+Math.floor(rand()*5)*3,color=palette[Math.floor(rand()*palette.length)];const corner=row===GATE_ROW&&f===0&&edge!==0;if(parkLot(row,col,k)||isPyramidLot(row,col)||isMerchantBlock(row,col)){
    // Reserve the old photo and random sequence without creating walls or collision boxes.
    const front=f?-1:1,face=z+front*buildingDepth/2;
    storefrontPhotos.begin(x,z,true,null,true);
    for(const bay of storefrontBays(w,Math.round(x+z)))storefrontPhotos.capture(x+bay.center,1.45,face,bay.width,2.7,.17,'#47605d');
    if(streetSide(k))for(const part of sideStorefront(x,z,w,buildingDepth,streetSide(k)).parts)storefrontPhotos.capture(...part);
    storefrontPhotos.end();
    for(let i=0;i<(f?1:3)+Math.floor((h-4)/3);i++)rand();
    continue;
   }
   storefrontPhotos.begin(x,z,!(row===3&&f===0&&col===GATE_COL&&k===0),cornerShop?null:shop,Boolean(cornerShop));if(shop&&(row===3||alley)){shop.x=x;shop.z=-row*STEP_Z-19;}if(row===3&&f===0&&((col===GATE_COL&&k===0)||(col===GATE_COL-1&&k===2))){if(col===GATE_COL){modelCaliforniaChurch(x,z,20,buildingDepth);closeRearGap(x,z,20,buildingDepth,11.4,'#985844',1);}else{modelGrantPagoda(x,z,20,buildingDepth,true);closeRearGap(x,z,20,buildingDepth,13.2,'#cea45e',1);}for(let i=0;i<(col===GATE_COL?3:1)+Math.floor((h-4)/3);i++)rand();continue;}if(row===2&&col===GATE_COL-1&&f===1&&k===2){modelGrantPagoda(x,z,20,buildingDepth,false);closeRearGap(x,z,20,buildingDepth,16.4,'#a88d6d',-1);for(let i=0;i<1+Math.floor((h-4)/3);i++)rand();continue;}if(row===2&&col===GATE_COL&&f===0&&k===0){model506Grant(x,z,20,24);closeRearGap(x,z,20,24,10.9,'#a44e49',1);for(let i=0;i<3+Math.floor((h-4)/3);i++)rand();continue;}if(row===1&&col===GATE_COL-1&&f===1&&k===2){model465Grant(x,z,20,24);closeRearGap(x,z,20,24,20.6,'#e9dfcc',-1);for(let i=0;i<1+Math.floor((h-4)/3);i++)rand();continue;}if(realLocations.some(p=>p.row===row&&p.col===col&&p.half===f&&p.slot===k)){model480Grant(x,z,20,24);closeRearGap(x,z,20,24,12.2,'#b39b79',-1);for(let i=0;i<1+Math.floor((h-4)/3);i++)rand();continue;}if(isEmpressLot(row,col,1,k,alley?.name)){
    // Reserve the ordinary lot's photos and random draws without painting fake furnishings over the walk-through glass.
    const upperFrontage=frontage(row,1),passage=task39Plan(x,w,upperFrontage.center-upperFrontage.depth/2,-row*STEP_Z-facadeSetback(ewRules[row])).find(b=>b.id==='B3');
    storefrontPhotos.suppressCurrent(panel=>{
     const hx=Math.abs(Math.cos(panel.rotation))*panel.width/2,hz=Math.abs(Math.sin(panel.rotation))*panel.width/2;
     return Math.abs(panel.x-passage.x)<=passage.w/2+hx+.4&&Math.abs(panel.z-passage.z)<=passage.d/2+hz+.4;
    });
    const front=f?-1:1,face=z+front*buildingDepth/2;
    for(const bay of storefrontBays(w,Math.round(x+z)))storefrontPhotos.capture(x+bay.center,1.45,face,bay.width,2.7,.17,'#47605d');
    if(streetSide(k))for(const p of sideStorefront(x,z,w,buildingDepth,streetSide(k)).parts)storefrontPhotos.capture(...p);
    storefrontPhotos.end();
    if(f===1){
     const north=z-buildingDepth/2,south=-row*STEP_Z-facadeSetback(ewRules[row]);
     buildTask39(T,{box,rect,mesh,label,pagodaTier,modelEmpressOfChina,marketGlass},task39Plan(x,w,north,south));
    }
    for(let i=0;i<(f?1:3)+Math.floor((h-4)/3);i++)rand();
    continue;
   }if(cornerShop){
    // Match Golden Harvest's 23 m cream, flat-roof building; only Bush-facing entrance is open.
    // Reserve old decorative photos so the rest of Chinatown retains its exact storefronts.
    const front=f?-1:1,side=streetSide(k),face=z+front*buildingDepth/2;
    for(const bay of storefrontBays(w,Math.round(x+z)))storefrontPhotos.capture(x+bay.center,1.45,face,bay.width,2.7,.17,'#47605d');
    for(const p of sideStorefront(x,z,w,buildingDepth,side).parts)storefrontPhotos.capture(...p);
    storefrontPhotos.end();
    building(x,z,w,buildingDepth,23,'#e4e0d5',shop,front,side,corner?14:h);
    closeRearGap(x,z,w,buildingDepth,23,'#e4e0d5',front);
    continue;
   }
   const tv=isClayTVLot(row,col,f,k)?clayTVMount(x,z,w,buildingDepth,h):null;if(tv)clayMount=tv;
   building(x,z,w,buildingDepth,corner?(edge===1?23:14):h,corner?'#e4e0d5':color,shop,f?-1:1,streetSide(k),h,tv,footprint.extended?{x:baseX,width:baseW}:null);if(!isCommercial)closeRearGap(x,z,w,buildingDepth,corner?(edge===1?23:14):h,corner?'#e4e0d5':color,f?-1:1);if(corner&&edge===-1){roof(x,14.5,z,21,25);box(x,17.5,z,5,3,5,'#e4e0d5');roof(x,19,z,6,6);}}
 storefrontPhotos.end();
 }
 // Every east-west street's black lamps sit six inches (.1524m) beyond the curb,
 // measured from the road-facing base extent (.1902m). Grant's lamps are separate.
 for(let k=0;k<3;k++){
  const x=col*90+18+k*27,z=-row*80-(ewRules[row].half+.1902+.1524);
  if(col===2&&task39Walks.some(a=>(a.southRow===row||a.northRow===row)&&Math.abs(a.x-x)<a.half+.5))continue;
  desktopStreetLampPositions.push({x,z,y:3.85,intensity:135});
   if(!placeAsset(imported,'lamp',scene,x,z)){
   const ground=.17;
   box(x,ground+.045,z,.38,.09,.38,'#354b48');
   box(x,ground+1.8,z,.13,3.6,.13,'#354b48');box(x,ground+3.64,z,.55,.21,.55,'#e4c780');
  }
 }
 if(!revised&&(row+col)%2===0){placeAsset(imported,'bench',scene,cx,-row*80-ewRules[row].half-2.5);placeAsset(imported,'bin',scene,cx+2,-row*80-ewRules[row].half-2.5);if(keepHydrant(row,col))placeAsset(imported,'hydrant',scene,col*90+9.0,-row*80-ewRules[row].half-1);}
}
const pyramid=buildTransamericaPyramid(T,scene,rect);
const pyramidPlayground=buildPyramidPark(T,scene,rect);
addPark(T,scene);
const parkPigeons=createParkPigeons(T,scene,park);
const updateGarden=teaGarden(T,scene,rect);
const parkVRChess=updateGarden.chess;
const atLawnChess=()=>Math.max(Math.abs(pos.x-park.x),Math.abs(pos.z-park.z-CARPET_OFFSET))<CARPET_SPAN/2+1.8;
const nearParkChess=()=>parkVRChess&&(Math.hypot(pos.x-park.x,pos.z-park.z)<2.7||atLawnChess());
let parkChessActive=false,parkChessCarpet=false,parkChessHold=null;
let gardenXRBase=0;
// Outer north–south sidewalks match the 7-unit interior sidewalks.
for(let row=0;row<ROWS;row++){const z=-row*80-40;for(const x of [-11.5,COLS*STEP_X+11.5])box(x,.07,z,7,.20,64,sidewalk);}
// Match east–west perimeter sidewalks to the seven-unit interior width.
for(let col=0;col<COLS;col++){const x=col*STEP_X+STEP_X/2;for(const z of [11.5,-CITY_DEPTH-11.5])box(x,.07,z,74,.20,7,sidewalk);}
const cleanerCap=sutterCornerCap();box(cleanerCap.x,.07,cleanerCap.z,cleanerCap.w,.20,cleanerCap.d,sidewalk);
function person(c){const g=new T.Group();mesh(new T.CapsuleGeometry(.24,.52,3,6),c,0,1.10,0,g);mesh(new T.SphereGeometry(.20,8,6),'#b88f71',0,1.75,0,g);mesh(new T.BoxGeometry(.18,.65,.20),'#37434a',-.14,.36,0,g);mesh(new T.BoxGeometry(.18,.65,.20),'#37434a',.14,.36,0,g);return g;}
function roof(cx,y,cz,w,d,rise=1.65,edgeCurl=.5){const v=[], idx=[];const n=12;for(let i=0;i<=n;i++){const x=-w/2+i*w/n;const curl=edgeCurl*Math.pow(Math.abs(x)/(w/2),5);for(let j=0;j<5;j++){const t=j/4;v.push(x,y+rise*(1-Math.abs(t*2-1))+.22*Math.cos(t*Math.PI*2)+curl,cz+d*(t-.5));}}for(let i=0;i<n;i++)for(let j=0;j<4;j++){let a=i*5+j;idx.push(a,a+1,a+6,a,a+6,a+5);}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(idx);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#26705a',side:T.DoubleSide,roughness:.52}));m.position.x=cx;scene.add(m);
 for(let i=0;i<=n;i++){let x=cx-w/2+i*w/n,c=edgeCurl*Math.pow(Math.abs(x-cx)/(w/2),5);box(x,y+.22+c,cz+d/2,.10,.15,.20,'#e1b46c');box(x,y+.22+c,cz-d/2,.10,.15,.20,'#e1b46c');}
 box(cx,y+rise-.21,cz,w,.15,.20,'#c29a53');}
const gx=GATE_X,gz=GATE_Z;
const marketTV=marketChess?createMarketTV(T,scene,renderer,marketChess.panel,gx,gz):null;
const clayTV=clayMount?createClayTV(T,scene,renderer,clayMount):null;
for(const c of gateColliders())if(c.z!==gz-4)rect(c.x,c.z,c.w,c.d); // rear lamp colliders follow the street-wide curbside placement
for(const dx of GATE_POSTS){
 const inner=Math.abs(dx)<5,h=inner?5.2:3.1;
 box(gx+dx,.25,gz,.75,.5,.85,'#aaa69a');
 box(gx+dx,(h+.5)/2,gz,.55,h-.5,.65,'#b6b2a8');
 for(let y=.65;y<h;y+=.48)box(gx+dx,y,gz,.59,.045,.69,'#827f76');
 box(gx+dx,h,gz,.85,.28,.9,'#ad8d67');
}
box(gx,5.55,gz,9.5,.65,1.6,'#87392a');
roof(gx,6.0,gz,10,3.2,1.42,.5);
for(const side of [-1,1]){
 box(gx+side*6,3.45,gz,3.25,.55,1.35,'#87392a');
 roof(gx+side*6,3.85,gz,3.7,2.3,.8,.28);
}
// Two south-facing guardians. The GLB stores one shared mesh in West and East nodes.
import('./vendor/loaders/GLTFLoader.js').then(async ({GLTFLoader})=>{
 const {scene:pair}=await new GLTFLoader().loadAsync(new URL('./StoneGuardians.glb',import.meta.url).href);
 for(const [i,name] of ['West','East'].entries()){
  const statue=pair.getObjectByName(name);
  statue.position.set(gx+GATE_LIONS[i],.17,GATE_LION_Z);
 }
 scene.add(pair);
}).catch(error=>console.error('Gate guardians failed to load',error));
// Warm architectural lighting: emissive fixtures and two shadow-free local uplights.
const gateLights=[];
const gateGlow=new T.MeshStandardMaterial({color:'#ffe1a0',emissive:'#ffbd59',emissiveIntensity:2.5,roughness:.55});
const gateLampGeometry=new T.BoxGeometry(.55,.12,.25);
for(const side of [-1,1]){
 for(const dx of [-4,-2,0,2,4]){
  const lamp=new T.Mesh(gateLampGeometry,gateGlow);lamp.position.set(gx+dx,5.95,gz+side*1.15);scene.add(lamp);
 }
 const light=new T.SpotLight('#ffd49a',650,24,Math.PI/3,.65,2);
 light.position.set(gx,1.0,gz+side*7);
 light.target.position.set(gx,5.8,gz);
 light.castShadow=false;scene.add(light,light.target);gateLights.push(light);
}
// Four traditional Chinatown lamps per Grant block: two on each sidewalk.
const grantLampPositions=[];
// Task 39: extra traditional lantern at the Grant/Washington corner, on the east sidewalk.
{const x=GATE_X+4.72,z=-6*STEP_Z+12;grantLampPositions.push({x,z});rect(x,z,.65,.65);box(x,.47,z,.65,.6,.65,'#863b32');for(let i=0;i<6;i++){const a=i*Math.PI/3;box(x+.29*Math.cos(a),6.12,z+.29*Math.sin(a),.055,.95,.055,'#80362c');}}
for(let row=0;row<ROWS;row++)for(const side of [-1,1])for(const offset of [24,60]){
 const x=GATE_X+side*4.72,z=-row*STEP_Z-offset;
 grantLampPositions.push({x,z});rect(x,z,.65,.65);
 box(x,.47,z,.65,.6,.65,'#863b32');
 for(let i=0;i<6;i++){const a=i*Math.PI/3;box(x+.29*Math.cos(a),6.12,z+.29*Math.sin(a),.055,.95,.055,'#80362c');}
}
// Instanced decorative details keep all forty lamps inexpensive in VR.
function lampInstances(geometry,mat,y){
 const batch=new T.InstancedMesh(geometry,mat,grantLampPositions.length);
 const obj=new T.Object3D();grantLampPositions.forEach(({x,z},i)=>{obj.position.set(x,y,z);obj.updateMatrix();batch.setMatrixAt(i,obj.matrix);});batch.computeBoundingSphere();scene.add(batch);
}
for(const y of [.82,1.12])lampInstances(new T.CylinderGeometry(.29,.34,.22,10),material('#d6b66d'),y);
lampInstances(new T.CylinderGeometry(.11,.20,4.7,12),material('#278e83'),3.52);
for(const y of [1.47,2.37,3.47,4.57])lampInstances(new T.CylinderGeometry(.18,.18,.12,12),material('#278e83'),y);
const lampSpiral=new T.CatmullRomCurve3(Array.from({length:33},(_,i)=>{const t=i/32;return new T.Vector3(.18*Math.cos(t*4*Math.PI),4.47+t*1.35,.18*Math.sin(t*4*Math.PI));}));
lampInstances(new T.TubeGeometry(lampSpiral,32,.065,6,false),material('#a58a52'),0);
lampInstances(new T.CylinderGeometry(.29,.25,.85,6),gateGlow,6.12);
lampInstances(new T.ConeGeometry(.47,.42,6),material('#80362c'),6.74);
lampInstances(new T.SphereGeometry(.09,8,6),material('#d6b66d'),7);
// Curved ornamental ceramic ridge dragons, modeled with tube geometry.
for(const s of [-1,1]){const x=gx+s*2.8,y=7.55;const curve=new T.CatmullRomCurve3(Array.from({length:21},(_,i)=>{const u=i/20;return new T.Vector3(x-s*u*1.55,y+.22+.32*Math.sin(3*Math.PI*u)+.36*u,gz+.15*Math.sin(4*Math.PI*u))}));mesh(new T.TubeGeometry(curve,24,.12,8,false),'#408568',0,0,0);mesh(new T.SphereGeometry(.19,9,6),'#638955',x-s*1.55,y+.58,gz);mesh(new T.SphereGeometry(.10,8,6),'#d1a15b',x-s*1.73,y+.59,gz);}
// Dragon Gate ornamental details.
for(const [x,y,w,d,rise,edgeCurl] of [[gx,6,10,3.2,1.42,.5],[gx-6,3.85,3.7,2.3,.8,.28],[gx+6,3.85,3.7,2.3,.8,.28]]){
 for(let i=0;i<=Math.ceil(w/.38);i++){const u=-w/2+w*i/Math.ceil(w/.38),curl=edgeCurl*Math.pow(Math.abs(u)/(w/2),5);
 for(let j=0;j<4;j++){const t=j/4,q=(j+1)/4;const h=a=>y+rise*(1-Math.abs(a*2-1))+.22*Math.cos(a*Math.PI*2)+curl+.055;
 const a=new T.Vector3(x+u,h(t),gz+d*(t-.5)),b=new T.Vector3(x+u,h(q),gz+d*(q-.5)),mid=a.clone().add(b).multiplyScalar(.5);
 const rib=mesh(new T.CylinderGeometry(.055,.055,a.distanceTo(b),5),'#195644',mid.x,mid.y,mid.z);rib.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());}
 }
}
for(const dx of GATE_POSTS){
 const y=Math.abs(dx)<5?5.25:3.25;
 for(const side of [-1,1]){box(gx+dx,y,gz+side*.42,.85,.22,.45,'#79533c');box(gx+dx,y+.24,gz+side*.54,1.02,.14,.42,'#27594b');box(gx+dx,y+.36,gz+side*.65,1.12,.10,.36,'#c29a53');}
}
label('天下為公','CHINATOWN',gx,5.55,gz+.85,3.8,.52,0,'#234e43');
label('天下為公','CHINATOWN',gx,5.55,gz-.85,3.8,.52,Math.PI,'#234e43');
for(let r=1;r<ROWS;r+=2){const x=45,z=-r*80-ewRules[r].half-.2;if(placeAsset(imported,'newsstand',scene,x,z,{w:3.2,h:2.4,d:1.15}))rect(x,z,3.2,1.15);}
// The former wall-adjacent Grant lantern poles are replaced by the curbside Chinatown lamps above.
// Batch identical shop sign textures/meshes for VR-friendly rendering.
const signPlane=new T.PlaneGeometry(1,1),signObject=new T.Object3D();
for(const b of signBatches.values()){const m=new T.InstancedMesh(signPlane,b.material,b.placements.length);m.name='city shop sign';b.placements.forEach(([x,y,z,w,h,rotation],i)=>{signObject.position.set(x,y,z);signObject.scale.set(w,h,1);signObject.rotation.set(0,rotation,0);signObject.updateMatrix();m.setMatrixAt(i,signObject.matrix)});m.computeBoundingSphere();scene.add(m);}
let roadWeatherMaterial=null;
const weatherGroundMaterials=[],desktopSurfaceMaterials=[],desktopFacadeMaterials=[];
// Desktop PC graphics: retain the existing WebGL renderer and static batching.
const desktopDetail={value:0};
// Phase 11: only detailed immersive views with frame time to spare.
const vrSurfaceDetail={value:0};
// Six reusable nearby fixtures illuminate the actual pavement and facades at night.
// No extra geometry or shadow maps; distant fixtures retain their existing artwork.
const vrLampBulbs=new T.InstancedMesh(new T.SphereGeometry(.13,8,6),new T.MeshBasicMaterial({color:'#ffdfaf',toneMapped:false}),desktopStreetLampPositions.length);
const bulbPose=new T.Object3D();desktopStreetLampPositions.forEach((p,i)=>{bulbPose.position.set(p.x,p.y,p.z);bulbPose.updateMatrix();vrLampBulbs.setMatrixAt(i,bulbPose.matrix);});vrLampBulbs.computeBoundingSphere();vrLampBulbs.visible=false;scene.add(vrLampBulbs);
for(const {x,z} of grantLampPositions)desktopStreetLampPositions.push({x,z,y:6.12,intensity:220});
const pcStreetLights=Array.from({length:6},()=>new T.PointLight('#ffddae',0,26,2));
let pcLightsActive=0,pcLightRefresh=-Infinity;
function updatePCStreetLighting(count,position,now){
 if(count!==pcLightsActive){
  pcLightsActive=count;pcLightRefresh=-Infinity;
  pcStreetLights.forEach((light,i)=>{if(i<count)scene.add(light);else scene.remove(light);});
 }
 if(!count||now-pcLightRefresh<250)return;
 pcLightRefresh=now;
 const nearest=desktopStreetLampPositions.map(p=>({p,d:(p.x-position.x)**2+(p.z-position.z)**2})).sort((a,b)=>a.d-b.d);
 for(let i=0;i<count;i++){
  const light=pcStreetLights[i],entry=nearest[i];
  if(!entry){light.intensity=0;continue;}
  const {p,d}=entry;light.position.set(p.x,p.y,p.z);
  light.intensity=p.intensity*(1-T.MathUtils.smoothstep(Math.sqrt(d),40,65));
 }
}
const desktopPilotBounds={minX:GATE_X-62,maxX:GATE_X+62,minZ:-(GATE_ROW+1)*STEP_Z-62,maxZ:-GATE_ROW*STEP_Z+62};
const desktopPilotContains=(x,z)=>x>=desktopPilotBounds.minX&&x<=desktopPilotBounds.maxX&&z>=desktopPilotBounds.minZ&&z<=desktopPilotBounds.maxZ;
renderer.shadowMap.type=T.PCFSoftShadowMap;
sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-58,right:58,top:58,bottom:-58,near:1,far:600});
sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.00015;sun.shadow.normalBias=.055;
const gbox=new T.BoxGeometry(1,1,1), o=new T.Object3D();for(const [color,items] of batches){const m=new T.InstancedMesh(gbox,material(color).clone(),items.length);if(color==='#53595a')roadWeatherMaterial=m.material;if(GROUND_COLORS.has(color))weatherGroundMaterials.push(m.material);if(['#53595a','#a7a39b','#a49887'].includes(color))desktopSurfaceMaterials.push({mat:m.material,road:color==='#53595a'});if(palette.includes(color)||color==='#e4e0d5')desktopFacadeMaterials.push(m.material);m.receiveShadow=true;m.castShadow=items.some(([x,y,z,w,h,d])=>desktopPilotContains(x,z)&&y+h/2>.8&&Math.min(w,h,d)>.08);registerWindows(m,color,items);items.forEach(([x,y,z,w,h,d,ry],i)=>{o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,0);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.computeBoundingSphere();scene.add(m);}
storefrontPhotos.build();
const sunOcclusion=createSunOcclusion(T,batches,scene);
// Capture small, solid non-batched scenery before adding moving pedestrians.
const fixedLightObjects=[];
scene.updateMatrixWorld(true);
scene.traverse(o=>{
 if(!o.isMesh||o.isInstancedMesh||[].concat(o.material).every(m=>m.transparent))return;
 if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
 const b=o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
 const w=b.max.x-b.min.x,d=b.max.z-b.min.z;
 if(b.max.y>.35&&b.min.y<.72&&w>.05&&d>.05&&w<8&&d<8)
  fixedLightObjects.push({x:(b.min.x+b.max.x)/2,z:(b.min.z+b.max.z)/2,w,d});
});
// Task 26: retire the original street walkers while preserving the seeded scenery sequence and legacy hoverboard speed.
const retiredPedestrianCount=Math.round(COLS*ROWS*1.5);
let retiredPedestrianSpeedTotal=0;
for(let i=0;i<retiredPedestrianCount;i++){rand();retiredPedestrianSpeedTotal+=.65+rand()*.7;}
const legacyMeanWalkerSpeed=retiredPedestrianSpeedTotal/retiredPedestrianCount;
const outdoorPedestrians=new T.Group();outdoorPedestrians.name='Outdoor pedestrians and sidewalk riders';scene.add(outdoorPedestrians);
const streetWalkers=cityRoster(batches.get(sidewalk));
let streetTime=0,pedestrianTime=0;
advanceStreetWalkers(streetWalkers,streetTime);
let animateStreet;
try{animateStreet=await createStreetAnimation(T,outdoorPedestrians,streetWalkers);}catch(e){console.warn("Using fallback walkers",e);}
let cobaltWalker;
try{cobaltWalker=await createLongWalkerAnimation(T,outdoorPedestrians);}catch(e){console.warn('Blue Boy One asset unavailable; rest of city preserved',e);}
let cyberTrio;
try{cyberTrio=await createCyberTrio(T,outdoorPedestrians,batches.get(sidewalk));}catch(e){console.warn('Task 21 cyber trio unavailable; rest of city preserved',e);}
let futureMen;
try{futureMen=await createFutureMen(T,outdoorPedestrians,batches.get(sidewalk));}catch(e){console.warn('Future Man asset unavailable; rest of city preserved',e);}
let newTask21Characters;
try{newTask21Characters=await createNewCharacters(T,outdoorPedestrians,batches.get(sidewalk));}catch(e){console.warn("New Task 21 character assets unavailable; rest of city preserved",e);}
let cornerCleaners;
try{cornerCleaners=await createCornerCleaners(T,outdoorPedestrians);}catch(e){console.warn('Grant cleaner artwork unavailable; rest of city preserved',e);}
const npcCrowd=createNpcCrowd(T,scene,clerks);
const fallbackStreetCrowd=animateStreet?null:createNpcCrowd(T,outdoorPedestrians,streetWalkers);
// Keep the remaining clerks and 37 independent block-style walkers.
let blockWalkers=null;
try{blockWalkers=await createBlockWalkers(T,outdoorPedestrians);}catch(e){console.warn('Additional block walkers could not load; original city retained',e);}
function car(color,name,wrap){const g=makeAutonomousCar(T,color,name,wrap);scene.add(g);return g;}
const cars=fleetPlan().map(spec=>{const g=car(spec.color,spec.name,spec.wrap),p=trafficPose(spec.route,spec.distance);g.position.set(p.x,0,p.z);g.rotation.y=p.yaw;return {...spec,g};});
// Load failure must never interrupt the existing neighborhood.
const busCycleLights=[];
try{
 for(const spec of [...cityBusFleetPlan(),...articulatedBusFleetPlan()]){
  const g=await (spec.variant==='articulated'?loadArticulatedBus():loadCityBus()),p=trafficPose(spec.route,spec.distance);
  busCycleLights.push(...addBusCycleLights(T,g));
  g.position.set(p.x,0,p.z);g.rotation.y=p.yaw;scene.add(g);cars.push({...spec,g});
 }
}catch(e){console.warn('Task 49 bus unavailable; keeping existing Waymos',e);}
const crossingController=createCrossingController(cars);
 // Collision footprints cover buildings and walls. Low street furniture is
 // taken from the exact authored geometry, excluding roads and flat paving.
 const lightBlockers=[...rects,...fixedLightObjects];
 for(const items of batches.values())for(const [x,y,z,w,h,d,yaw] of items){
  if(y+h/2>.35&&y-h/2<.72&&w<8&&d<8)lightBlockers.push({x,z,w,d,yaw});
 }
 const waymoLights=createWaymoLights(T,scene,renderer,cars,lightBlockers);

 // Passenger-only ride mode. The autonomous route and speed remain untouched.
 // Numbering follows the reference photo looking back from the dashboard.
 const rideSeats=[
  ['Front right', .43,1.43,-.22],
  ['Rear right', .539,1.52,1.01],
  ['Rear center',0,1.52,1.01],
  ['Rear left',-.539,1.52,1.01]
 ];
 let rideSeat=0,busWalk=null;
 function selectRideSeat(e){
  if(!riding || !$('panel').hidden || e.ctrlKey || e.altKey || e.metaKey || e.shiftKey || e.repeat || e.isComposing || e.target.isContentEditable) return false;
  const key=/^(?:Digit|Numpad)([1-4])$/.exec(e.code);
  if(!key || (e.code.startsWith('Numpad') && e.key!==key[1])) return false;
  rideSeat=Number(key[1])-1;busWalk=null;
  e.preventDefault();
  return true;
 }
 let riding=null,exitRequested=false,rideYaw=0,ridePitch=0;
 // Task 13: shared open cabin for passenger mode only. Local -Z points forward.
 const busSeatPanel=document.createElement('div');busSeatPanel.id='busSeats';busSeatPanel.hidden=true;busSeatPanel.setAttribute('aria-label','City bus passenger seats');
 const busSeatButtons=BUS_SEATS.map(([name],i)=>{const b=document.createElement('button');b.textContent=String(i+1);b.title=name;b.setAttribute('aria-label','Seat '+(i+1)+' '+name);b.onclick=()=>{if(riding?.kind==='bus'){rideSeat=i;busWalk=null;}};busSeatPanel.append(b);return b;});
 document.body.append(busSeatPanel);
 const rideCabin=new T.Group();scene.add(rideCabin);rideCabin.visible=false;
 const waymoTV=createWaymoTV(T,rideCabin,renderer);
 {
  const finish=color=>new T.MeshStandardMaterial({color,roughness:.76});
  const shell=finish('#242c36'),cloth=finish('#969da4'),pad=finish('#616b77'),
   trim=finish('#d4d2c9'),rubber=finish('#151921'),release=finish('#dc4539');
  const glass=new T.MeshBasicMaterial({color:'#abe1ec'});
  const shapes=new Map();
  // Project subdivided edges onto a rounded core, sharing geometry across seats.
  function part(name,mat,w,h,d,x,y,z,r=.02,tilt=0){
   r=Math.min(w/2,h/2,d/2,r);
   const key=[w,h,d,r].join('/');
   if(!shapes.has(key)){
    const g=new T.BoxGeometry(w,h,d,7,7,7);
    const {position:p,normal:n}=g.attributes;
    const v=new T.Vector3(),core=new T.Vector3(),half=new T.Vector3(w,h,d).multiplyScalar(.5).addScalar(-r);
    const low=half.clone().negate();
    for(let i=0;i<p.count;i++){
     v.fromBufferAttribute(p,i);
     for(const axis of ['x','y','z']){
      const t=v[axis],a=half[axis];
      v[axis]=Math.sign(t)*(a+r*Math.max(0,(Math.abs(t)/(a+r)*7-1)/6));
     }
     core.copy(v).clamp(low,half);
     v.sub(core).normalize();
     n.setXYZ(i,v.x,v.y,v.z);
     core.addScaledVector(v,r);
     p.setXYZ(i,core.x,core.y,core.z);
    }
    shapes.set(key,g);
   }
   const m=new T.Mesh(shapes.get(key),mat);
   m.name=name;m.position.set(x,y,z);m.rotation.x=tilt;rideCabin.add(m);return m;
  }
  function display(i,x,y,z,w){
   part('Display bezel',rubber,w,.56*w,.032,x,y,z,.015);
   waymoTV.register(i,x,y,z,w,.56*w,.032);
  }
  part('Footwell',rubber,1.86,.12,3.2,0,.39,.15);
  part('Dash',shell,1.84,.60,.64,0,.74,-1.13,.085);
  part('Dash inlay',trim,1.74,.065,.12,0,.97,-.829);
  part('Dash cap',pad,1.84,.10,.62,0,1.055,-1.11,.046);
  part('Display mount',shell,.13,.18,.07,0,1.04,-.765);
  display(0,0,1.13,-.716,.375);
  part('Rear deck',shell,1.83,.62,.31,0,.74,1.54,.06);
  part('Center console',shell,.222,.29,.96,0,.583,-.28,.04);
  part('Console lid',pad,.216,.058,.41,0,.748,.018,.026);
  part('Console tray',rubber,.174,.014,.39,0,.731,-.425,.006);
  part('Bench base',shell,1.65,.19,.69,0,.535,1.075,.065);
  for(const s of [-1,1]){
   part('Door',shell,.14,.59,2.64,s*.896,.74,.285,.058);
   part('Door insert',cloth,.055,.23,2.39,s*.832,.815,.285,.027);
   part('Door rail',pad,.16,.086,2.65,s*.89,1.024,.285,.042);
   part('Satin piping',trim,.018,.018,2.46,s*.814,.959,.285);
   for(const z of [-.22,.91])part('Armrest',shell,.115,.065,.52,s*.788,.80,z,.032);
   const x=s*.43;
   part('Seat base',shell,.59,.16,.59,x,.52,-.006,.055);
   part('Front cushion',cloth,.61,.16,.66,x,.665,-.04,.073);
   part('Seat shell',shell,.60,.56,.135,x,.939,.294,.065,-.14);
   part('Seat pad',cloth,.56,.51,.135,x,.96,.222,.065,-.14);
   part('Headrest',cloth,.302,.249,.155,x,1.303,.344,.071,-.09);
   display(s<0?1:2,x,1.013,.382,.337);
  }
  for(const s of [-1,0,1]){
   const x=s*.539;
   part('Rear cushion',cloth,.536,.148,.647,x,.669,1.046,.061);
   part('Rear backrest',pad,.537,.565,.174,x,.976,1.324,.07,-.12);
   part('Upholstered insert',cloth,.397,.444,.078,x,.973,1.249,.037,-.12);
   part('Headrest',pad,.292,s?.224:.161,.149,x,s?1.337:1.303,1.369,.064);
   if(s){
    part('Buckle',rubber,.06,.066,.061,s*.30,.746,1.167);
    part('Release',release,.041,.011,.033,s*.30,.78,1.167);
   }
  }
 }
 // Use the passenger cabin as the sole source of visible seat and dash details.
 // One low-detail batch per exterior, with no duplicate players or video textures.
 {
  const visibleParts=rideCabin.children.filter(m=>['Headrest','Seat shell','Seat pad','Rear backrest','Upholstered insert','Display bezel','Dash cap','Dash','Display mount','Seat base','Front cushion','Bench base','Rear cushion','Footwell','Rear deck','Door','Door insert','Center console','Console lid','Console tray'].includes(m.name)||/^Waymo TV Screen [123]$/.test(m.name));
  const unit=new T.BoxGeometry(1,1,1,3,3,3),positions=unit.attributes.position;
  const v=new T.Vector3(),core=new T.Vector3();
  for(let i=0;i<positions.count;i++){
   v.fromBufferAttribute(positions,i);core.copy(v).clampScalar(-.32,.32);
   v.sub(core).setLength(.18).add(core);positions.setXYZ(i,v.x,v.y,v.z);
  }
  unit.computeVertexNormals();
  const finish=new T.MeshStandardMaterial({roughness:.76,emissive:0x10141a});
  for(const {g,kind} of cars){
   if(kind==='bus'||!g.getObjectByName('Panoramic glazing'))continue;
   const details=new T.InstancedMesh(unit,finish,visibleParts.length);
   details.name='Passenger cabin through glass';
   visibleParts.forEach((m,i)=>{
    const {width,height,depth}=m.geometry.parameters;
    const size=new T.Vector3(width,height,depth),center=m.position.clone();
    // Reflective display faces outside. Playback stays in the occupied cabin.
    const screen=m.name.startsWith('Waymo TV Screen ');
    if(screen)size.z=.003;
    // Fit the curved glass at the rear and the low hood at the front.
    if(m.name==='Dash cap'){size.set(1.59,height,.35);center.z=-.966;center.y=1.018;}
    if(m.name==='Dash'){size.set(1.58,.58,.39);center.z=-.985;center.y=.72;}
    if(m.name==='Door'||m.name==='Door insert'){size.x*=.7;center.x*=.933;size.z=2.62;}
    if(m.name==='Footwell')size.x=1.65;
    if(m.name==='Rear deck'){size.y=.69;center.y=.773;center.z=1.64;}
    if(center.z>1.1&&m.name!=='Rear deck'){center.x*=.92;center.z-=.14;size.x*=.91;}
    details.setMatrixAt(i,new T.Matrix4().compose(center,m.quaternion,size));
    details.setColorAt(i,screen?new T.Color(0x548697):m.material.color);
   });
   g.add(details);
  }
 }
 function busSidewalkClear(p){
  return p.x>=bounds.minX&&p.x<=bounds.maxX&&p.z>=bounds.minZ&&p.z<=bounds.maxZ&&!inRoad(p,.65)&&!blocked(p.x,p.z,rects,.48)&&cars.every(q=>!carHitsPerson(q.pose??{x:q.g.position.x,z:q.g.position.z,yaw:q.g.rotation.y,halfLength:q.halfLength,halfWidth:q.halfWidth},p,.25));
 }
 function nearestRideCar(){let closest=null,dist=7.6;for(const c of cars){
  const d=c.kind==='bus'?busBoardDistance(c,pos,busSidewalkClear):Math.hypot(c.g.position.x-pos.x,c.g.position.z-pos.z);if(d<dist){closest=c;dist=d;}}return closest;}
 function pickRideExit(c){
  if(c.kind==='bus'){
   if(c.warpRemaining>0||c.warpTargetDistance!=null)return;
   for(const localZ of busAtTerminal(c)?[busWalk?.z??0,0]:[busWalk?.z??0])for(const offset of [4.2,5.2,6.2,7.2]){
    const p=busDoorCurbPoint(c.pose,offset,localZ);
    if(busSidewalkClear(p))return p;
   }
   return;
  }
  const {x,z}=c.g.position,opts=[];
  const ci=clamp(Math.round(x/STEP_X),0,COLS),ri=clamp(Math.round(-z/STEP_Z),0,ROWS);
  const nearNS=Math.abs(x-ci*STEP_X)<=nsRules[ci].half+1;
  const nearEW=Math.abs(z+ri*STEP_Z)<=ewRules[ri].half+1;
  const nearCommercial=x>=commercial.westCol*STEP_X&&x<=commercial.eastCol*STEP_X&&Math.abs(z+commercial.row*STEP_Z)<=commercial.half+1;
  const alley=alleyAtPosition(x,z,1);if(alley&&!nearEW)for(const s of [-1,1])for(const offset of [1.9,2.8,3.5])opts.push({x:alley.x+s*(alley.half+offset),z});
  if(nearNS&&!nearEW&&!nearCommercial)for(const s of [-1,1])for(const offset of [1.9,2.8,3.5])opts.push({x:ci*STEP_X+s*(nsRules[ci].half+offset),z});
  if((nearEW||nearCommercial)&&!nearNS){const row=nearCommercial?commercial.row:ri,half=nearCommercial?commercial.half:ewRules[ri].half;for(const s of [-1,1])for(const offset of [1.9,2.8,3.5])opts.push({x,z:-row*STEP_Z+s*(half+offset)});}
  return opts.filter(p=>p.x>=bounds.minX&&p.x<=bounds.maxX&&p.z>=bounds.minZ&&p.z<=bounds.maxZ&&!blocked(p.x,p.z,rects,.48)&&cars.every(q=>Math.hypot(q.g.position.x-p.x,q.g.position.z-p.z)>2.35)).sort((a,b)=>Math.hypot(a.x-x,a.z-z)-Math.hypot(b.x-x,b.z-z))[0];
 }
 function rideAction(){
  if(exitFloorMode())return false;
  if(!started||mode==='orbit'||renderer.xr.isPresenting||!$('panel').hidden)return false;
  if(riding){if(riding.kind==='bus'&&busWalk&&!busNearDoor(riding,busWalk)&&!exitRequested)return true;exitRequested=!exitRequested;return true;}
  const c=nearestRideCar();if(!c)return false;
  riding=c;rideSeat=0;busWalk=null;exitRequested=false;rideYaw=ridePitch=0;pressed.clear();touch.clear();mode='first';setView();player.visible=false;if(c.kind==='bus'){rideCabin.visible=false;c.g.visible=true;}else{rideCabin.visible=true;c.g.visible=false;}busSeatPanel.hidden=c.kind!=='bus';vrBtn.disabled=true;
  if(matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.();
  return true;
 }
 function updateRide(dt){
  const c=riding;pos.copy(c.g.position);rideCabin.position.copy(c.g.position);rideCabin.rotation.y=c.g.rotation.y;
  if(c.kind==='bus'&&busAtTerminal(c))exitRequested=true;
   if(exitRequested){const p=pickRideExit(c);if(p){c.g.visible=true;rideCabin.visible=false;busSeatPanel.hidden=true;riding=null;busWalk=null;exitRequested=false;pos.set(p.x,0,p.z);yaw=c.g.rotation.y;pitch=0;pressed.clear();touch.clear();mode='first';setView();updateVRButton();return;}}
  const a=c.g.rotation.y+rideYaw;
  const isBus=c.kind==='bus';
  const [seatLabel,sx,sy,sz]=(isBus?(c.variant==='articulated'?ARTICULATED_BUS_SEATS:BUS_SEATS):rideSeats)[rideSeat];
  if(isBus&&$('panel').hidden&&!exitRequested){const forward=Number(active('forward'))-Number(active('back')),side=Number(active('right'))-Number(active('left'));if(forward||side){if(!busWalk)busWalk=moveBusPassenger(c,{x:0,z:sz});busWalk=moveBusPassenger(c,busWalk,{forward,side,yaw:rideYaw,run:active('run'),dt});}}
  busSeatPanel.hidden=!isBus||!$('panel').hidden;
  if(isBus)busSeatButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(!busWalk&&i===rideSeat)));
  const seat=new T.Vector3(busWalk?.x??sx,busWalk?.y??sy,busWalk?.z??sz).applyAxisAngle(new T.Vector3(0,1,0),c.g.rotation.y).add(c.g.position);
  const forward=new T.Vector3(-Math.sin(a)*Math.cos(ridePitch),Math.sin(ridePitch),-Math.cos(a)*Math.cos(ridePitch));
  camera.position.copy(seat);camera.lookAt(seat.clone().add(forward));player.visible=false;
  $('prompt').hidden=false;$('prompt').textContent=exitRequested?(isBus?'Waiting for a clear bus curb':'Waiting for a clear sidewalk')+' · '+keyName(keys.interact)+' to cancel':isBus?(busWalk?(busNearDoor(c,busWalk)?keyName(keys.interact)+' · Exit bus':'Walk along aisle to a door'):'Seat '+(rideSeat+1)+' · '+seatLabel+' · WASD stand and walk')+' · 1–4 Seats':'Seat '+(rideSeat+1)+' · '+seatLabel+' · Click dashboard TV / Mirror · 1–4 Switch seats · '+keyName(keys.interact)+' Exit '+c.name;
 }

const player=person('#4f7b77');scene.add(player);
let floorRobotRear=null;
loadFloorRobotRear(T).then(sprite=>{floorRobotRear=sprite;}).catch(error=>console.warn('Floor robot rear image unavailable; using original 3D fallback',error));
const avatarView=createAvatarView(T,scene,outdoorPedestrians,()=>blockWalkers?.createBlueAvatar(),()=>floorRobotRear);
let selectedAvatar=DEFAULT_AVATAR_ID;
try{const saved=Number(localStorage.getItem('ct-player-avatar'));if(validAvatar(saved))selectedAvatar=saved;}catch{}
avatarView.select(selectedAvatar);
let playerStance='stand',jumpTime=JUMP_DURATION;
function setPlayerStance(stance){
 playerStance=stance;applyPlayerPose(player,stance);
 if(stance==='prone'){near=null;$('prompt').hidden=true;if(parkChessActive)leaveParkChess();chessHold=null;mode='third';setView();}
}
function exitFloorMode(){if(playerStance!=='prone')return false;setPlayerStance('stand');return true;}
function playerFloor(){const y=floorForPlayer(pos.x,pos.z,batches.get(sidewalk)||[],park,gardenLift(pos.x,pos.z),CARPET_OFFSET,CARPET_SPAN);return inPyramidPark(pos.x,pos.z)?Math.max(y,pyramidPark.ground):y;}
function playerStanceKey(code){
 if(!started||mode==='orbit'||riding||xrBusy||renderer.xr.isPresenting)return false;
 if(!RESERVED_PLAYER_KEYS.includes(code))return false;
 if(jumpTime<JUMP_DURATION)return true;
 if(code==='Space'){setPlayerStance('stand');jumpTime=0;}else setPlayerStance(STANCE_KEYS[code]);
 return true;
}
const pos=new T.Vector3(SPAWN_X,0,SPAWN_Z);const cityCenter=new T.Vector3(CITY_WIDTH/2,0,-CITY_DEPTH/2);function fitOrbit(){const v=T.MathUtils.degToRad(camera.fov/2),h=Math.atan(Math.tan(v)*camera.aspect),radius=Math.hypot(CITY_WIDTH/2+30,CITY_DEPTH/2+35,32);return radius/(Math.sin(Math.min(v,h))*Math.hypot(1,.76))*1.04;}let yaw=0,pitch=0,mode='orbit',night=false,started=false,orbitAngle=.34,orbitZoom=fitOrbit(),orbitCenter=cityCenter.clone(),near=null;
const xrRig=new T.Group();scene.add(xrRig);
// The renderer's XR camera uses tracking-space coordinates before rendering. A rig child
// gives local weather an accurate world-space head position, including locomotion and rides.
const xrWeatherAnchor=new T.Object3D();xrRig.add(xrWeatherAnchor);const xrControllers=[];let xrTurning=false,xrBusy=false;
 // Optional VR gaze reference: small, dim, non-interactive, stereo world-space dot.
 const XR_DOT_KEY='ct-vr-center-dot',XR_DOT_DISTANCE=5,XR_DOT_RADIUS=.005;
 let xrDotEnabled=false;try{xrDotEnabled=localStorage.getItem(XR_DOT_KEY)==='1';}catch{}
 const xrDot=new T.Mesh(new T.CircleGeometry(XR_DOT_RADIUS,16),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.32,depthTest:false,depthWrite:false,toneMapped:false,fog:false}));
 xrDot.visible=false;xrDot.raycast=()=>{};xrDot.frustumCulled=false;xrDot.renderOrder=850;xrRig.add(xrDot);
 const xrDotForward=new T.Vector3();
 function setXRDot(enabled){xrDotEnabled=Boolean(enabled);if(!xrDotEnabled)xrDot.visible=false;try{localStorage.setItem(XR_DOT_KEY,xrDotEnabled?'1':'0');}catch{}}
 function updateXRDot(pose){
  xrDot.visible=xrDotEnabled&&Boolean(pose);
  if(!xrDot.visible)return;
  const h=pose.transform.position,q=pose.transform.orientation;
  xrDot.quaternion.set(q.x,q.y,q.z,q.w);
  xrDotForward.set(0,0,-1).applyQuaternion(xrDot.quaternion);
  xrDot.position.set(h.x,h.y,h.z).addScaledVector(xrDotForward,XR_DOT_DISTANCE);
 }

// Phase 5: reliable interaction on A until an actual B binding is verified.
const INDEX_CONTROLLER_BINDING=Object.freeze({aIndex:4,bIndex:5,preferB:false,primaryHand:'right',secondaryAction:'run',runMultiplier:1.9});
const xrVerifiedB=INDEX_CONTROLLER_BINDING.bIndex,xrPreferB=INDEX_CONTROLLER_BINDING.preferB;
let xrFaceHeld={a:false,b:false},xrJumpTime=JUMP_DURATION,xrRideState=null,xrInfo=null;
function indexCompatible(source){
 const profiles=source?.profiles||[];
 return profiles.includes('valve-index')||profiles.length>0&&profiles.every(p=>p.startsWith('generic-'))&&profiles.includes('generic-trigger-squeeze-touchpad-thumbstick');
}
function indexRunHeld(sources){
 return INDEX_CONTROLLER_BINDING.secondaryAction==='run'&&sources.some(s=>indexCompatible(s)&&s.handedness==='left'&&s.gamepad?.mapping==='xr-standard'&&(s.gamepad.buttons[0]?.pressed||s.gamepad.buttons[0]?.value>=.5));
}
function indexFaceEdges(sources,held,verifiedB,preferB){
 const pads=sources.filter(s=>indexCompatible(s)&&s.gamepad?.mapping==='xr-standard').map(s=>s.gamepad);
 const a=pads.some(p=>Boolean(p.buttons[INDEX_CONTROLLER_BINDING.aIndex]?.pressed)),b=verifiedB!==null&&pads.some(p=>Boolean(p.buttons[verifiedB]?.pressed));
 const ae=a&&!held.a,be=b&&!held.b;
 const useB=preferB&&pads.some(p=>p.buttons[verifiedB]!=null);
 return {held:{a,b},interact:useB?be:ae,jump:useB?ae:be};
}
function closeXRInfo(){if(xrInfo)xrInfo.visible=false;}
function showXRInfo(title,body,pose){
 if(!xrInfo){
  const cv=document.createElement('canvas');cv.width=768;cv.height=432;
  const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace;
  const material=new T.SpriteMaterial({map:tex,depthTest:false,depthWrite:false,toneMapped:false});
  xrInfo=new T.Sprite(material);xrInfo.scale.set(1.55,.872,1);xrInfo.renderOrder=900;xrInfo.userData.canvas=cv;scene.add(xrInfo);
 }
 const cv=xrInfo.userData.canvas,c=cv.getContext('2d');c.fillStyle='#13252b';c.fillRect(0,0,768,432);c.strokeStyle='#d7be83';c.lineWidth=5;c.strokeRect(4,4,760,424);
 c.fillStyle='#fff4d8';c.font='bold 38px sans-serif';c.fillText(String(title),30,55,708);
 c.fillStyle='#eef4f1';c.font='26px sans-serif';let y=103;
 for(const para of String(body).split('\n')){
  let line='';for(const word of para.split(/\s+/)){const next=line?line+' '+word:word;if(c.measureText(next).width>700&&line){if(y>345)break;c.fillText(line,30,y);y+=34;line=word;}else line=next;}
  if(y<=345){c.fillText(line,30,y,708);y+=34;}if(y>345)break;
 }
 c.font='22px sans-serif';c.fillText('Interact or right trigger to close',30,400);
 const h=pose.transform.position,q=pose.transform.orientation,axis=new T.Vector3(0,1,0);
 const origin=new T.Vector3(h.x,h.y,h.z).applyAxisAngle(axis,xrRig.rotation.y).add(xrRig.position);
 const forward=new T.Vector3(0,0,-1).applyQuaternion(new T.Quaternion(q.x,q.y,q.z,q.w)).applyAxisAngle(axis,xrRig.rotation.y);
 xrInfo.position.copy(origin).addScaledVector(forward,2.1);xrInfo.material.map.needsUpdate=true;xrInfo.visible=true;
}
function xrFinishRide(p,head){
 if(!xrRideState)return;
 const c=riding,old=xrRideState;riding=null;xrRideState=null;exitRequested=false;busWalk=null;rideCabin.visible=false;if(c)c.g.visible=true;
 const dest=p||old.returnPoint;const a=c?.g.rotation.y??old.yaw;xrRig.rotation.set(0,a,0);
 const offset=head?new T.Vector3(head.x,0,head.z).applyAxisAngle(new T.Vector3(0,1,0),a):new T.Vector3();
 xrRig.position.set(dest.x-offset.x,gardenXRBase+gardenLift(dest.x,dest.z),dest.z-offset.z);pos.set(dest.x,0,dest.z);xrJumpTime=JUMP_DURATION;
}
function xrInteract(pose){
 if(xrInfo?.visible){closeXRInfo();return;}
 if(xrRideState){exitRequested=!exitRequested;return;}
 const h=pose.transform.position,offset=new T.Vector3(h.x,0,h.z).applyAxisAngle(new T.Vector3(0,1,0),xrRig.rotation.y);
 const saved=pos.clone();pos.x=xrRig.position.x+offset.x;pos.z=xrRig.position.z+offset.z;
 const target=nearParkChess()?parkVRChess:chessMenuAvailable()?marketChess:realLocations.find(p=>Math.hypot(pos.x-p.entry.x,pos.z-p.entry.z)<4.5||Math.hypot(pos.x-p.x,pos.z-(p.z-15))<6)||shops.find(s=>Math.hypot(pos.x-s.entry.x,pos.z-s.entry.z)<3.6||Math.hypot(pos.x-s.counter.x,pos.z-s.counter.z)<4);
 const car=nearestRideCar();
 if(car&&(!target||(target!==parkVRChess&&target!==marketChess&&car.kind==='bus'))){
  xrRideState={returnPoint:{x:pos.x,z:pos.z},yaw:xrRig.rotation.y,head:new T.Vector3(h.x,h.y,h.z)};
  riding=car;rideSeat=0;busWalk=null;exitRequested=false;rideYaw=ridePitch=0;xrJumpTime=JUMP_DURATION;rideCabin.visible=car.kind!=='bus';car.g.visible=car.kind==='bus';
 }else if(target===parkVRChess&&target){showXRInfo('Park chess','Point the right controller at a piece and use its trigger to select or move it.',pose);}
 else if(target===marketChess&&target){showXRInfo('Market chess','Use the right trigger to select a piece in an active game.',pose);}
 else if(target){showXRInfo(target.name,[target.address,target.category,target.description,target.han,target.greeting,...(Array.isArray(target.items)?target.items:[])].filter(Boolean).join('\n'),pose);}
 // Phase 6: pressing interact in empty space has no effect.
 if(!xrRideState)pos.copy(saved);
}
// Phase 6: seated right-stick look, independent of the moving vehicle heading.
function xrPassengerLook(yaw,pitch,axes,dt){
 const elapsed=Math.max(0,Math.min(.1,Number.isFinite(dt)?dt:0));
 return {yaw:(yaw-axes.x*1.25*elapsed)%(2*Math.PI),pitch:Math.max(-1.15,Math.min(1.15,pitch-axes.y*1.0*elapsed))};
}
// Phase 7: share desktop bus aisle and door limits with VR locomotion.
function xrBusWalk(bus,walk,seatZ,axes,heading,run,dt){
 if(!axes.x&&!axes.y)return walk;
 const {steps,step}=movementFrame(dt);
 if(!step)return walk;
 let next=walk||moveBusPassenger(bus,{x:0,z:seatZ});
 for(let i=0;i<steps;i++)next=moveBusPassenger(bus,next,{forward:-axes.y,side:axes.x,yaw:heading,run,dt:step});
 return next;
}
function updateXRPassenger(pose,sources,dt){
 const c=riding;if(!c||!xrRideState)return;
 if(c.kind==='bus'&&busAtTerminal(c))exitRequested=true;
 if(exitRequested){const p=pickRideExit(c);if(p){xrFinishRide(p,pose.transform.position);return;}}
 const a=c.g.rotation.y,axis=new T.Vector3(0,1,0),isBus=c.kind==='bus';
 const [,sx,sy,sz]=(isBus?(c.variant==='articulated'?ARTICULATED_BUS_SEATS:BUS_SEATS):rideSeats)[rideSeat];
 const right=sources.find(s=>s.handedness==='right');
 const look=xrPassengerLook(rideYaw,ridePitch,stickAxes(right?.gamepad?.axes||[]),dt);rideYaw=look.yaw;ridePitch=look.pitch;
 xrRig.rotation.set(ridePitch,a+rideYaw,0,'YXZ');
 if(isBus&&!exitRequested){
  const left=sources.find(s=>s.handedness==='left'),move=stickAxes(left?.gamepad?.axes||[]);
  const q=pose.transform.orientation,forward=new T.Vector3(0,0,-1).applyQuaternion(new T.Quaternion(q.x,q.y,q.z,q.w)).applyQuaternion(xrRig.quaternion).applyAxisAngle(axis,-a);
  const heading=Math.hypot(forward.x,forward.z)>.001?Math.atan2(-forward.x,-forward.z):rideYaw;
  busWalk=xrBusWalk(c,busWalk,sz,move,heading,indexRunHeld(sources),dt);
 }
 const seat=new T.Vector3(isBus?(busWalk?.x??sx):sx,isBus?(busWalk?.y??sy):sy,isBus?(busWalk?.z??sz):sz).applyAxisAngle(axis,a).add(c.g.position);
 // Keep the tracked head pivot at the seat while preserving physical head motion and orientation.
 const h=pose.transform.position,head=new T.Vector3(h.x,h.y,h.z);
 const physicalOffset=head.clone().sub(xrRideState.head).applyAxisAngle(axis,a);
 xrRig.position.copy(seat).add(physicalOffset).sub(head.applyQuaternion(xrRig.quaternion));
 pos.copy(c.g.position);rideCabin.position.copy(c.g.position);rideCabin.rotation.y=a;
}
function xrSecondaryClick(){closeXRInfo();chessHold=null;if(parkChessHold){parkChessHold=null;parkVRChess?.cancelHeld();}marketChess?.game?.clearSelection?.();renderer.domElement.dispatchEvent(new MouseEvent('contextmenu',{button:2,bubbles:true,cancelable:true}));}

for(let i=0;i<2;i++){const controller=renderer.xr.getController(i),grip=renderer.xr.getControllerGrip(i);const handle=new T.Mesh(new T.CapsuleGeometry(.032,.11,4,8),new T.MeshStandardMaterial({color:'#43565a'}));handle.rotation.x=Math.PI/2;grip.add(handle);xrRig.add(controller,grip);xrControllers.push(controller);}
const vrBtn=$('vr');
let vrState='check-failed',probeGeneration=0,vrFailure='',vrEntered=false;
const vrEnvironment=()=>({xr:navigator.xr,secure:window.isSecureContext,allowed:(document.permissionsPolicy||document.featurePolicy)?.allowsFeature?.('xr-spatial-tracking')!==false});
function showVRHelp(message){
 const wrap=el('div');wrap.append(el('h2','Connect VR'),el('p',message),el('p','Valve / SteamVR: start SteamVR, confirm your headset and controllers are ready, and set SteamVR as your active OpenXR runtime in SteamVR Settings. Then open Chinatown directly in a WebXR-capable browser and retry.'));
 const direct=el('a','Open Chinatown in a new tab');direct.href=location.href;direct.target='_blank';direct.rel='noopener';wrap.append(direct);
 const sample=el('a','Test headset independently (WebXR)');sample.href='https://immersive-web.github.io/webxr-samples/vr-barebones.html';sample.target='_blank';sample.rel='noopener';wrap.append(el('p','If the independent headset test also cannot enter VR, the browser or SteamVR runtime must be fixed before a web game can connect.'),sample);
 const retry=el('button','Retry Enter VR');retry.onclick=()=>{closePanel();vrBtn.click();};wrap.append(retry);showPanel(wrap);
}
function updateVRButton(){
 vrBtn.disabled=xrBusy||!!riding;
 vrBtn.textContent=renderer.xr.isPresenting?'Exit VR':xrBusy?'Connecting VR…':vrState==='ready'?'Enter VR':'VR / Retry';
 vrBtn.title=renderer.xr.isPresenting?'Leave immersive VR':vrMessage(vrState);
}
async function checkVR(){
 const g=++probeGeneration, result=await probeVR(vrEnvironment());
 if(g!==probeGeneration||xrBusy||renderer.xr.isPresenting)return;
 vrState=result;updateVRButton();
}
let vrProfile=preferredVRProfile(navigator.userAgent);
let activeVRQuality=vrRenderQuality(location.search);
const vrTextureClarity=createVRTextureClarity(T),vrSharpMaps=createVRSharpMaps(T),vrFrameGovernor=createVRFrameGovernor();let nextVRTextureScan=0;
vrBtn.onclick=async()=>{
 if(exitFloorMode()||xrBusy||riding)return;
 const existing=renderer.xr.getSession();
 if(existing){try{await existing.end();}catch(e){showVRHelp(vrError(e));}return;}
 const env=vrEnvironment(),state=xrEnvironment(env);
 if(state!=='available'){vrState=state;updateVRButton();showVRHelp(vrMessage(state));return;}
 xrBusy=true;vrFailure='';++probeGeneration;updateVRButton();
 let session,stage='session request';const previous={mode,started,yaw,pitch};
 try{
  // The request happens immediately in the click handler, preserving user activation.
  // Use a basic session first on Windows; switch profiles only on a fresh
  // user click after a rejected request, preserving transient activation.
  session=await requestVR(env.xr,vrProfile);
  stage='graphics context';await prepareXRGraphics(renderer.getContext());
  // Match Cyber Chess: establish the headset render layer before requesting floor tracking.
  renderer.xr.setReferenceSpaceType('local');
  // Set before entering a session; never resize an active headset framebuffer.
  activeVRQuality=vrRenderQuality(location.search);
  vrFrameGovernor.reset();
  applyVRRenderQuality(renderer.xr,activeVRQuality);
  document.exitPointerLock?.();closePanel();pressed.clear();touch.clear();
  started=true;mode='first';$('intro').hidden=true;setView();player.visible=false;
  xrRig.position.set(pos.x,1.67,pos.z);xrRig.rotation.set(0,yaw,0);xrRig.add(camera);camera.position.set(0,0,0);camera.quaternion.identity();xrTurning=false;xrFaceHeld={a:false,b:false};xrJumpTime=JUMP_DURATION;closeXRInfo();
  stage='headset render layer';await renderer.xr.setSession(session);
  nextVRTextureScan=0;
  stage='reference space';
  let floor;
  try{floor=await session.requestReferenceSpace('local-floor');}catch{}
  if(floor){renderer.xr.setReferenceSpace(floor);xrRig.position.y=gardenXRBase=0;}
  else{xrRig.position.y=gardenXRBase=1.67;}
  if(renderer.xr.getSession()!==session)throw new Error('Headset session ended during initialization');
  vrEntered=true;vrState='ready';$('status').textContent='VR · Left stick walk · Right stick turn · Index controls';
 }catch(e){
  if(session)await session.end().catch(()=>{});
  vrEntered=false;scene.add(camera);camera.position.set(pos.x,1.67,pos.z);mode=previous.mode;started=previous.started;yaw=previous.yaw;pitch=previous.pitch;$('intro').hidden=started;setView();
  const rejectedProfile=vrProfile;
  const unsupported=stage==='session request'&&e?.name==='NotSupportedError';
  if(unsupported)vrProfile=alternateVRProfile(vrProfile);
  vrFailure=vrError(e,stage)+(stage==='session request'?' Attempted: '+profileLabel(rejectedProfile)+'.':'')+(stage==='session request'&&e?.message?' Browser detail: '+e.message:'')+(unsupported?' Retry Enter VR to try a '+profileLabel(vrProfile)+'.':'');console.warn('Chinatown VR:',stage,e);$('status').textContent=vrFailure;showVRHelp(vrFailure);
 }finally{xrBusy=false;updateVRButton();if(!renderer.xr.isPresenting)checkVR();}
};
renderer.xr.addEventListener('sessionend',()=>{
 xrDot.visible=false;
 vrTextureClarity.restore();vrSharpMaps.restore();vrFrameGovernor.reset();vrLampBulbs.visible=false;
 if(xrRideState)xrFinishRide(riding&&pickRideExit(riding));closeXRInfo();xrFaceHeld={a:false,b:false};xrJumpTime=JUMP_DURATION;
 if(vrEntered){pos.x=xrRig.position.x;pos.z=xrRig.position.z;yaw=xrRig.rotation.y;mode='first';}
 vrEntered=false;scene.add(camera);camera.position.set(pos.x,1.67,pos.z);setView();updateVRButton();checkVR();
});
navigator.xr?.addEventListener?.('devicechange',checkVR);
window.addEventListener('focus',checkVR);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkVR();});
setInterval(()=>{if(!document.hidden&&!xrBusy&&!renderer.xr.isPresenting&&vrState!=='ready')checkVR();},3000);
updateVRButton();checkVR();
function updateXR(dt,frame){const session=renderer.xr.getSession(),ref=renderer.xr.getReferenceSpace();if(!session||!ref||!frame)return;const pose=frame.getViewerPose(ref);updateXRDot(pose);if(!pose)return;const headPosition=pose.transform.position;xrWeatherAnchor.position.set(headPosition.x,headPosition.y,headPosition.z);const sources=Array.from(session.inputSources).filter(s=>s.gamepad);const face=indexFaceEdges(sources,xrFaceHeld,xrVerifiedB,xrPreferB);xrFaceHeld=face.held;if(face.interact)xrInteract(pose);if(xrRideState){updateXRPassenger(pose,sources,dt);return;}if(face.jump&&xrJumpTime>=JUMP_DURATION&&!xrInfo?.visible)xrJumpTime=0;const left=sources.find(s=>s.handedness==='left')||sources[0],right=sources.find(s=>s.handedness==='right'&&s!==left);const move=stickAxes(left?.gamepad?.axes||[]),turn=stickAxes(right?.gamepad?.axes||[]);const dir=snapDirection(turn.x,xrTurning);xrTurning=dir!==0||Math.abs(turn.x)>.35&&xrTurning;const head=pose.transform.position;const before=new T.Vector3(head.x,0,head.z).applyAxisAngle(new T.Vector3(0,1,0),xrRig.rotation.y);if(dir){xrRig.rotation.y-=dir*Math.PI/6;const after=new T.Vector3(head.x,0,head.z).applyAxisAngle(new T.Vector3(0,1,0),xrRig.rotation.y);xrRig.position.add(before.sub(after));}
const orient=pose.transform.orientation,forward=new T.Vector3(0,0,-1).applyQuaternion(new T.Quaternion(orient.x,orient.y,orient.z,orient.w));const heading=Math.atan2(-forward.x,-forward.z)+xrRig.rotation.y,{steps,step}=movementFrame(dt),delta=moveDelta(move.x,move.y,heading,step);if(indexRunHeld(sources)){delta.x*=INDEX_CONTROLLER_BINDING.runMultiplier;delta.z*=INDEX_CONTROLLER_BINDING.runMultiplier;}const offset=new T.Vector3(head.x,0,head.z).applyAxisAngle(new T.Vector3(0,1,0),xrRig.rotation.y);
 // Compensate for slow headset frames in small collision-safe increments.
 for(let n=0;n<steps;n++){const wx=xrRig.position.x+offset.x,wz=xrRig.position.z+offset.z;const nx=clamp(wx+delta.x,bounds.minX,bounds.maxX),nz=clamp(wz+delta.z,bounds.minZ,bounds.maxZ);if(!blocked(nx,wz,rects))xrRig.position.x+=nx-wx;if(!blocked(xrRig.position.x+offset.x,nz,rects))xrRig.position.z+=nz-wz;}pos.x=xrRig.position.x;pos.z=xrRig.position.z;xrRig.position.y=gardenXRBase+gardenLift(pos.x,pos.z)+jumpOffset(xrJumpTime);xrJumpTime=Math.min(JUMP_DURATION,xrJumpTime+Math.max(0,Math.min(.1,dt)));
}
const defaults={forward:'KeyW',back:'KeyS',left:'KeyA',right:'KeyD',view:'KeyV',map:'KeyM',interact:'KeyE',run:'ShiftLeft'};
let keys={...defaults};try{keys={...defaults,...JSON.parse(localStorage.getItem('ct-controls')||'{}')}}catch{}
for(const name of Object.keys(keys))if(keys[name]==='KeyF'||RESERVED_PLAYER_KEYS.includes(keys[name]))keys[name]=defaults[name];
const pressed=new Set(), touch=new Set();
function keyName(code){return code.replace('Key','').replace('ShiftLeft','Shift').replace('Arrow','');}
function start(next='first'){vrFailure='';started=true;mode=next;$('intro').hidden=true;setView();if(mode!=='orbit'&&matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.();}
function setView(){$('view').textContent=(mode==='third'?'Third person':'First person')+' · '+keyName(keys.view);$('orbit').textContent=mode==='orbit'?'Return to street':'City view';player.visible=mode==='third';scene.fog.near=mode==='orbit'?4000:180;scene.fog.far=mode==='orbit'?6000:950;}
function toggleView(){if(exitFloorMode()||riding)return;if(mode==='orbit'){start('first');return;}mode=mode==='first'?'third':'first';setView();}
function orbit(){if(exitFloorMode()||riding)return;document.exitPointerLock?.();if(mode==='orbit'){start('first');return;}start('orbit');orbitCenter.copy(cityCenter);orbitZoom=fitOrbit();}
$('play').onclick=()=>start('first');$('preview').onclick=()=>start('orbit');$('view').onclick=toggleView;$('orbit').onclick=orbit;
const dayNight=createDayNight(T,scene,renderer,hemi,sun,gateGlow,gateLights,busCycleLights,on=>{
 night=on;setWindowLights(night);waymoLights.setNight(night);parkVRChess?.setNight(night);pyramid.setNight(night);updateGarden.setNight(night);
});
$('light').title='Cycle Auto, Day, Night, Real Time (San Francisco); sky always rotates';
$('light').onclick=()=>{if(!exitFloorMode())dayNight.cycle();};
const weatherEffects=createWeatherEffects(T,scene,{roadMaterial:roadWeatherMaterial,onConditionChange:word=>{$('localWeatherCondition').textContent=word;}});
const surfaceWeather=createSurfaceWeathering(T,{batches,bounds:{minX:-30,minZ:-CITY_DEPTH-30,maxX:CITY_WIDTH+30,maxZ:30},shelters:[{x:park.x,z:park.z,w:pavilionEave*2,d:pavilionEave*2}]});
for(const mat of weatherGroundMaterials)surfaceWeather.attach(mat,{existingRoadWetness:mat===roadWeatherMaterial});
// Layer world-space aggregate detail on the existing weather shader. No new textures,
// geometry or draw calls; distance filtering limits shimmer and preserves snow coverage.
for(const {mat,road} of desktopSurfaceMaterials){
 const previous=mat.onBeforeCompile,cache=mat.customProgramCacheKey();
 mat.customProgramCacheKey=()=>cache+'|pc-ground-v1-'+Number(road);
 mat.onBeforeCompile=function(shader,webgl){
  previous.call(this,shader,webgl);
  shader.uniforms.pcDetail=desktopDetail;
  shader.uniforms.vrSurfaceDetail=vrSurfaceDetail;
  shader.fragmentShader='uniform float vrSurfaceDetail; uniform float pcDetail;\n'+shader.fragmentShader.replace('#include <roughnessmap_fragment>',`
   if(pcDetail>.5){
    vec2 pcUV=t4World.xz;
    float pcFootprint=max(length(dFdx(pcUV)),length(dFdy(pcUV)));
    float pcGrain=t4Noise(pcUV*15.)-.5;
    float pcVariation=t4Noise(pcUV*1.45)-.5;
    float pcFade=1.-smoothstep(.025,.13,pcFootprint);
    float pcAmount=(1.-t4Cover)*pcDetail;
    diffuseColor.rgb*=1.+pcAmount*(pcVariation*${road?'.32':'.18'}+pcGrain*pcFade*${road?'.48':'.33'});
    ${road?'':'vec2 pcSlab=abs(fract(pcUV/2.5+.5)-.5)*2.5; float pcJoint=1.-smoothstep(.012,.035+pcFootprint,min(pcSlab.x,pcSlab.y)); diffuseColor.rgb*=1.-pcAmount*.17*pcJoint*(1.-smoothstep(.05,.22,pcFootprint));'}
    ${road?'':`if(vrSurfaceDetail>.5){
     // Signed distance across a paving joint. Fade the bevel before it becomes subpixel.
     vec2 phase11Offset=(fract(pcUV/2.5+.5)-.5)*2.5;
     float phase11Side=pcSlab.x<pcSlab.y?phase11Offset.x:phase11Offset.y;
     float phase11Lip=smoothstep(.008,.032,abs(phase11Side))*(1.-smoothstep(.032,.068,abs(phase11Side)));
     diffuseColor.rgb*=1.+.115*pcAmount*sign(phase11Side)*phase11Lip*(1.-smoothstep(.015,.065,pcFootprint));
    }`}
   }
   #include <roughnessmap_fragment>
  `);
 };
 mat.needsUpdate=true;
}
// Fine stucco variation on the existing building shells; preserve the original palette.
for(const mat of desktopFacadeMaterials){
 mat.onBeforeCompile=function(shader){
  shader.uniforms.pcDetail=desktopDetail;
  shader.uniforms.vrSurfaceDetail=vrSurfaceDetail;
  shader.vertexShader='varying vec3 pcFacadeWorld;\n'+shader.vertexShader.replace('#include <project_vertex>',`
   #include <project_vertex>
   vec4 pcP=vec4(transformed,1.);
   #ifdef USE_INSTANCING
   pcP=instanceMatrix*pcP;
   #endif
   pcFacadeWorld=(modelMatrix*pcP).xyz;
  `);
  shader.fragmentShader='uniform float vrSurfaceDetail; uniform float pcDetail; varying vec3 pcFacadeWorld;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   if(pcDetail>.5){
    vec3 pcCell=floor(pcFacadeWorld*9.);
    float pcN=fract(sin(dot(pcCell,vec3(127.1,311.7,74.7)))*43758.5453)-.5;
    float pcWear=sin(pcFacadeWorld.y*.65+sin(pcFacadeWorld.x*.21+pcFacadeWorld.z*.26))*.5;
    float pcFreq=max(length(dFdx(pcFacadeWorld)),length(dFdy(pcFacadeWorld)));
    float pcGrainFade=1.-smoothstep(.035,.13,pcFreq);
    if(vrSurfaceDetail>.5){
     // Ground contact and a softer falloff for distant stucco grain.
     diffuseColor.rgb*=1.-.18*(1.-smoothstep(.05,1.65,pcFacadeWorld.y));
     pcGrainFade=1.-smoothstep(.025,.09,pcFreq);
    }
    diffuseColor.rgb*=1.+pcWear*.15+pcN*.15*pcGrainFade;
   }
  `);
 };
 mat.customProgramCacheKey=()=> 'pc-facade-v1';mat.needsUpdate=true;
}
// Night window glass retains its existing on/off quotas; soften flat glowing rectangles.
nightBatch.onBeforeCompile=function(shader){
 shader.uniforms.pcDetail=desktopDetail;
  shader.uniforms.vrSurfaceDetail=vrSurfaceDetail;
 shader.vertexShader='varying vec2 pcGlassUV;\n'+shader.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\npcGlassUV=uv;');
 shader.fragmentShader='uniform float vrSurfaceDetail; uniform float pcDetail; varying vec2 pcGlassUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
  #include <color_fragment>
  if(pcDetail>.5){
   vec2 pcEdge=min(pcGlassUV,1.-pcGlassUV);
   float pcRim=smoothstep(.025,.09,min(pcEdge.x,pcEdge.y));
   if(vrSurfaceDetail>.5){
    vec2 phase11Pixel=fwidth(pcGlassUV);
    float phase11Width=max(phase11Pixel.x,phase11Pixel.y);
    float phase11Frame=1.-smoothstep(.04,.18,phase11Width);
    pcRim=mix(.88,pcRim,phase11Frame);
    float phase11Bar=1.-smoothstep(.009,.018+phase11Pixel.x*.5,abs(pcGlassUV.x-.5));
    diffuseColor.rgb*=1.-.46*phase11Bar*(1.-smoothstep(.012,.045,phase11Pixel.x));
   }
   diffuseColor.rgb*=mix(.56,.82+.18*pcGlassUV.y,pcRim);
  }
 `);
};
nightBatch.customProgramCacheKey=()=> 'pc-night-glass-v1';
nightBatch.needsUpdate=true;
const pavilionRoof=scene.getObjectByName('Pavilion jade roof');
if(pavilionRoof)surfaceWeather.attach(pavilionRoof.material,{ground:false});
dayNight.setMode('real');
const fireworks=createFireworks(T,scene,batches);
let fireworkState={mode:dayNight.mode,night:false};
const fireworksButton=document.createElement('button');fireworksButton.type='button';fireworksButton.id='fireworks';fireworksButton.textContent='Fireworks 2027';fireworksButton.disabled=true;fireworksButton.title='Available at night';$('light').after(fireworksButton);
fireworksButton.onclick=()=>{if(fireworks.active)fireworks.stop();else fireworks.start(fireworkState);};
const soundListener=new T.Vector3(),soundForward=new T.Vector3();
const citySound=createCitySound({storage:(()=>{try{return localStorage}catch{return null}})()});
const sfWeather=installSFWeather({doc:document,nav:navigator,win:window,storage:(()=>{try{return localStorage}catch{return null}})(),onWeather:w=>weatherEffects.setMode(w.mode,w,w.label)});
function showPanel(content){document.exitPointerLock?.();pressed.clear();$('panelContent').replaceChildren(content);$('panel').hidden=false;}
function closePanel(){$('panel').hidden=true;}
$('close').onclick=closePanel;
function el(tag,txt){const n=document.createElement(tag);if(txt)n.textContent=txt;return n;}
function drawMap(cv,big=false){const c=cv.getContext('2d'),w=cv.width,h=cv.height,pad=big?80:10,py=big?38:10,xx=x=>pad+x/CITY_WIDTH*(w-pad-(big?28:10)),zz=z=>h-py+z/CITY_DEPTH*(h-py*2);c.fillStyle='#202e2e';c.fillRect(0,0,w,h);for(let i=0;i<COLS;i++)for(let j=0;j<ROWS;j++){c.fillStyle=(i+j)%2?'#686b5a':'#52665c';c.fillRect(xx(i*STEP_X)+3,zz(-(j+1)*STEP_Z)+3,xx(STEP_X)-xx(0)-6,zz(0)-zz(-STEP_Z)-6);}c.fillStyle='#69a650';c.fillRect(xx(park.x-park.width/2),zz(park.z-park.depth/2),xx(park.width)-xx(0),zz(0)-zz(-park.depth));c.fillRect(xx(pyramidPark.x-pyramidPark.width/2),zz(pyramidPark.z-pyramidPark.depth/2),xx(pyramidPark.width)-xx(0),zz(0)-zz(-pyramidPark.depth));c.strokeStyle='#b8b1a1';c.lineWidth=big?1.5:1;for(let i=0;i<=COLS;i++){c.beginPath();c.moveTo(xx(i*STEP_X),zz(0));c.lineTo(xx(i*STEP_X),zz(-CITY_DEPTH));c.stroke();}for(let j=0;j<=ROWS;j++){c.beginPath();c.moveTo(xx(0),zz(-j*STEP_Z));c.lineTo(xx(CITY_WIDTH),zz(-j*STEP_Z));c.stroke();}
 c.beginPath();c.moveTo(xx(commercial.westCol*STEP_X),zz(-commercial.row*STEP_Z));c.lineTo(xx(commercial.eastCol*STEP_X),zz(-commercial.row*STEP_Z));c.stroke();for(const a of [...northSouthAlleys,...task39Walks]){c.beginPath();c.moveTo(xx(a.x),zz(-a.northRow*STEP_Z));c.lineTo(xx(a.x),zz(-a.southRow*STEP_Z));c.stroke();if(big){c.save();c.translate(xx(a.x)+4,zz(-(a.northRow+a.southRow)*STEP_Z/2));c.rotate(-Math.PI/2);c.font='9px system-ui';c.textAlign='center';c.fillStyle='#e9e3d5';c.fillText(a.name,0,0);c.restore();}}if(big)for(const s of shops){c.fillStyle='#e7b361';c.fillRect(xx(s.x)-2,zz(s.z)-2,4,4);}if(big)for(const p of realLocations){c.fillStyle='#67d9f0';c.beginPath();c.arc(xx(p.mapX),zz(p.mapZ),5,0,Math.PI*2);c.fill();}c.fillStyle='#db5843';c.fillRect(xx(GATE_X)-4,zz(GATE_Z)-3,8,6);c.fillStyle='#fff3b8';c.beginPath();c.arc(xx(pos.x),zz(pos.z),big?5:3,0,Math.PI*2);c.fill();if(big){c.font='10px system-ui';c.fillStyle='#ede4ce';c.textAlign='center';northSouth.forEach((s,i)=>c.fillText(s.replace(' Street',''),xx(i*STEP_X),22));c.textAlign='right';eastWest.forEach((s,i)=>c.fillText(s,pad-5,zz(-i*STEP_Z)+3));}}
function map(){if(exitFloorMode())return;if(!$('panel').hidden){closePanel();return;}const wrap=el('div');wrap.append(el('h2','Neighborhood map'));const cv=el('canvas');cv.id='bigmap';cv.width=560;cv.height=630;wrap.append(cv,el('p','Cyan: real-world address · Gold: walkable shops · Red: Dragon Gate · Cream: your position.'));for(const p of realLocations){const b=el('button',p.name+' · '+p.address.split(',')[0]);b.onclick=()=>showRealLocation(p);wrap.append(b);}showPanel(wrap);drawMap(cv,true);}
$('map').onclick=map;
const guestOnline=createGuestOnline(T,scene,outdoorPedestrians,()=>blockWalkers?.createBlueAvatar(),()=>({
 x:pos.x,y:Math.max(0,playerFloor()+jumpOffset(jumpTime)),z:pos.z,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw)),
 stance:playerStance,avatar:selectedAvatar,visible:started&&mode!=='orbit'&&!riding
}),status=>{$('online').textContent=guestOnline.active?'Online · '+status:'Online';updateGuestMenu();});
let invitedWorldRoom=new URLSearchParams(location.search).get('worldRoom')||'public';
if(!/^[a-z0-9-]{1,24}$/.test(invitedWorldRoom))invitedWorldRoom='public';
function updateGuestMenu(){
 const badge=$('guestStatus');if(!badge)return;badge.textContent=guestOnline.status;
 const active=guestOnline.active,connecting=guestOnline.status.startsWith('Connecting');
 const list=$('guestPlayerList'),players=guestOnline.players;
 const roster=players.map(p=>p.name+(p.you?' (you)':'')+' · '+(PLAYER_AVATARS.find(a=>a.id===p.avatar)?.name||'Avatar'));
 const signature=JSON.stringify(roster);
 if(list.dataset.signature!==signature){list.dataset.signature=signature;list.replaceChildren(...roster.map(name=>el('li',name)));}
 $('guestJoin').disabled=active||connecting;$('guestCreate').disabled=active||connecting;$('guestNew').disabled=active||connecting;$('guestCapacity').disabled=active||connecting;
 $('guestExplore').disabled=!active;$('guestSaveName').disabled=!active;$('guestLeave').disabled=!active&&!connecting;
 const name=$('guestName');if(!name.dataset.edited)name.value=guestOnline.name||'';
 const invite=$('guestInvite');if(active){const url=new URL(location.href);url.searchParams.set('worldRoom',guestOnline.room);url.hash='';invite.value=url.href;}else invite.value='';
 $('guestCopyInvite').disabled=!active;$('guestRoomCount').textContent=active?players.length+' / '+guestOnline.capacity+' guests in this world':'No room joined';
}
function openGuestMenu(){
 if(exitFloorMode())return;
 const wrap=el('div');wrap.className='world-online-menu';wrap.append(el('h2','Play Online'),el('p','Join the shared Chinatown world with your avatar. No account or password required.'));
 function control(tag,id,label){const n=el(tag,label);n.id=id;if(tag==='button')n.type='button';return n;}
 function field(label,input){const l=el('label',label);l.append(input);return l;}
 async function enter(create=false){
  if(!started){started=true;mode='third';$('intro').hidden=true;setView();}
  if(create)await guestOnline.join('public',Number($('guestCapacity').value));else await guestOnline.join(invitedWorldRoom);
  if(guestOnline.active&&parkChessActive)parkVRChess.enterGuestFreestyle();
 }
 const fresh=control('button','guestNew','New Game');fresh.onclick=()=>{invitedWorldRoom='public';const url=new URL(location.href);url.searchParams.delete('worldRoom');history.replaceState(null,'',url);$('guestJoin').textContent='Play Online';$('guestCapacity').focus();$('guestFeedback').textContent='Select the number of players, then Create room.';};
 const join=control('button','guestJoin',invitedWorldRoom==='public'?'Play Online':'Play Online · Join invited room');join.onclick=()=>enter();
 const capacity=control('select','guestCapacity');for(const count of [2,3,4,5,8,12,16,24,32]){const option=el('option',count+' guests');option.value=String(count);capacity.append(option);}capacity.value=String(guestOnline.capacity||5);
 const create=control('button','guestCreate','Create room');create.onclick=()=>enter(true);
 const status=control('p','guestStatus',guestOnline.status);status.setAttribute('aria-live','polite');
 const list=control('ul','guestPlayerList');list.setAttribute('aria-label','Guests in your world');
 const count=control('p','guestRoomCount');
 const name=control('input','guestName');name.type='text';name.maxLength=32;name.placeholder='Guest 1';name.oninput=()=>{name.dataset.edited='true';};
 const save=control('button','guestSaveName','Save name');save.onclick=async()=>{if(await guestOnline.rename(name.value)){delete name.dataset.edited;updateGuestMenu();$('guestFeedback').textContent='Name saved.';}else $('guestFeedback').textContent='Name could not be saved. Try again.';};
 const invite=control('input','guestInvite');invite.type='url';invite.readOnly=true;invite.placeholder='Create or join a room first';
 const copy=control('button','guestCopyInvite','Copy invite');copy.onclick=async()=>{try{await navigator.clipboard.writeText(invite.value);$('guestFeedback').textContent='Invite copied.';}catch{invite.select();$('guestFeedback').textContent='Select and copy the link.';}};
 const feedback=control('p','guestFeedback');feedback.setAttribute('aria-live','polite');
 const explore=control('button','guestExplore','Explore world');explore.onclick=closePanel;
 const leave=control('button','guestLeave','Leave room');leave.onclick=()=>{guestOnline.leave();delete name.dataset.edited;updateGuestMenu();};
 wrap.append(fresh,join,field('Online players',capacity),create,status,el('h3','Player list'),count,list,field('Display name',name),save,field('Invite link',invite),copy,feedback,explore,leave);
 showPanel(wrap);updateGuestMenu();
}
$('online').onclick=openGuestMenu;
if(invitedWorldRoom!=='public')setTimeout(openGuestMenu,0);
$('avatar').onclick=()=>{
 if(exitFloorMode())return;
 const wrap=el('div');wrap.append(el('h2','Choose your avatar'));
 for(const def of PLAYER_AVATARS){
  const button=el('button',def.id===DEFAULT_AVATAR_ID?def.name+' · Default':def.name);button.type='button';button.setAttribute('aria-pressed',String(def.id===selectedAvatar));
  button.onclick=()=>{selectedAvatar=def.id;avatarView.select(def.id);try{localStorage.setItem('ct-player-avatar',String(def.id));}catch{}closePanel();if(!riding&&!renderer.xr.isPresenting){started=true;mode='third';$('intro').hidden=true;setView();}};
  wrap.append(button);
 }
 showPanel(wrap);
};
$('clayTV').onclick=()=>{if(exitFloorMode())return;if(clayTV)showPanel(clayTV.controls);};
$('settings').onclick=()=>{if(exitFloorMode())return;const wrap=el('div');wrap.append(el('h2','Keyboard controls'),el('h3','Car seats'),
 el('p','While riding, press 1–4 without Ctrl. The number pad works with Num Lock on.'),el('p','Desktop first person: connect a standard gamepad and press a button to enable it. Left stick walks, right stick looks, left-stick click runs, and A / Cross interacts.'));
 const seats=el('div');
 seats.style.cssText='display:grid;grid-template-columns:auto 1fr;gap:6px 14px;align-items:center';
 rideSeats.forEach(([name],i)=>seats.append(el('kbd',String(i+1)),el('span',name)));
 seats.append(el('kbd',keyName(keys.interact)),el('span','Enter or exit a Waymo or City Bus; bus boards at any clear curb'));
 wrap.append(seats,el('h3','Custom controls'));
 for(const [name,code] of Object.entries(keys)){const l=el('label',name[0].toUpperCase()+name.slice(1));const input=el('input');input.value=keyName(code);input.readOnly=true;input.setAttribute('aria-label','Rebind '+name);input.onkeydown=e=>{e.preventDefault();e.stopPropagation();if(['Escape','Tab','KeyF',...RESERVED_PLAYER_KEYS].includes(e.code))return;if(Object.entries(keys).some(([k,v])=>k!==name&&v===e.code)){input.value='In use';return;}keys[name]=e.code;input.value=keyName(e.code);localStorage.setItem('ct-controls',JSON.stringify(keys));setView();};l.append(input);wrap.append(l);}const reset=el('button','Reset defaults');reset.onclick=()=>{keys={...defaults};localStorage.removeItem('ct-controls');$('settings').click();setView();};const dotButton=el('button','');dotButton.style.display='block';const syncDot=()=>{dotButton.textContent='VR center dot: '+(xrDotEnabled?'On':'Off');dotButton.setAttribute('aria-pressed',String(xrDotEnabled));};syncDot();dotButton.onclick=()=>{setXRDot(!xrDotEnabled);syncDot();};wrap.append(reset,dotButton,el('p','Click a custom control and press a new key. Z stand · X sit · C lie down · Space jump (fixed). Drag to look around on touchscreens.'));const weatherSource=el('p','San Francisco weather and temperature: '),provider=el('a','Open-Meteo');provider.href='https://open-meteo.com/';provider.target='_blank';provider.rel='noopener noreferrer';provider.style.color='#d7e9de';weatherSource.append(provider);wrap.append(weatherSource,el('h3','Weather preview'));const weatherChoices=el('div');weatherChoices.style.cssText='display:flex;gap:6px;flex-wrap:wrap';for(const [id,spec] of Object.entries(WEATHER_PRESETS)){const button=el('button',spec.label);button.setAttribute('aria-pressed',String(weatherEffects.mode===id));button.onclick=()=>{weatherEffects.setMode(id);for(const b of weatherChoices.children)b.setAttribute('aria-pressed',String(b===button));};weatherChoices.append(button);}wrap.append(weatherChoices,el('h3','Sound'));const muteWeather=el('button',citySound.weatherMuted?'Weather sound: Off':'Weather sound: On');muteWeather.onclick=()=>{citySound.setWeatherMuted(!citySound.weatherMuted);muteWeather.textContent=citySound.weatherMuted?'Weather sound: Off':'Weather sound: On';};const muteCars=el('button',citySound.carsMuted?'Electric car sound: Off':'Electric car sound: On');muteCars.onclick=()=>{citySound.setCarsMuted(!citySound.carsMuted);muteCars.textContent=citySound.carsMuted?'Electric car sound: Off':'Electric car sound: On';};const muteBuses=el('button',citySound.busesMuted?'Bus sound: Off':'Bus sound: On');muteBuses.onclick=()=>{citySound.setBusesMuted(!citySound.busesMuted);muteBuses.textContent=citySound.busesMuted?'Bus sound: Off':'Bus sound: On';};const mutePigeons=el('button',citySound.pigeonsMuted?'Pigeon sound: Off':'Pigeon sound: On');mutePigeons.onclick=()=>{citySound.setPigeonsMuted(!citySound.pigeonsMuted);mutePigeons.textContent=citySound.pigeonsMuted?'Pigeon sound: Off':'Pigeon sound: On';};const muteAmbience=el('button',''),muteAmbienceTwo=el('button','');const syncAmbienceButtons=()=>{muteAmbience.textContent='City background sound 1: '+(citySound.ambienceMuted?'Off':'On');muteAmbienceTwo.textContent='City background sound 2: '+(citySound.ambienceTwoMuted?'Off':'On');muteAmbience.setAttribute('aria-pressed',String(!citySound.ambienceMuted));muteAmbienceTwo.setAttribute('aria-pressed',String(!citySound.ambienceTwoMuted));};muteAmbience.onclick=()=>{citySound.setAmbienceMuted(!citySound.ambienceMuted);syncAmbienceButtons();};muteAmbienceTwo.onclick=()=>{citySound.setAmbienceTwoMuted(!citySound.ambienceTwoMuted);syncAmbienceButtons();};syncAmbienceButtons();wrap.append(muteWeather,muteCars,muteBuses,mutePigeons,muteAmbience,muteAmbienceTwo);showPanel(wrap)};
function showRealLocation(p){const wrap=el('div');wrap.append(el('h2',p.name),el('p',p.address),el('p',p.category),el('p',p.description));if(p.phone)wrap.append(el('p',p.phone));for(const [name,url] of [['Official website',p.website],['Yelp business listing',p.yelp]]){if(url){const a=el('a',name);a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.style.cssText='display:block;margin:12px 0;color:#8de4ec;text-decoration:underline';wrap.append(a);}}showPanel(wrap);}
function leaveParkChess(){if(parkChessActive)document.exitPointerLock?.();document.body.classList.remove('park-chess-playing','park-chess-aiming');parkChessActive=false;parkChessHold=null;if(parkVRChess){parkVRChess.cancelHeld();parkVRChess.hud.hidden=true;parkVRChess.setActive(false);if($('panelContent').contains(parkVRChess.panel))closePanel();}}
function focusParkChess(){
 const offset=parkChessCarpet?CARPET_OFFSET:0,d=parkChessCarpet?CARPET_SPAN/2+1.1:1.15;
 const [dx,dz]=[[0,-1],[1,0],[0,1],[-1,0]][parkVRChess.seat];
 pos.x=park.x+dx*d;pos.z=park.z+offset+dz*d;yaw=Math.atan2(dx,dz);pitch=parkChessCarpet?-.22:-.48;setView();
}
function openParkChess(){if(exitFloorMode()||riding||renderer.xr.isPresenting||!parkVRChess)return;started=true;mode='first';$('intro').hidden=true;document.exitPointerLock?.();pressed.clear();closePanel();parkChessActive=true;document.body.classList.add('park-chess-playing');parkChessCarpet=true;parkVRChess.hud.hidden=false;if(guestOnline.active)parkVRChess.enterGuestFreestyle();parkVRChess.setActive(true);focusParkChess();}
parkVRChess?.setViewAction((action)=>{
 if(action==='exit'){leaveParkChess();return;}
 if(action==='settings'){if(document.body.classList.contains('menu-hidden'))return;if(!$('panel').hidden&&$('panelContent').contains(parkVRChess.panel))closePanel();else showPanel(parkVRChess.panel);return;}
 if(action==='close'){closePanel();return;}
 document.exitPointerLock?.();if(action==='table'||action==='carpet')parkChessCarpet=action==='carpet';
 if(action==='reset')parkChessCarpet=true;
 if(action!=='seat')closePanel();focusParkChess();
});
$('parkChess').onclick=openParkChess;
$('playOnline').onclick=openGuestMenu;
function interact(){if(exitFloorMode())return;if(riding||!near||(!parkChessActive&&near!==parkVRChess&&near!==marketChess&&nearestRideCar()?.kind==='bus')){rideAction();return;}if(near===parkVRChess){if(parkChessActive){if(!document.body.classList.contains('menu-hidden'))showPanel(parkVRChess.panel);}else openParkChess();return;}if(near===marketChess){chessEntered=true;if(chessOpen())closePanel();else showPanel(marketChess.panel);return;}if(near.id){showRealLocation(near);return;}const wrap=el('div');wrap.append(el('h2',near.name),el('p',near.han),...(near.hasClerk?[el('p','“'+near.greeting+'”')]:[]),el('h3','Today’s menu'));for(const item of near.items)wrap.append(el('p',item));wrap.append(el('p','Browsing only — purchases are planned for a later version.'));showPanel(wrap);}
$('interactTouch').onclick=interact;$('prompt').style.cursor='pointer';$('prompt').setAttribute('role','button');$('prompt').onclick=interact;
window.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||selectRideSeat(e))return;if(Object.values(keys).includes(e.code)||($('panel').hidden&&RESERVED_PLAYER_KEYS.includes(e.code)))e.preventDefault();if(e.repeat)return;if(floorRobotExitKey(playerStance,e.code,keys)){exitFloorMode();return;}if(e.code==='Escape'){if($('panel').hidden&&parkChessActive)leaveParkChess();else closePanel();return;}if(e.code===keys.map){map();return;}if(!$('panel').hidden)return;if(playerStanceKey(e.code))return;if(e.code===keys.view)toggleView();else if(e.code===keys.interact){if(!near||(near!==marketChess&&near!==parkVRChess))interact();}else pressed.add(e.code);});
window.addEventListener('keyup',e=>pressed.delete(e.code));window.addEventListener('blur',()=>pressed.clear());
renderer.domElement.addEventListener('click',e=>{if(riding&&riding.kind!=='bus'&&$('panel').hidden&&waymoTV.click(e,camera,showPanel))return;if(!parkChessActive&&started&&mode!=='orbit'&&$('panel').hidden&&matchMedia('(pointer:fine)').matches)renderer.domElement.requestPointerLock?.();});
document.addEventListener('pointerlockchange',()=>document.body.classList.toggle('park-chess-aiming',parkChessActive&&document.pointerLockElement===renderer.domElement));
document.addEventListener('mousemove',e=>{if(document.pointerLockElement===renderer.domElement){if(riding){rideYaw-=e.movementX*.0023;ridePitch=clamp(ridePitch-e.movementY*.0023,-1.45,1.45);}else{yaw-=e.movementX*.0023;pitch=clamp(pitch-e.movementY*.0023,-1.27,1.27);}}});
const chessRay=new T.Raycaster();
let chessHold=null;
function chessTarget(e,controller){
 if(playerStance==='prone'||!started||riding||mode==='orbit'||!marketChess?.playing||!inChessRoom()||(!$('panel').hidden&&!chessOpen())||!marketChess?.hit)return;
 if(controller){
  chessRay.ray.origin.setFromMatrixPosition(controller.matrixWorld);
  chessRay.ray.direction.set(0,0,-1).transformDirection(controller.matrixWorld);
 }else{
  const b=renderer.domElement.getBoundingClientRect();
  chessRay.setFromCamera(document.pointerLockElement?{x:0,y:0}:{x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);
 }
 return marketChess.hit(chessRay);
}
function chessDown(e,controller){
 if(chessHold||(!controller&&e.button!==0))return;
 const pt=chessTarget(e,controller);
 if(!pt)return;
 const game=marketChess.game;
 game.choose(...pt);
 if(game.selected)chessHold={id:controller||e.pointerId,p:game.selected};
}
function chessUp(e,controller){
 if(!chessHold||chessHold.id!==(controller||e.pointerId))return;
 const {p}=chessHold;chessHold=null;
 const pt=chessTarget(e,controller);
 if(pt&&(p.x!==pt[0]||p.y!==pt[1]))marketChess.game.drop(p,pt);
}
function parkChessRay(e,controller){
 if(playerStance==='prone'||!started||riding||mode==='orbit'||!nearParkChess()||!$('panel').hidden)return false;
 if(controller){chessRay.ray.origin.setFromMatrixPosition(controller.matrixWorld);chessRay.ray.direction.set(0,0,-1).transformDirection(controller.matrixWorld);}
 else{const b=renderer.domElement.getBoundingClientRect();chessRay.setFromCamera(document.pointerLockElement?{x:0,y:0}:{x:2*(e.clientX-b.left)/b.width-1,y:1-2*(e.clientY-b.top)/b.height},camera);}
 return true;
}
function parkChessPick(e,controller){
 if(parkChessHold)return true;
 if(!parkChessRay(e,controller))return false;
 const hit=parkVRChess.pick(chessRay);if(!hit)return false;
 const {id,carpet}=hit,previous=parkVRChess.selected,wasSelected=previous===id;
 parkVRChess.choose(id);
 if(parkVRChess.selected===id)parkChessHold={owner:controller||e.pointerId,controller,carpet,id,wasSelected,x:e.clientX,y:e.clientY,origin:chessRay.ray.origin.clone(),direction:chessRay.ray.direction.clone(),moved:false};
 return Boolean(parkChessHold)||previous!==null;
}
function parkChessDrag(e,controller){
 const hold=parkChessHold;if(!hold||hold.owner!==(controller||e.pointerId)||!parkChessRay(e,controller))return;
 const moved=controller||document.pointerLockElement?hold.origin.distanceTo(chessRay.ray.origin)>.005||hold.direction.distanceTo(chessRay.ray.direction)>.005:Math.hypot(e.clientX-hold.x,e.clientY-hold.y)>4;
 if(moved||hold.moved){hold.moved=true;parkVRChess.moveHeld(chessRay,hold.carpet);}
}
function parkChessDrop(e,controller){
 if(!parkChessHold||parkChessHold.owner!==(controller||e.pointerId))return;
 parkChessDrag(e,controller);
 const hold=parkChessHold;parkChessHold=null;
 if(hold.moved){if(parkChessRay(e,controller))parkVRChess.dropHeld(chessRay,hold.carpet);else parkVRChess.cancelHeld();}
 else if(hold.wasSelected)parkVRChess.cancelHeld();
}
// Camera orbit uses a separate gesture from piece dragging.
const chessTouches=new Set();let chessLookPointer=null;
renderer.domElement.addEventListener('contextmenu',e=>{if(parkChessActive)e.preventDefault()});
renderer.domElement.addEventListener('pointerdown',e=>{
 if(parkChessActive&&e.pointerType==='touch'){
  chessTouches.add(e.pointerId);
  if(chessTouches.size>=2){parkChessHold=null;parkVRChess.cancelHeld();return;}
 }
 if(parkChessActive&&e.button===2){e.preventDefault();parkChessHold=null;parkVRChess.cancelHeld();chessLookPointer={id:e.pointerId,x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId);return;}
 if(e.button===0){
  const picked=parkChessPick(e);
  if(parkChessActive&&!picked&&e.pointerType==='mouse'&&$('panel').hidden){e.preventDefault();chessLookPointer={id:e.pointerId,x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId);return;}
 }
 chessDown(e);
});
window.addEventListener('pointermove',e=>{
 if(parkChessActive&&chessLookPointer?.id===e.pointerId){const dx=e.clientX-chessLookPointer.x,dy=e.clientY-chessLookPointer.y;const sensitivity=.006;yaw-=dx*sensitivity;pitch=clamp(pitch-dy*sensitivity,-1.27,1.27);chessLookPointer.x=e.clientX;chessLookPointer.y=e.clientY;}

});
function endChessGesture(e){if(chessLookPointer?.id===e.pointerId)chessLookPointer=null;chessTouches.delete(e.pointerId);}
window.addEventListener('pointerup',endChessGesture);window.addEventListener('pointercancel',endChessGesture);window.addEventListener('blur',()=>{chessLookPointer=null;chessTouches.clear();});
window.addEventListener('pointermove',e=>parkChessDrag(e));
window.addEventListener('pointerup',e=>{parkChessDrop(e);chessUp(e)});
for(const type of ['blur','pointercancel'])window.addEventListener(type,()=>{chessHold=null;if(parkChessHold){parkChessHold=null;parkVRChess?.cancelHeld()}});
for(const controller of xrControllers){
 let source=null;controller.addEventListener('connected',e=>{source=e.data;if(indexCompatible(source))console.info('Chinatown XR controller',source.handedness,source.profiles,source.gamepad?.mapping,'buttons',source.gamepad?.buttons?.length);});controller.addEventListener('disconnected',()=>{source=null;});
 controller.addEventListener('selectstart',e=>{const input=e.data||source,hand=input?.handedness;if(indexCompatible(input)&&hand&&hand!=='none'&&hand!==INDEX_CONTROLLER_BINDING.primaryHand){if(INDEX_CONTROLLER_BINDING.secondaryAction==='right-click')xrSecondaryClick();return;}if(xrInfo?.visible){closeXRInfo();return;}parkChessPick(e,controller);chessDown(e,controller);});
 controller.addEventListener('selectend',e=>{const input=e.data||source,hand=input?.handedness;if(indexCompatible(input)&&hand&&hand!=='none'&&hand!==INDEX_CONTROLLER_BINDING.primaryHand)return;parkChessDrop(e,controller);chessUp(e,controller);});
}
let drag=null;renderer.domElement.addEventListener('pointerdown',e=>{if(mode==='orbit'||(e.pointerType==='touch'&&!parkChessActive)){drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);}});renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};if(mode==='orbit'){orbitAngle-=dx*.006;orbitZoom=clamp(orbitZoom+dy*1.4,80,Math.max(1600,fitOrbit()*1.5));}else if(riding){rideYaw-=dx*.006;ridePitch=clamp(ridePitch-dy*.006,-1.45,1.45);}else{yaw-=dx*.006;pitch=clamp(pitch-dy*.006,-1.2,1.2);}});renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);window.addEventListener('wheel',e=>{if(!parkChessActive||renderer.xr.isPresenting||!$('panel').hidden||!e.deltaY)return;e.preventDefault();},{passive:false,capture:true});
renderer.domElement.addEventListener('wheel',e=>{if(!parkChessActive&&mode==='orbit'){e.preventDefault();orbitZoom=clamp(orbitZoom+e.deltaY*.6,80,Math.max(1600,fitOrbit()*1.5));}},{passive:false});
document.querySelectorAll('[data-move]').forEach(b=>{const a=b.dataset.move;const stop=()=>touch.delete(a);b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);touch.add(a);};b.onpointerup=stop;b.onpointercancel=stop;});
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();if(mode==='orbit')orbitZoom=fitOrbit();renderer.setSize(innerWidth,innerHeight);});
const active=a=>pressed.has(keys[a])||touch.has(a), clock=new T.Clock();
let padInteractDown=false;
function desktopPad(){
 try{return readDesktopPad(navigator.getGamepads?.()||[])}catch{return readDesktopPad([])}
}
let lastMap=0,lastMapPosition=null;setView();$('status').textContent='Ready · '+imported.size+' imported asset types · Choose how to explore';

// Shared surface detail and atmospheric scattering for street-level views.
function dressCity(){
 let seed=9127;
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const tile=document.createElement('canvas');tile.width=tile.height=512;
 const ctx=tile.getContext('2d');
 ctx.fillStyle='#eee';ctx.fillRect(0,0,512,512);
 for(let i=0;i<360;i++){
  const x=random()*512,y=random()*512,r=3+random()*53;
  for(const dx of [-512,0,512])for(const dy of [-512,0,512]){
   if(x+dx+r<0||x+dx-r>512||y+dy+r<0||y+dy-r>512)continue;
   const g=ctx.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,r);
   g.addColorStop(0,i%3?'#3527162b':'#ffffff88');g.addColorStop(1,'#50392800');
   ctx.fillStyle=g;ctx.fillRect(x+dx-r,y+dy-r,2*r,2*r);
  }
 }
 ctx.strokeStyle='#211e1b70';ctx.lineWidth=.85;
 for(let i=0;i<14;i++){
  let x=80+random()*352,y=80+random()*352,a=random()*6.28;
  ctx.beginPath();ctx.moveTo(x,y);
  for(let j=0;j<15;j++){a+=random()-0.5;x+=5*Math.cos(a);y+=5*Math.sin(a);ctx.lineTo(x,y);}
  ctx.stroke();
 }
 ctx.fillStyle='#352b203d';
 for(let i=0;i<18000;i++)ctx.fillRect(random()*512,random()*512,1,1);
 const wear=new T.CanvasTexture(tile);wear.wrapS=wear.wrapT=T.RepeatWrapping;
 // Convert the crack height field to a seamless tangent-space normal map.
 const height=ctx.getImageData(0,0,512,512).data, pixels=new Uint8Array(height.length);
 const sample=(x,y)=>height[4*((x&511)+512*(y&511))];
 for(let y=0;y<512;y++)for(let x=0;x<512;x++){
  const dx=(sample(x-1,y)-sample(x+1,y))/100,dy=(sample(x,y-1)-sample(x,y+1))/100;
  const k=127/Math.hypot(dx,dy,1),i=(y*512+x)*4;
  pixels[i]=128+k*dx;pixels[i+1]=128+k*dy;pixels[i+2]=128+k;pixels[i+3]=255;
 }
 const relief=new T.DataTexture(pixels,512,512);
 relief.flipY=true;relief.generateMipmaps=true;relief.minFilter=T.LinearMipmapLinearFilter;
 relief.magFilter=T.LinearFilter;relief.wrapS=relief.wrapT=T.RepeatWrapping;relief.needsUpdate=true;
 const seen=new Set(),rim={value:0.12};
 scene.traverse(mesh=>{
  if(!mesh.isMesh)return;
  for(const mat of [].concat(mesh.material)){
   if(seen.has(mat))continue;
   seen.add(mat);
   if((mesh.geometry===signPlane||mesh.name.startsWith('street name:'))&&mat.map?.image?.getContext){
    const cv=mat.map.image,c=cv.getContext('2d'),w=cv.width,h=cv.height;
    c.save();c.globalCompositeOperation='source-atop';
    c.fillStyle='#ffe7b819';c.fillRect(0,0,w,h);
    c.fillStyle='#efdab35c';
    for(let i=0;i<230;i++){
     const x=random()*w,y=random()*h;
     if(Math.min(x/w,1-x/w,y/h,1-y/h)<.055)c.fillRect(x,y,1+random()*5,2);
    }
    c.restore();mat.map.needsUpdate=true;
   }
   if(!mat.isMeshStandardMaterial||mat.transparent)continue;
   const thin=mat===gateGlow?2:mesh.geometry===gbox&&[0xa92c29,0xf4efe3].includes(mat.color.getHex())?1:0,weather=mesh.geometry===gbox,prev=mat.onBeforeCompile,key=mat.customProgramCacheKey();
   mat.customProgramCacheKey=()=>key+'-mist-rim-'+weather+thin;
   mat.onBeforeCompile=function(s,r){
    prev.call(this,s,r);
    s.uniforms.rimPower=rim;
    s.uniforms.sunVector={value:sun.position.clone().normalize()};
    s.vertexShader='varying vec3 cityPoint; varying float fabric;\n'+s.vertexShader.replace('#include <project_vertex>',`
     #include <project_vertex>
     fabric=${thin===2?'1.0':'0.0'};
     #ifdef USE_INSTANCING
      ${thin===1?'fabric=1.0-step(.01,abs(length(instanceMatrix[1].xyz)-.16));':''}
     #endif
     cityPoint=cameraPosition+mvPosition.xyz*mat3(viewMatrix);
    `);
    s.fragmentShader='varying vec3 cityPoint; varying float fabric; uniform vec3 sunVector; uniform float rimPower;\n'+s.fragmentShader
     .replace('#include <opaque_fragment>',`
      // Thin-surface scattering approximation, strongest when looking into the sun.
      vec3 lightView=mat3(viewMatrix)*sunVector;
      float backGlow=max(0.,dot(-normalize(vViewPosition),lightView));
      outgoingLight+=fabric*diffuseColor.rgb*vec3(1.,.65,.32)*rimPower*
        (2.+8.*backGlow*backGlow)*(.35+max(0.,dot(-normal,lightView)));
      float edge=1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0);
      outgoingLight+=vec3(1.,.82,.54)*rimPower*edge*edge*edge;
      #include <opaque_fragment>
     `).replace('#include <fog_fragment>',`
      #include <fog_fragment>
      #if defined(USE_FOG) && !defined(FOG_EXP2)
       // Integrate exponentially thinning mist along the eye-to-surface ray.
       if(fogNear<1000.){
        float h=max(0.,cameraPosition.y)/15.;
        float dh=max(0.,cityPoint.y)/15.-h;
        float density=abs(dh)<.001?exp(-h):(exp(-h)-exp(-h-dh))/dh;
        float path=max(0.,distance(cityPoint,cameraPosition)-6.);
        gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,1.-exp(-.00165*path*density));
       }
      #endif
     `);
    if(weather){
     s.uniforms.wearTile={value:wear};s.uniforms.reliefTile={value:relief};
     s.fragmentShader='uniform sampler2D wearTile,reliefTile;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 wornUV=cityPoint.xz+cityPoint.y*vec2(.63,1.27);
      float grain=texture2D(wearTile,wornUV/9.).r;
      float stains=texture2D(wearTile,wornUV.yx/23.).r;
      diffuseColor.rgb*=mix(.52,1.08,grain*stains)+.07*smoothstep(.1,1.9,cityPoint.y);
     `).replace('#include <normal_fragment_maps>',`
      #include <normal_fragment_maps>
      vec3 micro=texture2D(reliefTile,wornUV/9.).xyz*2.-1.;
      vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
      vec2 a=dFdx(wornUV),b=dFdy(wornUV);
      vec3 tu=cross(dv,normal),tv=cross(normal,du);
      vec3 U=tu*a.x+tv*b.x,V=tu*a.y+tv*b.y;
      float invLen=inversesqrt(max(1.e-12,max(dot(U,U),dot(V,V))));
      normal=normalize(normal+.68*(U*micro.x+V*micro.y)*invLen);
     `);
    }
   };
   mat.needsUpdate=true;
  }
 });
 return rim;
}

function streetLife(){
 // Tasks 4–8 are paused. Keep the original scene fog and materials until resumed.
 const enableSurfaceEffects=false;
 const rim=enableSurfaceEffects ? dressCity() : null;
 const obj=new T.Object3D(),spots=[];
 for(let row=0;row<=ROWS;row++)for(let col=0;col<=COLS;col++){
  const x=col*STEP_X,z=-row*STEP_Z;
  if(row===ROWS)continue;
  for(const side of [-1,1])for(const t of [22,55]){
   const seed=spots.length*2.39;
   spots.push({x:x+side*(nsRules[col].half+1.7),z:z-t,seed,flight:0,dir:1});
  }
 }
 // One dynamic batch for all nearby animals, independent of movement and collision.
 const flock=new T.InstancedMesh(new T.SphereGeometry(1,10,7),new T.MeshStandardMaterial({roughness:.82}),640);
 flock.frustumCulled=false;flock.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(flock);
 const color=new T.Color(),root=new T.Object3D();
 let count=0,elapsed=0;
 function part(c,x,y,z,w,h,d,roll=0,pitch=0){
  obj.position.set(x,y,z);obj.rotation.set(pitch,0,roll);obj.scale.set(w,h,d);
  obj.updateMatrix();obj.matrix.premultiply(root.matrix);
  flock.setMatrixAt(count,obj.matrix);flock.setColorAt(count++,color.set(c));
 }
 function pose(x,y,z,yaw){root.position.set(x,y,z);root.rotation.y=yaw;root.updateMatrix();}
 return dt=>{
  if(rim) rim.value=night ? .028 : .13;
  flock.visible=!night&&mode!=='orbit';
  if(!flock.visible)return;
  elapsed+=dt;count=0;
  for(const p of spots){
   if(Math.hypot(pos.x-p.x,pos.z-p.z)>40||count>590){p.flight=0;continue;}
   const t=elapsed+p.seed;
   for(let i=0;i<3;i++){
    const u=t+i*2.1,flap=.37+.85*Math.sin(32*u);
    pose(p.x+1.12*Math.cos(u),1.27+.44*Math.sin(1.7*u)+.12*Math.sin(6*u),p.z+2.5*Math.sin(u*.8),u);
    part(0x312322,0,0,0,.009,.009,.038);
    for(const side of [-1,1]){
     const tint=[0xffa434,0x80cfff,0xffef9c][i];
     part(tint,side*.04*Math.cos(flap),.04*Math.sin(flap),.013,.047,.005,.035,side*flap);
     part(tint,side*.027*Math.cos(flap),.027*Math.sin(flap),-.028,.031,.005,.023,side*flap);
    }
   }
   if(!p.flight&&Math.hypot(pos.x-p.x,pos.z-p.z)<3.6){p.flight=.001;p.dir=pos.z>p.z?-1:1;}
   if(p.flight){p.flight+=dt;if(p.flight>=6)p.flight=0;}
   const f=p.flight/6,lift=Math.sin(Math.PI*f);
   for(let i=0;i<2;i++){
    const u=t+i*1.7,peck=Math.pow(Math.max(0,Math.sin(u*3)),5)*(1-lift);
    pose(p.x+(i-.5)*.78+.18*Math.sin(u),.17+3.3*lift,p.z+i+.36*Math.sin(u*.72)+p.dir*5*Math.sin(f*2*Math.PI),p.flight?(p.dir<0?Math.PI:0)+Math.PI*smoothTurn(f):.65*Math.sin(u*.7)+i*2);
    part(0x838da2,0,.172,0,.102,.108,.171);
    part(0x404757,0,.163,-.17,.072,.026,.112,0,-.16);
    part(0x35635f,0,.25-.09*peck,.104+.05*peck,.066,.087,.065,0,.38+peck);
    part(0x454d62,0,.327-.24*peck,.125+.1*peck,.069,.068,.07);
    part(0x322d30,0,.308-.26*peck,.2+.1*peck,.021,.015,.04,0,.24+peck*.5);
    for(const side of [-1,1]){
     part(0xffab30,side*.06,.337-.24*peck,.147+.1*peck,.01,.011,.011);
     part(0xb85b54,side*.045,.052,0,.012,.053,.012);
     const span=Math.min(1,lift*5),angle=span*Math.sin(35*u);
     part(0x58637a,side*(.083+.126*span*Math.cos(angle)),.185+.14*Math.sin(angle),-.04,.034+.155*span,.064-.043*span,.142-.05*span,side*angle);
    }
   }
  }
  flock.count=count;flock.instanceMatrix.needsUpdate=true;if(flock.instanceColor)flock.instanceColor.needsUpdate=true;
 };
 function smoothTurn(f){return T.MathUtils.smoothstep(f,.2,.3)+T.MathUtils.smoothstep(f,.7,.8);}
}


// Each east-west sidewalk gets a separate shuttle with an eased pivot at each end.
function makeRiderRoutes(){
 const streets=eastWest.map((name,row)=>({name,row,half:ewRules[row].half,lo:12,hi:CITY_WIDTH-12}));
 streets.push({...commercial,lo:commercial.westCol*STEP_X+10,hi:commercial.eastCol*STEP_X-14});
 // Preserve the previous hoverboard cruise speed after retiring the original pedestrians.
 const speed=1.1*legacyMeanWalkerSpeed;
 return streets.flatMap(({name,row,half,lo,hi},i)=>{
  const firstSide=Math.random()<.5?-1:1;
  const width=name===commercial.name?COMMERCIAL_SIDEWALK_WIDTH:half===4?4:EW_SIDEWALK_WIDTH;
  const firstX=i===1?GATE_X-7:lo+(hi-lo)*(.045+.91*((.61803399*i+.31)%1));
  const firstDir=i%3===0?-1:1;
  // Opposite sidewalk and initial direction, with an independent starting phase.
  let partnerPhase=.08+.84*Math.random();
  const mirrorPhase=1-(firstX-lo)/(hi-lo);
  if(Math.abs(partnerPhase-mirrorPhase)<.13)partnerPhase=partnerPhase<.5?partnerPhase+.25:partnerPhase-.25;
  return [0,1].map(partner=>{
   const side=partner?-firstSide:firstSide,dir=partner?-firstDir:firstDir,x=partner?lo+(hi-lo)*partnerPhase:firstX;
   const z=-row*STEP_Z+side*(half+width/2);
   const pavement=batches.get(sidewalk).filter(([x,y,cz,w,h,d])=>Math.abs(cz-z)<d/2&&Math.abs(y+h/2-.17)<.001)
     .map(([x,y,cz,w])=>[x-w/2,x+w/2]);
   return {name,x,z,lo,hi,pavement,speed,side,dir,partner:!!partner,yaw:dir*Math.PI/2,turn:0,v:speed,spin:[0,0]};
  });
 });
}
function advanceRider(p,dt){
 let travel=0,angle=0;
 if(p.turn>0){
  const left=Math.max(0,p.turn-dt);
  angle=-p.dir*Math.PI*(T.MathUtils.smoothstep(p.turn,0,1.25)-T.MathUtils.smoothstep(left,0,1.25));
  p.yaw+=angle;p.turn=left;
  if(!left){p.dir*=-1;p.yaw=p.dir*Math.PI/2;}
 }else{
  const remaining=p.dir>0?p.hi-p.x:p.x-p.lo;
  p.v=Math.min(p.speed,p.v+dt*1.5,Math.sqrt(3*Math.max(0,remaining)));
  travel=Math.min(remaining,p.v*dt);
  p.x+=p.dir*travel;
  if(remaining<=travel){p.turn=1.25;p.v=0;}
 }
 // Wheel offsets and radii are in inches. Opposite spin during a pivot.
 for(let j=0;j<2;j++)p.spin[j]=(p.spin[j]+(travel/.0254-(j?1:-1)*8.6*angle)/5.4)%(2*Math.PI);
 let curb=0;
 for(const [a,b] of p.pavement)curb=Math.max(curb,T.MathUtils.smoothstep(Math.min(p.x-a,b-p.x),-.42,.42));
 p.y=.05+.12*curb;
}

// Coordinates in inches, local +Z forward. Merge static pieces once and share across riders.
function createHoverboardRiders(photoViews){
 const routes=makeRiderRoutes(),ink=0x191921,skin=0xf1ad7a,red=0xb11225,white=0xfffaf1;
 const sphere=new T.SphereGeometry(1,12,8),boxGeo=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,32);
 const part=new T.Object3D(),rgb=new T.Color();
 function build(draw){
  const positions=[],colors=[],normals=[],indices=[];
  function add(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
   part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.set(rx,ry,rz);part.updateMatrix();
   const geo=g.clone().applyMatrix4(part.matrix),off=positions.length/3;rgb.set(c);
   positions.push(...geo.attributes.position.array);normals.push(...geo.attributes.normal.array);
   for(let i=0;i<geo.attributes.position.count;i++)colors.push(rgb.r,rgb.g,rgb.b);
   for(const k of geo.index.array)indices.push(k+off);
   geo.dispose();
  }
  draw(add);
  const out=new T.BufferGeometry();
  for(const [key,a] of Object.entries({position:positions,normal:normals,color:colors}))out.setAttribute(key,new T.Float32BufferAttribute(a,3));
  out.setIndex(indices);return out;
 }
 const body=build(add=>{
  const oval=(...v)=>add(sphere,...v),block=(...v)=>add(boxGeo,...v);
  block(ink,0,6.2,0,14.4,2.8,7.2);block(0x30313a,0,7.78,0,14,.44,7);
  oval(white,0,22.7,0,4.25,5.35,2.91);
  oval(red,0,19.1,0,4.4,1.32,2.98);
  oval(skin,0,27,0,1.92,2,1.83);oval(red,0,26.4,0,2.58,.39,2.16);
  for(const s of [-1,1]){
   const a=s*2.49;
   oval(skin,a,13.5,0,1.56,4.31,1.6);
   oval(0xe7d3b3,a,8.51,.49,1.81,.51,2.45);
   oval(0xbc9a75,a,9.29,.5,1.75,1.09,2.36);
   oval(0xe0c7a6,a,10.06,.96,1.68,.37,.65);
   oval(white,a,15.05,0,2.25,.52,2.31);
   oval(red,a,17.34,0,2.34,2.77,2.46);
   oval(white,s*4.57,17.32,.25,.24,2.23,.29);
   oval(skin,s*4.79,22.4,0,1.08,3.91,1.17,0,0,s*.15);
   oval(red,s*3.46,24.92,0,.56,1.82,1.62,0,0,s*.23);
   oval(skin,s*5.38,18.98,.17,1.06,1.33,1.03);
   oval(skin,s*4.29,30.42,0,.71,1.01,.54);
  }
  oval(skin,0,30.87,0,4.47,4.52,4.21);
  oval(0x211817,0,32.76,-.66,4.59,2.81,4.01);
  for(let i=0;i<17;i++){
   const x=(i-8)*.46;
   oval(0x211817,x,34.75-x*x*.114,.1+Math.sin(i),.44,i===8?1.25:.94,.46,0,0,-x*.13);
  }
  for(const s of [-1,1]){
   oval(0x512819,s*1.6,31.85,3.79,.76,.115,.13,0,0,-s*.07);
   oval(white,s*1.6,30.96,3.87,.7,.43,.22);
   oval(0x271810,s*1.58,30.97,4.04,.43,.43,.18);
   oval(white,s*1.58-.1,31.11,4.2,.114,.114,.07);
  }
  oval(skin,0,30.12,4.12,.47,.33,.32);
  oval(0x772b24,0,29.17,3.91,.92,.34,.15);
  oval(white,0,29.31,4.04,.65,.105,.04);
 });
 const wheel=build(add=>{
  const axle=(c,x,r,w)=>add(cyl,c,x,0,0,r,w,r,0,0,Math.PI/2);
  axle(0x15161c,0,5.28,2.77);
  for(const s of [-1,1]){
   axle(0x373b45,s*1.39,3.94,.17);axle(0x171c24,s*1.49,3.43,.13);
   axle(0x879099,s*1.57,.79,.1);
   for(let i=0;i<5;i++){
    const a=i*Math.PI*.4;
    add(boxGeo,0x454d57,s*1.57,2*Math.cos(a),2*Math.sin(a),.08,2.28,.29,a);
   }
  }
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16;
   add(boxGeo,0x282931,0,5.33*Math.cos(a),5.33*Math.sin(a),2.57,.11,.8,a);
  }
 });
 const cv=document.createElement('canvas');cv.width=256;cv.height=192;
 const c=cv.getContext('2d');c.textAlign='center';c.fillStyle='#a81821';c.font='bold 100px ChinatownSigns, serif';
 c.fillText('清華',128,103,245);c.font='bold 52px serif';c.fillText('– 1911 –',128,168);
 const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.76});
 const decal=new T.MeshBasicMaterial({map,alphaTest:.38}),led=new T.MeshBasicMaterial({color:0x53deff});
 const print=new T.PlaneGeometry(4.35,3.26,12,6),attr=print.attributes.position;
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),y=attr.getY(i);
  attr.setZ(i,2.91*Math.sqrt(1-(x/4.25)**2-(y/5.35)**2)+.036);
 }
 const bar=new T.BoxGeometry(11,.32,.1);
 const photoPlane=new T.PlaneGeometry(1,1),viewer=new T.Vector3();
 for(const p of routes){
  const root=new T.Group();root.name='Hoverboard • '+p.name+(p.partner?' • opposite rider':' • original rider');root.scale.setScalar(.0254);
  if(p.partner&&photoViews?.length===8){
   const frame=photoViews[0],mat=new T.MeshBasicMaterial({map:frame.texture,alphaTest:.35,side:T.FrontSide});
   p.photo=new T.Mesh(photoPlane,mat);p.photo.position.y=frame.centerY;p.photo.scale.set(frame.width,frame.height,1);
   p.photoFrame=0;root.add(p.photo);p.root=root;outdoorPedestrians.add(root);continue;
  }
  const logo=new T.Mesh(print,decal),light=new T.Mesh(bar,led);
  logo.position.y=22.7;light.position.set(0,6.63,3.62);
  root.add(new T.Mesh(body,cloth),logo,light);
  p.wheels=[-1,1].map(s=>{
   const tire=new T.Mesh(wheel,cloth);tire.position.set(s*8.6,5.4,0);root.add(tire);return tire;
  });
  p.root=root;outdoorPedestrians.add(root);
 }
 return (dt,controller)=>{
  (renderer.xr.isPresenting?renderer.xr.getCamera():camera).getWorldPosition(viewer);
  for(const p of routes){
   if(controller){const next={...p,spin:[...p.spin]};advanceRider(next,dt);if(controller.allow(p,p,next)){const state=p.crossingState;Object.assign(p,next);p.crossingState=state;}}else advanceRider(p,dt);
   p.root.position.set(p.x,p.y,p.z);p.root.rotation.y=p.yaw;
   if(p.photo){
    const angle=Math.atan2(viewer.x-p.x,viewer.z-p.z)-p.yaw,frameIndex=photoRiderFrame(angle);
    p.photo.rotation.y=angle;
    if(frameIndex!==p.photoFrame){const f=photoViews[frameIndex];p.photo.material.map=f.texture;p.photo.scale.set(f.width,f.height,1);p.photo.position.y=f.centerY;p.photoFrame=frameIndex;}
   }else for(let j=0;j<2;j++)p.wheels[j].rotation.x=p.spin[j];
  }
 };
}
let photoRiderViews=null;
try{photoRiderViews=await loadPhotoRiderViews(T);}catch(e){console.warn('Photo riders unavailable; retaining original 3D rider fallback',e);}
const updateHoverboards=createHoverboardRiders(photoRiderViews);
let updateKings;
createKings(T,outdoorPedestrians,batches.get(sidewalk)).then(update=>{updateKings=update;}).catch(error=>console.warn('King pedestrians unavailable',error));

const updateStreetLife=streetLife();
function tick(time,frame){const rawDt=clock.getDelta(),dt=Math.min(rawDt,.05);
 const pad=desktopPad(),padEnabled=started&&mode==='first'&&!renderer.xr.isPresenting&&!xrBusy&&!riding&&$('panel').hidden;
 if(padEnabled){yaw-=pad.lookX*2.15*dt;pitch=clamp(pitch-pad.lookY*1.75*dt,-1.27,1.27);if(pad.interact&&!padInteractDown)interact();}
 padInteractDown=pad.interact;
 // XR frames can be slower than 20 Hz. Advance the city using bounded physics steps
 // rather than losing time; desktop timing and media/UI update cadence stay unchanged.
 const {steps:worldSteps,step:worldStep}=renderer.xr.isPresenting?movementFrame(rawDt):{steps:1,step:dt};
 const worldDt=worldSteps*worldStep;
 const pedestriansActive=crossingController.setPedestriansEnabled(weatherEffects.mode!=='rain');
 outdoorPedestrians.visible=pedestriansActive;
 const viewCamera=renderer.xr.isPresenting?renderer.xr.getCamera():camera;
 for(let worldTick=0;worldTick<worldSteps;worldTick++){
  const dt=worldStep;
  streetTime+=dt;
  crossingController.begin();
  if(pedestriansActive){
   advanceStreetWalkers(streetWalkers,pedestrianTime+=dt,crossingController,dt);
   fallbackStreetCrowd?.update();blockWalkers?.update(dt,crossingController);
   updateHoverboards(dt,crossingController);
   animateStreet?.(pedestrianTime,viewCamera,crossingController,dt);
   cobaltWalker?.update(dt,viewCamera,crossingController);
   newTask21Characters?.update(dt,viewCamera,crossingController);
   cyberTrio?.update(dt,viewCamera,crossingController);
   futureMen?.update(dt,viewCamera,crossingController);
   updateKings?.(dt,viewCamera,crossingController);
  }
  crossingController.advance(dt);
  for(const c of cars)c.g.userData.roll(c.moved);
 }
 for(const c of cars){const p=c.pose;c.g.position.set(p.x,0,p.z);c.g.rotation.y=p.yaw;if(c.kind==='bus')c.g.visible=c===riding||!(c.warpRemaining>0||c.warpTargetDistance!=null);}
 if(renderer.xr.isPresenting){updateXR(rawDt,frame);$('prompt').hidden=true;near=null;}
 else if(riding){near=null;updateRide(dt);}
 else if(mode!=='orbit'&&$('panel').hidden){const f=Number(active('forward'))-Number(active('back'))-(padEnabled?pad.moveY:0),s=Number(active('right'))-Number(active('left'))+(padEnabled?pad.moveX:0),spd=(active('run')||(padEnabled&&pad.run)?7:3.7)*dt/Math.max(1,Math.hypot(f,s));let dx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)*spd,dz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)*spd;const nx=clamp(pos.x+dx,bounds.minX,bounds.maxX),nz=clamp(pos.z+dz,bounds.minZ,bounds.maxZ);if(!blocked(nx,pos.z,rects))pos.x=nx;if(!blocked(pos.x,nz,rects))pos.z=nz;
 if(inChessRoom())chessEntered=true;
 if(!inChessRoom()&&chessEntered){chessEntered=false;chessHold=null;marketChess.game.clearSelection();if(chessOpen())closePanel()}
 near=nearParkChess()?parkVRChess:chessMenuAvailable()?marketChess:realLocations.find(p=>Math.hypot(pos.x-p.entry.x,pos.z-p.entry.z)<4.5||Math.hypot(pos.x-p.x,pos.z-(p.z-15))<6)||shops.find(s=>Math.hypot(pos.x-s.entry.x,pos.z-s.entry.z)<3.6||Math.hypot(pos.x-s.counter.x,pos.z-s.counter.z)<4);$('prompt').hidden=!near||parkChessActive;if(near)$('prompt').textContent=(near===marketChess||near===parkVRChess?'':keyName(keys.interact)+' · ')+near.name+(near===parkVRChess?(parkChessActive?' — Chess settings':' — Open chess view'):near===marketChess?(chessOpen()?' — Hide menu':' — Menu · '+marketChess.game.message):near.id?' — View building information':near.hasClerk?' — View menu / greet clerk':' — View menu');const availableCar=nearestRideCar();if(availableCar&&(!near||(!parkChessActive&&near!==parkVRChess&&near!==marketChess&&availableCar.kind==='bus'))){$('prompt').hidden=false;$('prompt').textContent=keyName(keys.interact)+' · Ride '+availableCar.name;}
 }
 else{$('prompt').hidden=true;near=null;}
 if(playerStance==='prone'){near=null;$('prompt').hidden=true;}
 if(parkChessActive&&(riding||mode!=='first'||renderer.xr.isPresenting))leaveParkChess();
 if(jumpTime<JUMP_DURATION)jumpTime=Math.min(JUMP_DURATION,jumpTime+dt);
 {const clip=!renderer.xr.isPresenting&&!riding&&mode!=='orbit'&&playerStance==='prone'?.005:.1;if(camera.near!==clip){camera.near=clip;camera.updateProjectionMatrix();}}
 if(renderer.xr.isPresenting){player.visible=false;}
 else if(xrBusy&&camera.parent===xrRig){}
 else if(riding){}
 else if(mode==='orbit'){if(!started)orbitAngle+=dt*.048;camera.position.set(orbitCenter.x+Math.sin(orbitAngle)*orbitZoom,orbitZoom*.76,orbitCenter.z+Math.cos(orbitAngle)*orbitZoom);camera.lookAt(orbitCenter);}
 else{const forward=new T.Vector3(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));const floor=playerFloor(),lift=jumpOffset(jumpTime),base=new T.Vector3(pos.x,(playerStance==='prone'?floorRobotBase(floor):floor)+EYE_HEIGHT[playerStance]+lift,pos.z);if(mode==='third'){const floorMode=playerStance==='prone',follow=floorMode?.22:4;const behind=new T.Vector3(Math.sin(yaw)*follow,floorMode?.045:playerStance==='sit'?1.3:2.3,Math.cos(yaw)*follow);if(blocked(pos.x+behind.x,pos.z+behind.z,rects,floorMode?.025:.2))behind.multiplyScalar(.25);camera.position.copy(base).add(behind);camera.lookAt(base.clone().addScaledVector(forward,floorMode?.15:6));}else{camera.position.copy(base);camera.lookAt(base.clone().add(forward));}player.position.copy(pos);player.position.y=floor+lift;player.rotation.y=yaw;}
 // Player appearance is independent of NPC routes and hidden in first person, VR and vehicles.
 const showAvatar=started&&mode==='third'&&!riding&&!renderer.xr.isPresenting&&!xrBusy;
 const avatarReady=avatarView.tick({x:player.position.x,y:player.position.y,z:player.position.z,yaw,stance:playerStance,visible:showAvatar,camera:viewCamera,dt});
 player.visible=showAvatar&&!avatarReady;
 guestOnline.tick(viewCamera,dt);
 if(performance.now()-lastMap>200){lastMap=performance.now();const currentAlley=alleyAtPosition(pos.x,pos.z,4);const locationLabel=currentAlley?currentAlley.name+' · Southbound':identify(pos.x,pos.z);if($('street').textContent!==locationLabel)$('street').textContent=locationLabel;
 const miniVisible=!renderer.xr.isPresenting&&!document.body.classList.contains('menu-hidden');
 if(shouldRedrawMiniMap(lastMapPosition,pos,miniVisible)){drawMap($('miniCanvas'));lastMapPosition={x:pos.x,z:pos.z};}
 if(!miniVisible)lastMapPosition=null;if(started&&!vrFailure&&!xrBusy)$('status').textContent=renderer.xr.isPresenting?'VR · Left stick walk · Right stick turn · Index controls':riding?riding.name+' · Passenger only · Mouse to look · '+keyName(keys.interact)+' to exit':mode==='orbit'?'City view · drag to orbit · scroll to zoom':playerStance==='prone'?'Floor robot · Movement only · Z / X / Space to exit':parkChessActive?'Chess · WASD move · Drag empty space or right-drag to look · Left-drag pieces · Z/X/C stance · Space jump':(mode==='third'?'Third person':'First person')+' · '+(document.pointerLockElement?'Esc to release mouse':'Click scene to look')+' · Z/X/C stance · Space jump';}
 if(pedestriansActive)cornerCleaners?.update(pedestrianTime,viewCamera);
 updateStreetLife(worldDt);updateGarden(streetTime);
 marketTV?.update(camera,started&&mode!=='orbit'&&!riding&&!renderer.xr.isPresenting);
 clayTV?.update(camera,started&&mode!=='orbit'&&!riding&&!renderer.xr.isPresenting);
 waymoTV.update(camera,!!riding&&riding.kind!=='bus'&&!renderer.xr.isPresenting);
 if(parkChessHold?.controller)parkChessDrag(null,parkChessHold.controller);
 const cycleState=dayNight.update(performance.now(),viewCamera,mode==='orbit'?cityCenter:pos,{cityView:mode==='orbit',wallTime:sfWeather.wallTime(),sunArtworkOpacity:weatherEffects.sunArtworkOpacity,sunRaysVisible:weatherEffects.sunRaysVisible,sunOcclusion});
 fireworkState=cycleState;for(let worldTick=0;worldTick<worldSteps;worldTick++)fireworks.update(worldStep,cycleState);
 fireworksButton.disabled=!nightAllowsFireworks(cycleState);fireworksButton.textContent=fireworks.active?'Stop fireworks':'Fireworks 2027';
 {const dt=worldDt,viewCamera=renderer.xr.isPresenting?xrWeatherAnchor:camera;weatherEffects.update(dt,viewCamera,{night:cycleState.night,hemi,sun,showRain:mode!=='orbit'&&!riding&&!inChessRoom()});
 surfaceWeather.update(dt,weatherEffects.state);}
 // Share surface detail and lightweight night fill with the clear VR profile.
 // Keep desktop-only lights and shadow passes off in XR; touch desktop unchanged.
 const desktopVisuals=desktopFinePointer.matches&&!renderer.xr.isPresenting&&!xrBusy;
 const vrVisuals=renderer.xr.isPresenting&&activeVRQuality.detail;
 if(vrVisuals){const level=vrFrameGovernor.sample(time,renderer.xr.getSession()?.frameRate);if(level!==null)renderer.xr.setFoveation(vrAdaptiveFoveation(activeVRQuality.foveation,level));}
 vrSurfaceDetail.value=vrVisuals&&vrFrameGovernor.level===0?1:0;
 desktopDetail.value=desktopVisuals||(vrVisuals&&vrFrameGovernor.level===0)?1:0;
 if((desktopVisuals||vrVisuals)&&cycleState.night){hemi.intensity*=1.42;sun.intensity*=1.13;renderer.toneMappingExposure*=1.10;}
 const immersive=renderer.xr.isPresenting;
 vrLampBulbs.visible=immersive&&cycleState.night&&mode!=='orbit';
 updatePCStreetLighting(streetLampCount(desktopVisuals,immersive,cycleState.night,mode!=='orbit'),pos,time);
 if(vrVisuals&&time>=nextVRTextureScan){nextVRTextureScan=time+8000;vrTextureClarity.scan(scene,renderer.capabilities.getMaxAnisotropy());vrSharpMaps.scan(scene);}
 const desktopShadows=desktopVisuals&&mode!=='orbit'&&!cycleState.night&&weatherEffects.sunRaysVisible&&desktopPilotContains(pos.x,pos.z);
 if(renderer.shadowMap.enabled!==desktopShadows){renderer.shadowMap.enabled=desktopShadows;sun.castShadow=desktopShadows;}
 viewCamera.getWorldPosition(soundListener);viewCamera.getWorldDirection(soundForward);
 const wildlifeHidden=cycleState.night||weatherEffects.mode==='rain';
 {const dt=worldDt;parkPigeons.update(dt,mode==='orbit'?null:pos,wildlifeHidden);
 pyramidPlayground.pigeons.update(dt,mode==='orbit'?null:pos,wildlifeHidden);}
 citySound.update({rain:weatherEffects.state.rain,cars,pigeonGroups:[parkPigeons,pyramidPlayground.pigeons],wildlifeHidden,listener:soundListener,forward:soundForward,active:started&&mode!=='orbit',sheltered:!!riding||inChessRoom()});
 if($('light').textContent!==cycleState.label)$('light').textContent=cycleState.label;
 const skyAngle=cycleState.skyAngleDegrees.toFixed(1),skyTitle='Sky rotation: '+skyAngle+'° · Cycle Auto, Day, Night, Real Time (San Francisco)';
 if($('light').title!==skyTitle)$('light').title=skyTitle;
 waymoLights.setPerformanceMode(renderer.xr.isPresenting);
 waymoLights.update(viewCamera,crossingController.people(),riding,streetTime);
 // Respond to sustained slow frames, never to an isolated hitch or during VR.
 const scale=renderGovernor.sample(time,!document.hidden&&!renderer.xr.isPresenting&&!xrBusy);
 if(scale!==null)renderer.setPixelRatio(scale);
 renderer.render(scene,camera);
}renderer.setAnimationLoop(tick);







