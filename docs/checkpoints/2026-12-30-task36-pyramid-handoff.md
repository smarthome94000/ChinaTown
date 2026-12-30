# Chinatown C.0.1 — handover, December 30, 2026 (Pacific)

This is a documentation-only checkpoint. Continue the existing project, not a duplicate.

## Verified release
- GitHub: https://github.com/smarthome94000/ChinaTown — main.
- Gameplay commit: `e584175d420cdc88276079d75c55755e97bff689` — editable Transamerica Pyramid and disabled effect mounts.
- Render static service: `srv-dcndr16c6qcc73d3b38g` (manual deployment, autoDeploy disabled).
- Public game: https://chinatown-c01.onrender.com/
- Render deploy `dep-dcqoh50473hc73bn42l0` verified LIVE, matching gameplay commit, finished 2026-12-30 14:43:00 Pacific.
- All 212 automated tests passed, zero failed. Live visual inspection of the pyramid is not independently completed. User will continue testing and fixing from this handover.
- Build command and project unchanged. Do not change the live deployment merely for this documentation commit.

## Task 36 — day/night cycle (finished; user confirmed rotation works)
- Sun and moon are opposite throughout the continuously rotating celestial orbit, including when a manual lighting setting is selected. The city/camera do not rotate with the celestial sphere.
- Each full orbit is randomly 120–134 minutes; the northeast tilt varies smoothly 26–34 degrees. Manual lighting mode does not freeze the stars or celestial bodies.
- Sun diameter 56 game units; night sky uses procedurally generated 4096×2048 Milky Way plus 13,500 colored stars, rendered as an internally rotating sphere.
- `public/day-night-cycle.js`, `public/milky-way.js`, `public/sky-art-config.js`; `build.mjs` versions the celestial dependency chain to avoid stale cached modules.
- Editable PNG `Chinatown_Task36_MilkyWay_4K.png` verified in the owner's ChatGPT Library (1,344,144 bytes). The procedural panorama is the default; optional replacement PNG and independently editable star/planet/satellite configuration are in `public/sky-art-config.js`. No optional objects enabled.

## Transamerica Pyramid — implemented and deployed
- Original procedural exterior model in `public/transamerica-pyramid.js`. Placement: row 5, column 5; map block between Montgomery and Sansome, Clay and Washington. Meter-scale coordinates x=485, z=-440, height 260 m (about 853 ft); base 44.196 m wide. Only the generic buildings on this block were replaced. Existing roads, sidewalks, other lots and sky preserved.
- 2,336 instanced facade windows, with independent warm nighttime illumination; ivory tapered facade, service wings, spire, crown, podium and plaza. Exterior only; not a walk-in interior.
- Independently editable named groups for plaza, podium, tapered body, windows, service wings, spire and crown. See `docs/transamerica-pyramid-editing.md`.
- Five empty laser effect mounts: spire tip and north/east/south/west sides at crown. Mount local +Z points outward; future effects rig defaults hidden; no lasers installed or activated.
- Initial deployment failed 3 existing source-integration tests, not geometry. Commit `83daeb325331ea57a1e92ff295449cc3574ee0ba` restored existing night callback order and updated the park reservation assertion to explicitly require both park and Pyramid reservations. Current build passes every test. If the landmark is not visible, verify latest Render commit and refresh; inspect the actual street and City View Day/Night paths before changing geometry.

## Next task — Task 49 bus night lighting (paused, no changes committed)
User requested *very dim* passenger cabin lights and normal functioning headlights at night for **all eight buses** (2 standard and 6 articulated). Preserve existing buses, routes, speed, wheel wells, seats and rear tail light placement. No new bus edits were made during the investigation; lighting fix remains next.

Findings:
- `public/day-night-cycle.js` function `addBusCycleLights` currently adds glowing placeholder headlamps based on bounds; articulated model uses its existing red rear lenses.
- `public/game.js` currently passes `cars.filter(c=>c.kind!=='bus')` to `createWaymoLights`, so buses have no real road-illuminating beams. Existing `public/waymo-lights.js` handles clipped distant road wash and a bounded pool of actual shadowed nearby headlights; extend to bus-specific mount geometry without adding dozens of costly shadow maps. Ensure temporarily hidden/warping bus does not project beams.
- Both compressed GLB assets inspected: `public/assets/task49/Task49_CityBus.glb.gz` and `Task49_ArticulatedBus.glb.gz`. Built-in standard headlamps mesh `Exterior_details_White lamps` around local x ±0.83, y 1.03, z -6.18; standard interior `Interior_White lamps` y2.83; existing `Exterior_details_Red lenses`. Articulated headlamps `Front_section_White lamps` around x ±0.86, y1.04, z -9.18; built-in `Rear_section_Red lenses`. Vehicle forward is local -Z. These are model-space values, verify exact mounted beam origins against loaded mesh.
- Use separate materials for shared white lamp geometry so cabin emission is very dim, not headlight-bright. Add subtle interior illumination for front and rear cabins on the articulated bus. Preserve existing red lenses and daylight appearance. Test both variants and automatic/manual lighting modes, and compare before/after live at street level and in ride mode.
- Do not add lasers now or overwrite the working sky. No further edits during this handoff.

## Resume
Work only in Chinatown C.0.1 main. User takes over testing from this verified checkpoint. Existing scheduled development/watch automations were not modified in this handover. Coordinate future commits to avoid concurrent work.
