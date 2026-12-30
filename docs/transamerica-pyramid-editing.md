# Transamerica Pyramid — editable landmark

The original procedural Three.js model is in `public/transamerica-pyramid.js`. It remains on its existing Clay/Washington, Montgomery/Sansome lot.

## Model sections
`buildTransamericaPyramid` returns named, independently editable groups under `root`:
- `sections.plaza`, `sections.podium`, `sections.body`, `sections.facade`, `sections.wings`, `sections.spire`, `sections.crown`.

## Future lighting
`PYRAMID_EFFECT_MOUNTS` defines five editable local-coordinate attachment points: Spire tip and Crown north, east, south, west. The root uses metres; +X is east and -Z north. A mount's local +Z points in its specified direction. Every mount is an empty Three.js Group; its parent `effectRig` is hidden by default. No laser or other visual effect is currently installed.

To add a future game-only beam mesh, attach it to `pyramid.mounts['Spire tip']` (or another mount), and set `pyramid.effectRig.visible = true` when intended. The existing window and crown illumination continue to use the day/night controller. Keep traffic, sky, building placement, and collision unchanged.
