# Transamerica Pyramid — editable landmark

The original procedural Three.js model is in `public/transamerica-pyramid.js`. It remains on its existing Clay/Washington, Montgomery/Sansome lot.

## Model sections
`buildTransamericaPyramid` returns named, independently editable groups under `root`:
- `sections.plaza`, `sections.podium`, `sections.body`, `sections.facade`, `sections.wings`, `sections.spire`, `sections.crown`.

## Future lighting
`PYRAMID_EFFECT_MOUNTS` defines five editable local-coordinate attachment points: Spire tip and Crown north, east, south, west. The root uses metres; +X is east and -Z north. A mount's local +Z points in its specified direction. Every mount is an empty Three.js Group; its parent `effectRig` is hidden by default. These five future attachment points remain empty; the active window effect is separate.

To add a future game-only beam mesh, attach it to `pyramid.mounts['Spire tip']` (or another mount), and set `pyramid.effectRig.visible = true` when intended. The existing window and crown illumination continue to use the day/night controller. Keep traffic, sky, building placement, and collision unchanged.

## North- and south-facing window lasers — December 30, 2026
Two matching banks of four nighttime-only game visual beams point north (-Z) and south (+Z), eight total, each from one window in the second row below the spire (floor 42 of 44). Both north and south facing rows have four evenly spaced windows. The east and west faces do not emit beams; the other window rows, spire, future mounts and park stay unchanged. Four colors per bank: violet, blue, green and yellow. The rig is editable via `pyramid.lasers.rig`; no physical lights or hardware are controlled.
