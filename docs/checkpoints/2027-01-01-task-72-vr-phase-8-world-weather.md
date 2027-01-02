# Chinatown C.0.1 — Task 72 · Phase 8: VR world timing and precipitation
**Date:** Friday, January 1, 2027 (Pacific). **Status:** published and user-confirmed VR rain/snow working. Documentation only; do not redeploy merely for this checkpoint.

## Recovery point
- Repository: smarthome94000/ChinaTown, branch main.
- Prior checkpoint: [Task 72 through Phase 7 and optional center dot](2027-01-01-task-72-vr-clean-handoff.md).
- Live runtime commit: `9dbf58d407e46d6647bcbefd774591c9b1a881e9`; public/game.js blob `b3b536a4cb69c46a9003cfd435f868de996c5872`.
- Render static service `srv-dcndr16c6qcc73d3b38g`, deployment `dep-dcs8j525c62s73fknk9g`, live Jan 1 at 9:24:15 PM PST. https://chinatown-c01.onrender.com/
- Build: npm ci && npm test && npm run build; **347 tests, 347 passed, zero failed**. Auto-deploy disabled. Do not create a replacement service.

## Phase 8A — VR slow-motion world
User supplied an 8.78-second nighttime Wentworth Place recording (1920×1080, 50fps recording metadata, not a headset-FPS measurement). World and player felt slow/blurry. Source investigation: tick capped the shared simulation delta at .05s, and crossingController.advance itself also caps at .05s. At 15FPS, 7.5 simulated seconds elapsed per 10 real seconds; at 10FPS, 5.0. Corrected VR city simulation with existing movementFrame(rawDt), at most .15s elapsed per render frame, split into <=.05s collision-safe steps. Pedestrian updates, traffic/crossings, wheel movement and fireworks use the bounded steps; street time, weather and wildlife use accumulated world delta. Desktop timing, VR player input, chess behavior, configured vehicle/walker speeds and video/TV playback calls unchanged. A long stall deliberately drops excess time for safety; this does not guarantee higher headset FPS or eliminate blur.
- Initial commit `34465d409bfd81a7c1233c2432ea00953cafa9a5`: targeted timing tests passed twice; first Render build failed 3 source-interface regression assertions; it was not published.
- Corrected commit `652b29093141e4bf2461c90bd9ec9c5c0984cd98`: preserve existing scoped dt call interfaces; 16 exact rain/weather/pigeon regression tests passed locally, timing and long-stall tests passed, then Render published this checkpoint. Superseded by final live commit.
- Timing test harness used a mocked controller, exercising the actual updated world loop and existing movementFrame; did not measure physical headset frame rate.

## Phase 8B — VR precipitation
User reported clear/cloudy work, but rain streaks and snowflakes were missing in VR. Root cause identified: Three.js WebXR camera is in local tracking space before render; precipitation spawned around that instead of the Chinatown world-space position. Added xrWeatherAnchor (Object3D child of xrRig), set from actual frame viewer pose before passenger handling; weather updates use the anchor in immersive mode, desktop camera otherwise. World transform follows locomotion and rotation. Existing rain/snow geometry, indoor/vehicle suppression, colors and particle counts unchanged; no added GPU particle load.
- Final commit `9dbf58d407e46d6647bcbefd774591c9b1a881e9`. Local real Three.js test with translated/rotated rig verified rain and snow remain centered, relocate after player travel and hide when showRain false. Exact 16 related regression tests passed again. Final Render full suite 347/347.
- User physically retested the published build and explicitly confirmed: snow works and looks great; rain works perfectly; daytime pigeons are present. No pigeon fix was needed: preserve the existing night/rain wildlife exclusion. User generally approved the appearance; no measured physical FPS or separate TV playback test is recorded.

## Ground reference — follow-up, not yet implemented
User provided "snow road.webp": snow-like white road and sidewalk, green grass, daytime park pigeons. Keep this appearance **only for Snow mode**; clear/cloudy should show normal dry grey pavement; rain should show normal dark/wet asphalt/concrete. Existing surface-weather module uses a 48s snow decay time constant (about 53.5% residual after 30s from fully covered); white pavement may remain after leaving snow. User asked to keep the snowy appearance and later approved the rain/snow precipitation. No ground material/melt-policy code was changed in this phase; if still needed test transitions from snow to the other modes and preserve the approved snow appearance. Image not copied into repository.

## Next work
User requested moving on to the **online shared world** after saving Phase 8. Preserve existing account-free guest Play Online workflow, player names and shared city; investigate current online connection, room joining, and synchronization before changing architecture. VR chess interaction from previous handoff is still outstanding; do not silently fold it into unrelated online changes. No new online-world changes were made in Phase 8.
