# Chinatown — ChinaTown C.0.1

A peaceful, original 3D neighborhood exploration prototype inspired by San Francisco Chinatown. No violence, accounts, payments or downloads during play. The simplified **10 × 6 block** map uses Sutter through Vallejo and Mason through Sansome; Grant Avenue is centered, with Sutter Street at the southern boundary and Bush one block north. It is not a surveyed replica.

## Try it locally
Requires Node.js 20+.
```sh
npm install
npm run build
npm start
```
Open http://localhost:4173. WebGL2 and hardware acceleration recommended.

## Controls
- **WASD** walk, **mouse** look (click the view to capture mouse), **Shift** run
- **V** toggles first/third-person; City view button activates orbital camera (drag/scroll)
- **M** map, **E** view shop menu / greet cashier, **Esc** close panels or release mouse
- Controls button rebinds keys locally, touch buttons allow basic navigation
- Day/night button changes lighting; shops are marked on the map

## First playable milestone
- 60 city blocks (10 north–south rows × 6 east–west columns) with original procedural multi-story facades, storefronts, street signs, sidewalks, lane markings, crosswalks, traffic lights.
- Dragon Gate at Bush/Grant oriented south; default walking start south of the gate looking north.
- Eight open shop interiors with simple fictional menus and clerk greetings.
- Original low-poly walking pedestrians and shop clerks, and 40 moving autonomous ambient vehicles (20 white, 10 light turquoise and 10 light blue; original generic models, no affiliation). Parked cars have been removed.
- Street and aerial cameras, map and collision checks for buildings; no economy, player driving, real-world navigation, or advanced NPC AI yet.
- The lighting toggle approximates day and night; signals are decorative and terrain is flat. This is a stylized 3D prototype, not photorealistic.

Source: public/game.js (scene & interactions), public/layout.js (map & shop data), public/style.css. All world art generated in code, no reference photographs redistributed. Three.js MIT license copied into build output. Earlier design checkpoint retained in docs.

## User-provided environment assets
Seven individual 3D models and two texture atlases from the user-supplied Android APK are now reused in the original Chinatown map. The user confirmed ownership and permission. The runtime texture atlas was optimized for web delivery; no original level layout, source scripts, audio, or weapon assets are included. Procedural buildings and street furniture remain as fallbacks. An optional action mode is a separate planned gameplay feature; peaceful exploration remains the default.

## 60-block expansion checkpoint
The city now extends to a 10 × 6 grid. Terrain, collision limits, road and sidewalk generation, map markers, and the full-city orbit camera use the layout dimensions. The Dragon Gate and walking spawn are at the relocated Bush Street and Grant Avenue intersection, one block north of the southern boundary at Sutter Street. Grant runs through the center of the city. All eight original shops and existing controls are retained; the cybernetic avatar is canceled.

## Centered Grant Avenue checkpoint
Grant remains at column 3 of 6 and Bush moves five blocks south from row 6 to row 1 (counted from the south); Sutter is row 0. The gate, guardian lions, collision volumes, spawn, map marker and street names follow the corrected coordinates. Eight shops and Grant corridor lanterns remain in place. Battery Street was removed; Mason through Sansome are the north–south boundaries. The street grid remains a simplified game layout, not a surveyed replica.

## WebXR preview
Open the public HTTPS site in a WebXR-compatible headset browser. Select **Enter VR** if available. Head movement controls view, the left thumbstick walks and the right thumbstick snap turns 30°. A single controller can walk. Desktop controls remain unchanged. VR is a walking-only preview; shop menus and other desktop panels are not yet immersive. No physical headset testing has been completed; terrain is still flat.

## Autonomous crossover upgrade
All moving cars use the original lightweight, fully 3D mesh in `public/autonomous-car.js`, with sculpted bodywork, wheel arches, wheels that roll, a roof lidar housing, cameras and lights. `vehicle-preview.html` displays the exact runtime asset from 16 horizontal rotational angles plus top and bottom, with paint and wireframe controls. No parked vehicles are generated. The original PC and WebXR walking modes are preserved; headset testing remains pending.

## North–south storefront update
All 240 exposed side façades of the corner buildings now have sidewalk-facing display windows, framed closed shop doors, signs and red-and-white canopies. East–west storefront canopies use the same red-and-white palette; green roof and lantern details unrelated to awnings remain unchanged. Storefront trim is instanced, and identical signs share texture/material batches. The existing eight enterable shops remain functional; extra side façades are decorative storefronts.

## Dragon Gate north corner correction
The Bush/Grant intersection and walking spawn remain in the same grid row. The gate is now set back on the north side beyond the east-west Bush sidewalk. Its inner and outer column pairs sit outside the 14-unit roadway, the pedestrian portals and east-west sidewalk remain clear, and the northeast corner hydrant plus two directly conflicting lantern poles were removed. All other hydrants and lanterns stay unchanged.

## Colorful Chinese business signs
Every building has a Traditional Chinese shop sign, with a smaller English category/name. All 600 street-facing facades (360 front, 240 corner side) have horizontal and double-sided projecting blade signs. Twenty business categories include tea shops, restaurants, hair salons, printing, bakeries, pastry, stationery, general supplies and souvenirs; the eight interactive stores retain their names. Colors include red, gold, navy, pink, jade, cream, orange and purple. A small locally bundled SIL OFL-licensed Noto Sans CJK HK subset makes the Chinese characters available even when a device lacks Chinese system fonts. The red-and-white canopies and gate clearance are unchanged.

Business categories are shuffled deterministically per block, with six distinct categories within a block (apart from the eight named stores). Every horizontal fascia is consistently centered at the first-floor boundary, fully above its canopy and below the upper windows. Vertical projecting signs are higher than the canopy and safely clear the pedestrian path.

## SteamVR connection repair
The VR control now rechecks headset availability on device change, focus, visibility and periodically while unavailable; it remains retryable even after a failed probe. A real immersive request runs directly from the click. Floor tracking is optional, with local-space and a 1.67 m eye-height fallback. Clear diagnostics explain permission, runtime and unsupported-browser failures. PC Valve users should start SteamVR, select SteamVR as the active OpenXR runtime, and open the direct HTTPS site in a WebXR-capable browser. Automated tests simulate the connection and fallback paths; physical SteamVR headset verification remains pending.

## North–south sign obstruction correction
Recessed the horizontal beige cornice on all 240 north–south storefronts: its old outer face was 0.27 units past the wall while the sign was only 0.24 units out. The revised cornice ends at 0.15, leaving 0.09 units of clearance behind the sign. The sign positions, lettering, red-and-white canopies, east–west storefronts and SteamVR connection repair remain unchanged. Regression coverage checks actual side-storefront geometry against the sign plane for all 240 facades.

## Valve / SteamVR compatibility alignment with Cyber Chess
After the user confirmed their headset works in other games, compared Cyber Chess's real VR startup: XR-compatible WebGL context, only optional local-floor, makeXRCompatible, and XRWebGLLayer. Chinatown now requests the same optional feature and prepares an explicit XR-compatible WebGL2 context (the city renderer requires WebGL2). The Three r170 build applies a small guarded compatibility patch: legacy XRWebGLLayer is used unless the session actually negotiated the layers feature. Errors distinguish request, graphics context, reference space and render layer instead of blaming the headset for all NotSupportedError failures. Automated regression tests cover both base/projection layer paths. Physical headset verification remains pending.

## Ten-car autonomous fleet
Added eight more moving autonomous crossover vehicles for a total of ten (Waymo 1–10), five white and five light blue. The fleet now follows six staggered, right-hand neighborhood circuits sharing roads on opposite lanes, using rounded turns and a continuous 8-unit/s cruising speed. No parked cars added. Automated route checks cover spawn spacing, roadway and Dragon Gate clearance, movement and loop wrapping. This is ambient game traffic, not full traffic AI. Valve SteamVR troubleshooting is paused at the user's request; the previous compatibility build did not resolve their physical headset connection.


### Low-poly NPC crowd — 2026-12-25
Replaced the old 90 pedestrian and eight shop-clerk visuals with original angular, game-ready NPCs inspired by the supplied crowd reference. Twenty-four outfit palettes, varied skin/hair, glasses, jackets, suits, hoodies and skirts, and independent walking limb animation. Two instanced geometry batches reduce crowd draw calls. Shop menus, player avatar, city and ten-car fleet are unchanged. VR troubleshooting remains paused.


### NPC faces and clothing — 2026-12-25
All 98 NPCs now have authored male/female face styles with eyes, irises, eyebrows, noses, mouths, ears, varied expressions, optional facial hair and open glasses frames. Long sleeves and full-length trousers or skirts with opaque leggings cover every NPC; only hands, neck and head are exposed. Existing crowd animation and routes are unchanged. Recast/Detour research for pedestrian-only navigation: use recast-navigation-js (https://docs.recast-navigation-js.isaacmason.com/) to bake walkable sidewalks/crosswalks, Detour queries for destinations, and DetourCrowd local steering. Not yet integrated; keep vehicles, player controller and VR untouched.


### Four-way street signs — 2026-12-25
All 77 intersections have a separate 7.2-unit street-name pole left (west) of the existing signal, four green pointed sign blades with high-contrast white text on both faces, and the original 3.6-unit independent signal pole with red, amber, and green lenses. Street names and orientations are generated from the existing city layout. Signal fixtures are visual only; existing Waymo routes and traffic behavior are unchanged.

## Public web address — 2026-12-25
Requested new address: https://chinatown-94108.onrender.com/ (pending Render subdomain change; availability not verified). Existing address: https://chinatown-c01.onrender.com/. Only the web address is to change; preserve all game files, assets, features and deployment settings. No replacement service has been created.

### Continuous Waymo route — December 26, 2026
The earlier ten-car/six-circuit configuration is superseded by the user-approved shared continuous Powell/Bush loop. Forty Waymos (20 white, 10 light turquoise and 10 light blue) follow legal left turns, including the Stockton connector from Broadway to Jackson. Equal spacing is 0.09817 game mile (approximately one-tenth mile) measured along the route, not by straight-line proximity. See TRAFFIC-ROAD-SPEC.md for the full sequence and test details. Passenger-only ride mode is retained.

### Additional block-style pedestrians — December 26, 2026
The existing 90 walking pedestrians and eight shop clerks are retained. Added 30 more pedestrians: three instances of each of the ten saved GLB designs, with randomized sidewalk routes, starting positions, and walking speeds. Seven additional copies of the blue-jacket reference walk individually along the seven north–south streets, from the Sutter curb to the Vallejo curb and back without teleporting. Their starting positions and pace are staggered. Total: 127 walking pedestrians and eight clerks. The blue character uses the existing articulated block geometry and a pixel texture sampled from the provided turnaround; the original skin was not supplied in this session. All new figures use animated shoulder and hip pivots and shared instancing. No changes to traffic, shops, city geometry, player movement or VR controls.

## December 29, 2026 — current task checkpoints
- **Task 13 — Traffic / Waymos:** 48 autonomous cars; eight on Pink Route 1 (four bright candy-pink, two white, two original candy-themed wraps). Route 2 reserved. [Traffic specification](TRAFFIC-ROAD-SPEC.md).
- **Task 39 — Empress Building (B3):** empty ground-floor passage Grant Avenue ↔ Walter U Lum Place, rebuilt medium-dark tinted storefront glazing on both sides, original small door openings and upper architecture, both restaurant names removed. [Task 39 implementation and follow-up](docs/task-39-empress-walkthrough-2026-12-29.md).
