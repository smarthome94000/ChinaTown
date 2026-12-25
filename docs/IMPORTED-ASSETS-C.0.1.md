# C.0.1 user-provided environment assets

The owner supplied an Android APK and confirmed ownership and permission to reuse its assets. The APK uses Unity 5.1.3f1 and split serialized files. Individual meshes were exported as compressed OBJ geometry, paired with the texture atlases referenced by their original materials, and placed in the independently constructed Chinatown street grid. No original level layout, scripts, music, weapon models, or APK executable are included.

- 2 building models (closed/exterior-only, scaled to the existing lots).
- Park lamp, bench, hydrant, newsstand and bin.
- Two texture atlases. Building atlas is resized to 512×512 and both atlases encoded as WebP for web delivery.
- Procedural fallbacks on asset-load errors.

Game direction: default peaceful walking and shop exploration, with an optional separate action mode requested by the owner; action mode is not implemented in this asset milestone. The 32-block map, gate and shop interactions are preserved.
