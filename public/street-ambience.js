// Task 73: alternate ambience follows named streets and picks once per crossing.
import {STEP_X,STEP_Z,northSouth,eastWest} from './layout.js';
export const STREET_CROSSING_RADIUS=15;
export const STREET_VARIANTS=Object.freeze({
 ns:Object.freeze([4,5,6,3,5,1,2]),
 ew:Object.freeze([5,1,6,1,4,2,6,4,3,2,3])
});
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
const details=(axis,index)=>({axis,index,id:axis+':'+index,name:(axis==='ns'?northSouth:eastWest)[index],variant:STREET_VARIANTS[axis][index]});
export function streetLocation(listener){
 if(!Number.isFinite(listener?.x)||!Number.isFinite(listener?.z))return null;
 const col=clamp(Math.round(listener.x/STEP_X),0,northSouth.length-1),row=clamp(Math.round(-listener.z/STEP_Z),0,eastWest.length-1);
 const dx=Math.abs(listener.x-col*STEP_X),dz=Math.abs(listener.z+row*STEP_Z);
 return {ns:details('ns',col),ew:details('ew',row),dx,dz,crossing:dx<=STREET_CROSSING_RADIUS&&dz<=STREET_CROSSING_RADIUS};
}
export function variantSpec(variant){
 if(!Number.isInteger(variant)||variant<1||variant>6)return null;
 return {baseClip:Math.ceil(variant/2),volume:variant%2?.8:.85};
}
export function createStreetAmbienceSelector(random=Math.random){
 let crossing=null,chosen=null,current=null;
 return {
  select(listener){
   const l=streetLocation(listener);if(!l)return null;
   if(l.crossing){
    const key=l.ns.id+'|'+l.ew.id;
    if(crossing!==key){crossing=key;chosen=random()<.5?l.ns:l.ew;}
    current=chosen;
   }else{
    crossing=null;chosen=null;
    // A small deadband prevents oscillation in the middle of a block.
    if(current?.id===l.ns.id&&l.dx<=l.dz+2)current=l.ns;
    else if(current?.id===l.ew.id&&l.dz<=l.dx+2)current=l.ew;
    else current=l.dx<=l.dz?l.ns:l.ew;
   }
   return {...current,...variantSpec(current.variant)};
  }
 };
}
