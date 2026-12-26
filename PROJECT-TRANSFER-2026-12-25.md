# Chinatown C.0.1 — Project transfer (2026-12-25)

## Source and deployment
Repository: https://github.com/smarthome94000/ChinaTown (main).
Latest confirmed live code: 963efc9bd6406cd4433f49c05ebb7ed9832a83c7.
Public URL: https://chinatown-c01.onrender.com/ — retain original URL; rename canceled.
Render static service srv-dcndr16c6qcc73d3b38g, name chinatown-94108, slug chinatown-c01, autoDeploy enabled, main, build npm ci && npm test && npm run build, publish dist. Latest confirmed live deploy dep-dcnjdprtqb8s73d9fovg.

## World
10 × 6 blocks, start Bush and Grant, Grant centered, Sutter southern boundary, Bush one block north, Dragon Gate north of Bush beyond sidewalk. Stockton and Grant north–south; California, Sacramento, Clay, Washington, Jackson, Pacific, Broadway east–west reference streets. North–south sidewalks three times wider; east–west unchanged. Four-direction signs at all 77 intersections, independent pole west of traffic signal, sign height 7.2, signal 3.6. Eight shops, ten autonomous cars (five white, five light blue), 98 pedestrians with face/clothing upgrades. V toggles first/third person. Peaceful exploration baseline, clerk/cashier interactions; violence optional future idea, not confirmed. Dragon Gate reference 18 views (16 rotation plus top/bottom); cybernetic avatar canceled.

## Technology and VR
Three.js r170, WebGL2, WebXR immersive-vr through browser OpenXR. Godot migration not confirmed. Files: public/game.js, public/vr-session.js, public/index.html, build.mjs, three-xr-compat.mjs, test/vr-session.test.js, serve.mjs.
Cyber Chess reference: https://github.com/smarthome94000/Cyber-Chess and https://cyber-chess-4.onrender.com/ — SteamVR works on same headset/browser. Chinatown phone VR works; SteamVR still fails after latest deployment. Reference uses WebGL1 xrCompatible, requestSession immersive-vr optional local-floor, makeXRCompatible, XRWebGLLayer, local fallback. Chinatown WebGL2 uses same initial session request; Three manages session, build patch uses base layer unless layers negotiated. Local fallback height 1.67.
Commit 66dc6f341bed44a8380633740a239bc8b44e701e establishes render layer before requesting local-floor. Commit 963efc9 adds fresh-click basic immersive retry and native browser error diagnostics. Earlier NotSupportedError occurs before rendering; latest exact error unknown. OpenXR API layers GUI empty and x64 runtime data unavailable; optional layers not required. Registry query suggested but result not provided. Do not change working SteamVR setup without evidence.

## Next steps (not implemented)
1. Minimal floor/cube WebXR page on same origin, no city assets; compare security context, permissions, support probe, raw errors and stages against Cyber Chess.
2. If minimal scene works, one-block Dragon Gate test; profile frame time, draw calls, triangles, texture memory and loading.
3. Retain full 60-block map; stream chunks, unload distant geometry, instancing, LOD, proposed 20 nearby NPCs and four cars in VR, simplified shadows. Map size is hypothesis, not established cause.
4. Run npm test and npm run build; verify live commit; test desktop, phone VR, headset entry, tracking, controllers, walking, gate placement and chunk transitions. User tests physical headset.
5. Preserve existing features, show previews, save active checkpoints approximately every 15 minutes and milestones, commit and publish. Inspect source before edits; do not start over. Correct stale README URL-change note if present.

## Transfer
git clone https://github.com/smarthome94000/ChinaTown.git
Then cd ChinaTown, npm ci, npm test, npm run build.
This is a text handoff, not a source or binary asset archive. No credentials included.
