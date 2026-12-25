import {cp,mkdir} from 'node:fs/promises';
await mkdir('dist/vendor',{recursive:true});
await cp('public','dist',{recursive:true});
await cp('node_modules/three/build/three.module.js','dist/vendor/three.module.js');
await cp('node_modules/three/LICENSE','dist/vendor/THREE-LICENSE');
