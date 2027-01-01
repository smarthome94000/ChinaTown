# Chinatown C.0.1 — Task 40: rounded player avatar refinement
2026-12-31

## Models created
BlueBoy_Refined.glb and BlackBoy_Refined.glb. Original stylized rounded 3D reinterpretations of the provided block-avatar references: navy jacket and blue undershirt; charcoal outfit and diagonal cyan/silver accent. Human-like head silhouette, rounded neck, shoulder, forearm, knee and footwear geometry. Smooth normals and blended skin weights at elbows/knees. Hands have shaped fingers, but individual fingers are not separately jointed.

Both GLBs are self-contained material-based models with a single skinned mesh, 19 named humanoid joints and 15 material primitives. Height approximately 1.79 m. Blue Boy: 21,548 triangles; Black Boy: 21,516 triangles. These are near-player prototype models, not an optimized crowd LOD; their final headset performance has not been benchmarked.

Clips: Idle, Walk, Run, Wave, Crouch, Reach (in-place demonstration animations). Blender 4.3.2 exported and re-imported both models; all 19 joints and six clips on each were verified. The movement preview uses Blue Boy's Wave and Black Boy's Reach. The models are GLB, not VRM certified. Live tracking, IK, foot planting, independent finger tracking, dynamic collision and networking are not implemented here.

## Detailed proposed character-controller integration
Chinatown uses Three.js 0.170.0 and a vendored GLTFLoader. Preserve the existing engine, world coordinates, navigation/collision system, stances and online guest UI while testing a local avatar controller. Keep movement and rendering separate:
1. Read keyboard/controller input, convert to horizontal camera-relative forward/right vectors, normalize diagonal input, apply deadzone to analog stick. Use calibrated floor-relative WebXR grip poses and actual handedness.
2. Advance kinematic movement in fixed 1/60 s steps with an accumulator and maximum catch-up limit. Smooth acceleration and release through exponential damping: v += (target-v)*(1-exp(-k*dt)). A proof calculation with 3 seconds input at 2.8 m/s and 3 seconds release at 60 Hz yielded 8.304532323651125 m at each render rate 30, 60, 72, 90, 120, 144 Hz (360 simulation ticks). This isolated result is not proof of collision or network determinism.
3. Keep velocity/collider and the visual avatar root distinct. Initially retain existing Chinatown floor and wall detection; use swept capsule collision, slope projection, step-up, head clearance and ground snapping only after focused regression tests. A new physics dependency (e.g. Rapier) is optional, not required simply to animate an avatar.
4. Blend Idle/Walk/Run from actual speed using Three.js AnimationMixer, crossfade approximately 0.15–0.25 sec as initial tuning. Map Crouch to appropriate grounded state only after reviewing existing Z stand, X sit and C prone/ground-robot controls. Add Jump/Fall/Landing clips later; do not treat the existing demonstration clips as a full locomotion system. Ensure stride duration matches speed to reduce skating.
5. Solve head/hips, then two-link arm IK, then leg foot placement where available. Use avatar-local targets and clamp reach; choose stable elbow/knee pole vectors, constrain joints and blend tracked/animated poses. Track grip poses rather than ray poses; identify left/right from handedness. Apply first-person head masking only to local view. Use renderer.setAnimationLoop for WebXR. Ensure parent/local bone conversions and matrix updates are consistent.
6. For desktop, use idle and gait animations; for headset, apply tracked head/hands and procedural body/feet. Full-body tracking requires compatible device/browser capability; no assumption of real tracked feet.
7. Existing guest position sync is every 250 ms; add an optional timestamped pose channel at higher cadence, validated ranges and normalized quaternions; interpolate remote poses; retain previous position-only client compatibility. Do not transmit raw camera/mic data.
8. Test in a separate area: 30–144 Hz fixed-step consistency, headset calibration and grip-hand mapping, reach limits, turning/recenter, stairs/curbs, crouch/jump, tracking loss, existing avatar IDs, guest rooms, first/third person camera, no crosshair outside chess, CPU/GPU profiling on standalone headset. Add LOD and benchmark before deploying widely.

## Preserved / deferred
The previous block geometry prototypes remain unchanged. The three girl reference skins remain for later. C-button ground-avatar transition is notes only. No GitHub modification or Render publication during this prototype.

## Rebuild
Blender 4.3.2:
blender -b --factory-startup --python build_refined_avatars.py -- /absolute/output/directory
