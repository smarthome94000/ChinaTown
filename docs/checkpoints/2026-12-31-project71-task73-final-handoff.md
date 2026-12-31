# Chinatown C.0.1 — Project 71 / Task 73 clean handoff

December 31, 2026 (Pacific). Latest session checkpoint. Continue the existing game; do not create another project or service. This document supersedes deployment/status details in the earlier [weather and sound handoff](2026-12-31-task-73-weather-sound-handoff.md), which retains baseline history.

## Saved and published
- Repository: https://github.com/smarthome94000/ChinaTown (main).
- Live game: https://chinatown-c01.onrender.com/
- Render service: srv-dcndr16c6qcc73d3b38g (manual deployment; auto-deploy disabled).
- Verified running implementation: GitHub commit 41d7942d528728264c3f97ecf14f2d376d8acc96, Project 71: suppress sun rays in weather and behind opaque city objects.
- Render deployment dep-dcr87urrjlhs738l55t0, live, completed 08:35:45 PST. The published index.html, game.js, weather-effects.js, day-night-cycle.js and sun-occlusion.js match the tested local build byte for byte.
- Final full local regression: 303 tests passed, zero failed; npm run build succeeded. Render build and deployment succeeded. Live human visual/listening acceptance remains pending. Further GitHub commits are documentation-only; do not redeploy just for these notes.

## Project 71 — Weather completed
- Existing San Francisco weather, Pacific clock, rain and snow, manual previews and day/night cycle preserved.
- In clear daylight, existing sun face and original rays display when unobstructed. In cloudy, rainy, snowy and other non-clear weather, retain a cloud-muted sun face behind clouds but mask exterior rays. Restore rays as cloud/precipitation clears.
- A static opaque-world geometry occlusion test suppresses rays when buildings or solid objects block the sun; transparent glass is excluded. Ordinary depth testing remains. This is visual glare occlusion, not new physical real-time full-city shadows; normal directional lighting was preserved.
- Changed runtime: public/day-night-cycle.js, public/weather-effects.js, public/game.js, public/sun-occlusion.js. Tests: test/project71-weather-effects.test.js, test/task36-day-night.test.js, tests/sun-occlusion.test.js. See [sun-glare details](2026-12-31-project71-next-task-sun-glare.md).
- Manual acceptance: preview clear, cloudy, rain and snow; stand in clear line of sight then behind opaque buildings/objects; confirm rays disappear and reappear appropriately. Test transparent windows, day/night, and unchanged sound.

## Task 73 — Sound completed
- Preserve the previously approved rain loop, vehicle mix and independent sound controls.
- Sound One: nine city background recordings (1–7, 9, 10; number 8 removed), 3×3 random stable area assignments, seamless loop and zone transitions. It remains the current default until the future update. See [nine-zone details](../2026-12-31-task-73-city-background-zones.md).
- Pigeons: all 40 in both parks eligible for continuous flight sound while disturbed, smooth loop and landing flutter upon returning to their stationary spot. Positional audio, existing cap and range, grounded coos and rain/night suppression unchanged. See [pigeon flight](../2026-12-31-task-73-continuous-pigeon-flight.md).
- Sound Two: three referenced city ambience beds (outdoor traffic, downtown, city birds), six runtime volume variants (80/85%, no pitch alteration), stable assignments on all 18 streets (7 north–south, 11 east–west), one random choice per crossing then follow chosen street on exit; all 77 intersections tested. Separate button with mutual exclusivity and option to turn both off. Human speech reduced but listening acceptance pending. See [street sound details and assignment table](../2026-12-31-task-73-city-background-sound-two.md).
- Manual acceptance: compare both ambience modes across intersections, extended pigeon flight and landing, dry daylight and rain/night wildlife, ambient loudness and smoothness.

## Pending reminders only — do not implement until the user asks
### Project 71 — follow-up weather
1. Keep exterior precipitation and weather visuals visible through merchant windows/doors upon entering, while interiors stay sheltered. Weather sound and state remain intact.
2. Hide all birds (including pigeons) and butterflies in rain or at night; return during appropriate dry daylight. Coordinate with sound. Existing pigeon rule already implemented; verify it and remaining wildlife.
3. Protect the 30 ft × 30 ft Clay park pagoda from precipitation using a centered 31 ft × 31 ft minimum exclusion area (9.4488 m square). Keep precipitation outside the perimeter and weather sound unchanged.
4. Any more realistic physical shadow work, if requested, is distinct from the completed glare fix. No additional full-city shadow map was introduced.
See [weather reminders](2026-12-31-project71-next-task-merchant-exterior-weather.md).

### Task 73 — next sound tasks
1. [Footstep sound-effect reminder](2026-12-31-task73-next-task-footsteps.md): user requested note only.
2. [Rainy city ambience and default selection](2026-12-31-task73-next-task-rainy-city-ambience.md): create three matching pigeon-free alternatives to the three current Sound Two beds; minimize intelligible speech and preserve all other ambience textures. Six source recordings total (three original and three rain-safe), with existing 80/85% runtime gain variants, stable street choices, pitch unchanged, smooth loop and weather/route transitions. Automatic pigeon-free selection in any rain mode and return to normal tracks when rain ends. Once alternatives ready, remove Sound One button, make Sound Two default, retain background sound on/off. Do not delete existing assets without explicit instruction. No audio/code changes yet.
3. Remind user of all pending tasks; confirm next priority before implementing. Preserve the existing project, game behavior and assets outside the requested scope.

## Resume procedure
- Start from current GitHub main and review this checkpoint and linked notes.
- Before changing runtime, verify repo status, current Render live commit and appropriate test baseline. Preserve other actively maintained tasks; review previous handoffs for bus, NPC, VR, chess and city design issues.
- After an approved runtime change, test locally, verify GitHub commit/tree, manually deploy the exact commit, wait for live status and verify relevant published files. Keep documentation-only changes separate from deployment.
