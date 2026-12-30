// Chinatown C.0.1 — Task 36 editable sky art.
// Keep null to use the original procedural 4K Milky Way.
// To use an edited PNG, upload a 4096x2048 equirectangular image to
// public/assets/sky/your-image.png and set this to './assets/sky/your-image.png'.
// The top of the PNG is north; left and right edges must join seamlessly.
export const SKY_TEXTURE_URL=null;

// Optional independent night-sky objects. Nothing is added by default.
// Longitude is 0..360°, latitude is -90..90°, radius is in game units.
// Supported kinds: 'star', 'planet', 'satellite'. Every object rotates with the sky.
// Example (remove comment marks only when ready):
// {name:'Planet 1',kind:'planet',longitudeDeg:130,latitudeDeg:28,radius:12,color:0xc9a178},
// {name:'Satellite 1',kind:'satellite',longitudeDeg:30,latitudeDeg:50,radius:5,color:0xc9d4df}
export const SKY_OBJECTS=[];
