# Chinatown C.0.1 / Task 40 — Block Avatar Prototype
Date: 2026-12-31

## Completed: Blue Boy first, Black Boy second
- BlueBoy.glb: 192 triangles; original provided 64×32 blue boy skin, classic mirrored left limbs.
- BlackBoy.glb: 254 triangles; original provided 64×64 black boy skin, independent left limbs and outer texture layer with opaque-white padding omitted from geometry (source texture preserved).
- Both are self-contained GLB 2.0 models with embedded PNG textures; nearest-neighbor texture sampling.
- Both have 19 named humanoid joints, rigid segmented skin weights, and Idle, Walk, Wave and Crouch demonstration clips.
- Prototype height: 1.76 m, floor at Y=0, front +Z; adjust height during player calibration.
- Blender 4.3.2 successfully imported both models and confirmed armatures with 19 bones and four animation actions each.
- GLB, not a certified VRM export. Live WebXR tracking, dynamic IK, planted footsteps, head visibility, and multiplayer pose syncing are not implemented in these asset files. Demo motions are not headset tracking or final locomotion; joints may meet or overlap at extreme bends.

## Deferred by user
Three original girl skins remain saved as references; no model build requested for them yet:
- the_hd_skin_girl_lol.webp
- anime_girl_cute.webp
- kawaii_girl_HD.webp
Reference turnaround: Block_Avatar_10_View_Asset_Sheet.webp.

C-button ground/avatar transition: notes only, later task. Two additional C-button reference textures:
- 1 (5).png
- 1 (3).webp
Preserve current C-button behavior until the later task is authorized.

## Next integration
Existing Chinatown version uses Three.js 0.170.0 and a vendored GLTFLoader. Import the GLB with GLTFLoader, use AnimationMixer for demonstration clips, and drive the named arm/leg joints with an isolated IK controller. Calibrate headset height, use WebXR grip poses by handedness, and apply two-bone IK and foot grounding before rendering. Maintain existing desktop and guest-avatar fallbacks. Upgrade guest pose synchronization only after a local prototype is validated. Do not change published city until approved.

## Rebuild
The included Python builder requires Pillow. Run:
python build_blue_boy.py BlueBoy_skin.webp BlueBoy.glb
python build_blue_boy.py BlackBoy_skin.png BlackBoy.glb

No files have been changed in the Chinatown GitHub repository or deployed to Render.
