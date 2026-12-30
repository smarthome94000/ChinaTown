# Task 13 — Waymo interior follow-up (December 29, 2026)

## First item — four blue vertical bars
Remove the two blue shoulder-belt meshes beside the front seats and two blue webbing meshes beside the outer rear seats (four total) from the shared ride cabin in `public/game.js`. This applies to every Waymo vehicle; preserve all other cabin geometry, seat switching, screens, Mirror buttons, exterior and traffic. The existing black buckle and red release meshes remain. Targeted source verification and regression test added; Render build and gameplay review pending.

## Next item — world TV mirroring (not yet implemented)
User requested the Waymo rear-seat screens be able to mirror whichever movie is playing in the world, including the park-facing TV. One playback source at a time; complete the bar-removal item first. Maintain synchronized playback rather than restarting the movie. Existing cabin TV and Mirror controls remain intact. Local PC playback can share the original video texture; YouTube requires official embedded-player synchronization, subject to embedding permissions. Do not fetch third-party video or local file contents separately. Preserve the existing world TV functionality.
