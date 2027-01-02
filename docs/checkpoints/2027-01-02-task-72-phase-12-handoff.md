# Chinatown C.0.1 • Task 72 Phase 12 handoff
January 2, 2027 • San Francisco

Continue [smarthome94000/ChinaTown](https://github.com/smarthome94000/ChinaTown) on main. Keep the existing [game](https://chinatown-c01.onrender.com/) and [Render service](https://dashboard.render.com/static/srv-dcndr16c6qcc73d3b38g). Do not duplicate the game. Check current main and live deployment for intervening changes before editing.

## Verified baseline

[Runtime c054644](https://github.com/smarthome94000/ChinaTown/tree/c05464404aff2b8236a620f90a9ba065777dea37) was live on Render deployment `dep-dcscang9v81s7396b5t0` at 01:39 PST. Build results were 348 passed and zero failed. This handoff only adds documentation.

## What to preserve

- Keep the Highland-style fastback silhouette. The Jaguar reference only guides sensor placement. The roof supports, fender pods and rear cameras are cosmetic. Keep the curved rear lamps and unique fictional California plates across 48 cars.
- `public/autonomous-car.js` builds the sedan. Phase 12 introduced shared rounded tire geometry, recessed two-tone swept wheels, narrower projector lights, sill and trunk lines, and door seams following the shoulder. Baseline changes were 54ec9fb (cabin), 67e7031 (sensors and plates), 619cec7 (Phase 12) and c054644 (seams).
- Keep the glazing at 0.15 opacity, visible seats, three screens and occupied cabin in `public/game.js`. Preserve the fleet routes and colors in `public/traffic.js`, special wrap in `public/candy-waymo-wrap.js`, and beam behavior in `public/waymo-lights.js`. No traffic logic changed in Phase 12.

## Resume with a headset check

Local geometry comparisons for an unwrapped car before the passenger cabin showed 58 to 50 meshes and 6,748 to 6,908 triangles. These counts do not measure frame rate. Nine targeted lighting tests passed. Local ray checks found no body obstruction at 300 sampled door seam points on one side.

1. Use the same busy intersection, weather and headset settings when comparing frame times against 67e7031. Record headset, refresh rate, frame times and controller response. SteamVR performance and final in-headset appearance remain unverified.
2. Inspect headlights, seams, plate readability, moving wheels and rear lights at street level by day and night. Check wrapped cars too.
3. Use F to enter or exit and Ctrl+1 through Ctrl+4 to check each seat. Verify sightlines and screen playback. Run `node --test test/waymo-lights.test.js` after car edits and confirm the full build before reporting a new deployment live.
