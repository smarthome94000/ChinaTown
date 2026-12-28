import {STEP_X,STEP_Z} from './layout.js';
import {nsRules,ewRules,commercial} from './road-rules.js';
// Centre-to-centre spacing includes estimated shoulder half-widths.
export const separation=.23+.17+.3048;
export const shift=child=>.3048+(child?1:-1)*separation/2;
export function laneCoordinate(fixed,ns,child=false){
 const step=ns?STEP_X:STEP_Z;
 const commercialLane=!ns&&Math.abs(fixed+commercial.row*step)<9;
 const i=Math.round((ns?fixed:-fixed)/step);
 const center=commercialLane?-commercial.row*step:(ns?1:-1)*i*step;
 const half=commercialLane?commercial.half:(ns?nsRules:ewRules)[i].half;
 return center+Math.sign(fixed-center)*(half+(half===4?2:3.5)+shift(child));
}
export function lane(route,child=false){
 return {...route,fixed:laneCoordinate(route.fixed,route.ns,child)};
}
