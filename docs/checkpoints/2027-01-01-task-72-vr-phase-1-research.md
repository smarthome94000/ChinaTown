# Chinatown C.0.1 — Task 72: VR Performance and Immersion
Checkpoint: January 1, 2027 (Pacific). Research and planning only; no runtime changes.

## Reference and scope
Continue the existing smarthome94000/ChinaTown main repository and https://chinatown-c01.onrender.com/. Do not create a second game. The user-provided Phase 1 screenshot, `phase 1.webp`, is retained in the user's ChatGPT saved files, not republished to this public repository. It shows a nighttime park/street view with lit windows, storefronts, cars, an outdoor TV, Milky Way sky and a turquoise laser beam. Preserve those visual features and working interactions.

## Phase 1 — Performance (first priority)
- Profile actual SteamVR/Valve headset behavior and standalone WebXR where available. Compare frame times, dropped frames, draw calls, triangles, texture memory estimates, and collision-safe movement speed before and after changes. Target stable headset-native refresh where supported (72–90 FPS is an initial Quest-class target, not an achieved result or universal guarantee).
- Instance repeated windows, streetlights, simple building components and distant traffic/props by compatible mesh and material. Preserve independent vehicle movement, lights and collision behavior; batch spatially to retain culling.
- Use KTX2/Basis GPU-compressed textures and evaluate Meshopt/Draco GLB delivery; measure decode/load and memory tradeoffs, avoid unnecessary quality loss.
- Use distance-based LOD/culling, simpler shaders for distant objects, adjustable supported WebXR foveation and render resolution. Avoid assuming a fixed draw-call budget guarantees performance.
- Retain current desktop and phone controls, existing SteamVR movement fixes, traffic routes and all current game features. Test in VR and desktop; do not claim hardware results until observed.

## Phase 2 — Visual realism
- Consider baking static ambient occlusion/indirect shading and using lightweight lights or lightmaps, low-resolution HDR reflections, and subtle atmospheric depth. Don't bake a permanent day or night appearance.
- Preserve all day/night/time/weather modes, dynamic headlights and taillights, window illumination, sky and laser effects, storefronts and outdoor TV.

## Phase 3 — Immersion and comfort
- Build on Task 73 spatial audio; preserve distance fades and rain/night bird exclusions. Evaluate hand tracking, primitive physics colliders, haptics where supported, crisp world-space UI, optional snap turning, teleportation and movement vignette.
- Prioritize frame stability over adding expensive systems. Keep current locomotion available.

## Acceptance and handoff
Use the screenshot as a visual baseline for a before/after comparison. Work incrementally and regress weather, traffic, TV, chess, audio, and VR controls after each change. Target stable presentation with no noticeable loss of near-field quality; performance and visual acceptance are pending testing.
