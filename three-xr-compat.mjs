// Three r170 otherwise selects projection layers based on renderState.layers existing,
// even when the session did not negotiate the layers feature. Cyber Chess uses XRWebGLLayer.
export function patchThreeXR(source){
 const original='if ( session.renderState.layers === undefined ) {';
 const fixed='if ( session.renderState.layers === undefined || ! session.enabledFeatures?.includes( \'layers\' ) ) {';
 if(source.split(original).length!==2)throw new Error('Unexpected Three WebXRManager version; review compatibility patch');
 return source.replace(original,fixed);
}
