// Golden Harvest Market wall art. Coordinates are metres; textures are user-supplied originals.
const artRoot='./assets/market-wall-art/';
export function marketWallArtLayout(x,z,w,d,floorY=.176){
 const ceiling=3.8, back=z-d/2, west=x-w/2, face=z+d/2, offset=.23;
 const northWidth=w-.45-.10, northHeight=ceiling-floorY-.10;
 const ratios=[1609/977,1536/1024], sum=ratios[0]+ratios[1];
 const widths=ratios.map(r=>northWidth*r/sum);
 const northY=floorY+.05+northHeight/2;
 const north=[
  {file:'north-tournament.webp',x:x-northWidth/2+widths[0]/2,y:northY,z:back+offset,width:widths[0],height:northHeight,rotation:0},
  {file:'north-club.webp',x:x+northWidth/2-widths[1]/2,y:northY,z:back+offset,width:widths[1],height:northHeight,rotation:0}
 ];
 // The existing shelves span z-6 through z-2. Facing west, positive z is left.
 const minZ=z-2+.3,maxZ=face-.3,gap=.3,top=ceiling-.3048;
 const size=Math.min(top-floorY-.3,(maxZ-minZ-gap)/2,2.9);
 const mid=(minZ+maxZ)/2;
 const westArt=[
  {file:'west-board-99.webp',x:west+offset,y:top-size/2,z:mid+(size+gap)/2,width:size,height:size,rotation:Math.PI/2},
  {file:'west-table-199.webp',x:west+offset,y:top-size/2,z:mid-(size+gap)/2,width:size,height:size,rotation:Math.PI/2}
 ];
 return [...north,...westArt];
}
export function addMarketWallArt(T,scene,x,z,w,d,floorY){
 const loader=new T.TextureLoader();
 for(const p of marketWallArtLayout(x,z,w,d,floorY)){
  const map=loader.load(artRoot+p.file);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const mesh=new T.Mesh(new T.PlaneGeometry(p.width,p.height),new T.MeshBasicMaterial({map,toneMapped:false}));
  mesh.name='market-wall-art:'+p.file;
  mesh.position.set(p.x,p.y,p.z);mesh.rotation.y=p.rotation;scene.add(mesh);
 }
}
