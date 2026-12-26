// Street-facing retail trim. X faces run along north-south roads, Z faces along east-west roads.
export const CANOPY_RED='#a92c29',CANOPY_WHITE='#f4efe3';
export function canopyParts(x,z,w,d,axis,side){const span=axis==='x'?d:w,face=axis==='x'?x+side*w/2:z+side*d/2;return Array.from({length:9},(_,i)=>{const u=(i-4)*span/9,c=i%3===0?CANOPY_WHITE:CANOPY_RED;return axis==='x'?[face+side*.75,3.02,z+u,1.8,.16,span/9,c]:[x+u,3.02,face+side*.75,span/9,.16,1.8,c]});}
export function streetSide(k){return k===0?-1:k===2?1:0;}
export function sideStorefront(x,z,w,d,side){const face=x+side*w/2,p=[];const panel=(offset,y,along,thickness,h,width,c)=>p.push([face+side*offset,y,z+along,thickness,h,width,c]);
 // Closed street-level display glazing and framed door, aligned with the existing shops.
 panel(.07,1.43,0,.14,2.86,d-.56,'#b19b7a');
 for(const along of [-d/3,d/3]){
  panel(.17,1.55,along,.12,2.45,d/3-.52,'#47605d');
  panel(.25,1.55,along,.07,2.45,.095,'#c5c0ad');
  panel(.25,.44,along,.10,.19,d/3-.35,'#b7a68a');
 }
 panel(.17,1.43,0,.12,2.70,d/3-.65,'#526e70');
 panel(.25,1.43,0,.08,2.70,.12,'#d7c3a6');
 for(const along of [-.27,.27])panel(.32,1.30,along,.08,.48,.085,'#c5ad83');
 // Recess the north–south trim behind the shop sign face (offset .24).
 // Previously its outer edge was .27 and visibly covered the lettering.
 panel(.075,3.82,0,.15,.28,d,'#d5c4a1');
 p.push(...canopyParts(x,z,w,d,'x',side));
 return {parts:p,sign:{x:face+side*.18,y:3.35,z,w:d*.85,h:.86,rotation:side*Math.PI/2}};
}
