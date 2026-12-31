# Task 36 — New Year 2027 celestial artwork

December 31, 2026 (Pacific). User supplied golden moon and festive sun pictures, asked to swap the current sky artwork and remove backgrounds. The square WebP source textures are loaded with transparent runtime masks that preserve the supplied lettering; the sun's rays still obey the existing weather and occlusion mask. Existing original art files remain untouched and can be restored by setting `NEW_YEAR_ART_ENABLED=false` in `public/day-night-cycle.js`. No automatic date-based removal was requested. Existing sky orbit, day/night timing, lighting, star rotation, and camera/VR sky implementation are unchanged. New mask geometry and syntax checks passed locally; Render full build and visual verification pending.

## Moon size revision

The combined artwork and fireworks build was verified live as `ed19cfd51055d2505a6a2cdde08129cce43eed72` (Render `dep-dcrcpq0473hc739mlh8g`). User then requested the festive moon's linear diameter six times larger (117 to 702 scene units). Sun diameter, orbital distance, rotation and time cycle, weather behavior, fireworks and original art remain unchanged. The size returns to normal if the festive-art switch is turned off. Syntax check passed; full build and visual review pending.
