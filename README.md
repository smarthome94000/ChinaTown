# Chinatown — ChinaTown C.0.1

A peaceful, original 3D neighborhood exploration prototype inspired by San Francisco Chinatown. No violence, accounts, payments or downloads during play. The simplified **10 × 6 block** map uses Howard through Clay and Mason through Sansome; Grant Avenue is centered, with Sutter Street on the east–west midpoint and Bush one block north. It is not a surveyed replica.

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
- Walking NPCs, parked cars and two autonomous ambient vehicles (white and light blue; original generic models, no affiliation).
- Street and aerial cameras, map and collision checks for buildings; no economy, driving, real traffic routing, or advanced NPC AI yet.
- The lighting toggle approximates day and night; signals are decorative and terrain is flat. This is a stylized 3D prototype, not photorealistic.

Source: public/game.js (scene & interactions), public/layout.js (map & shop data), public/style.css. All world art generated in code, no reference photographs redistributed. Three.js MIT license copied into build output. Earlier design checkpoint retained in docs.

## User-provided environment assets
Seven individual 3D models and two texture atlases from the user-supplied Android APK are now reused in the original Chinatown map. The user confirmed ownership and permission. The runtime texture atlas was optimized for web delivery; no original level layout, source scripts, audio, or weapon assets are included. Procedural buildings and street furniture remain as fallbacks. An optional action mode is a separate planned gameplay feature; peaceful exploration remains the default.

## 60-block expansion checkpoint
The city now extends to a 10 × 6 grid. Terrain, collision limits, road and sidewalk generation, map markers, and the full-city orbit camera use the layout dimensions. The Dragon Gate and walking spawn are at the relocated Bush Street and Grant Avenue intersection, one block north of the east–west midpoint at Sutter Street. Grant runs through the center of the city. All eight original shops and existing controls are retained; the cybernetic avatar is canceled.

## Centered Grant Avenue checkpoint
Moved Grant to column 3 of 6 and Bush to row 6 of 10 (counted from the south); Sutter is row 5. The gate, guardian lions, collision volumes, spawn, map marker, street signs, eight shops and Grant corridor lanterns now follow the new coordinates. Battery Street was removed; Mason through Sansome are the north–south boundaries. The street grid remains a simplified game layout, not a surveyed replica.

## WebXR preview
Open the public HTTPS site in a WebXR-compatible headset browser. Select **Enter VR** if available. Head movement controls view, the left thumbstick walks and the right thumbstick snap turns 30°. A single controller can walk. Desktop controls remain unchanged. VR is a walking-only preview; shop menus and other desktop panels are not yet immersive. No physical headset testing has been completed; terrain is still flat.
