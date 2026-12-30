// Task 41: restrained, texture-coloured emission, only while global Night mode is on.
export const PARK_CHESS_GLOW=Object.freeze({table:.24,lawn:.24,body:.23,face:.34});
export function createParkChessGlow(){
 let night=false;
 const strengths=new Map();
 function register(material,emissiveMap,kind){
  const intensity=PARK_CHESS_GLOW[kind];
  if(intensity===undefined)throw new Error('Unknown park chess glow material: '+kind);
  material.emissive.set(0xffffff);
  material.emissiveMap=emissiveMap;
  material.emissiveIntensity=night?intensity:0;
  material.needsUpdate=true;
  strengths.set(material,intensity);
  return material;
 }
 function setNight(on){
  night=Boolean(on);
  for(const [material,intensity] of strengths)material.emissiveIntensity=night?intensity:0;
 }
 return {register,setNight};
}
