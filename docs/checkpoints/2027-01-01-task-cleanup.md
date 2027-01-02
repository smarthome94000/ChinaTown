# Task Cleanup — Phase 9 — Chinatown C.0.1

Date: 2027-01-01 (Pacific time)

Phase 9 follows the completed Task 72 Phase 8 VR timing and weather correction. User explicitly requested the Task Cleanup / Phase 9 label.

## Approved scope
Reduce unnecessary VR rendering and memory work, without lowering resolution, deleting assets, changing weather, videos, gameplay timing, multiplayer, or the fireworks show. Preserve graphics and all existing lights.

## First optimization
Distant vehicle road lights now use an indexed geometry. The same triangle ordering, colors, clipping, and material remain. Each lamp uses 384 unique dynamic vertices instead of 960 (60% fewer dynamic position/color values). Static indices retain the original 320 triangles per lamp. This affects nighttime road lighting only; it is not a measured 60% FPS gain. A cache version refresh ensures devices load the updated module.

## Verification
Two independent runs of desktop and VR-mode CPU geometry comparison: 10 frames and 5,356,800 exactly matching position/color components per run, across 48 cars/buses, rotations, obstacles, pedestrian blockers and passenger selection. All 9 targeted road-light tests passed. Actual headset frame rates have not been measured; full Render build passed and deployment is live (`dep-dcs8t1mi0phs73dde03g`, commit `fb9977bced1c08c45994f4ce8919ecb7b8cc1a86`).

## Fireworks performance reference
User identified the fireworks motion as a visual indicator of slow VR rendering. Preserve the show exactly (all locations, colors, brightness, density, duration, timing and text). Compare headset performance with the show on and off before further changes; no actual headset FPS has been measured. The current cleanup only optimizes distant vehicle road lighting, not the fireworks effect itself.

## Preservation
No fireworks source changes. No changes to TV playback, VR resolution/foveation, simulated time, pedestrians, rain/snow or online relay. Phase 8 remains intact.

## Source commits
- 1cca9a246732a1e2e5f7dc2441e967ca9104381f — indexed geometry
- e1e3eb7c7102008e774988c44c9550c5fa7aa23b — regression coverage
- 5a2e6a65d8771679eaa6455732e915e552a556ed — cache refresh
