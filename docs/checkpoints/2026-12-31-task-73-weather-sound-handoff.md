# Chinatown C.0.1 — clean handoff, December 31, 2026 (Pacific time)

## Existing project — do not duplicate
- Repository: https://github.com/smarthome94000/ChinaTown (main).
- Live game: https://chinatown-c01.onrender.com/
- Render static service: srv-dcndr16c6qcc73d3b38g, auto-deploy off.
- Verified live implementation: 7152e6664efe4bf79529a69dfc360bf0104c3fee.
- Latest confirmed live deployment: dep-dcr7bcv40ujc73eh73i0 (manual redeploy of the same implementation), finished 2026-12-31 07:34:51 PST. Previous API deploy dep-dcr7a2jl550s73ec6ha0 also passed.
- This handoff is documentation-only; it requires no new gameplay deployment. Continue the existing project and task numbers.

## Completed and tested
### Project 71 — Live San Francisco Weather
- Fixed San Francisco source, Open-Meteo; no personal geolocation.
- User enables SF weather once; subsequent connections automatic. 15-minute refresh; San Francisco weather, temperature, date and Pacific clock (America/Los_Angeles, including daylight saving).
- Offline reuse last successful cached weather/time; if none, default clear night. Reconnect automatically; preserve manual preview/lighting modes.
- Important files: public/sf-weather.js, public/weather-effects.js, public/day-night-cycle.js.

### Task 73 — Sound System
- Weather: original approximately 57-second stereo rain loop; smooth wraparound, about 457 KB, volume reduced by 25% from 0.62 to 0.465 maximum. Gain follows rain intensity.
- Vehicles: both buses use the user's Nissan Leaf recording; Waymos use the approved softer variant of that same recording (slightly higher pitch, gentler gain/pan transitions). Positional movement sound, capped at six cars and three buses; stationary vehicles fade quiet. Rain, car and bus controls independent.
- Wildlife: three user-supplied recordings only (bird wings, pigeons flying, pigeon call). Both existing park populations emit occasional, randomized positional sounds. Grounded calls, random wing/flying clips on takeoff, two simultaneous voices maximum, 20 m range. Separate Pigeon sound control. Hide all pigeons and silence their audio in both parks at night or in rainy weather. Resume during dry daylight. No vehicle or rain sound changes in the pigeon update.
- Runtime files: public/city-sound.js, public/vehicle-sound.js, public/pigeon-sound.js, public/park-pigeons.js, public/game.js. Audio assets in public/assets/sound/; source attribution in existing task documentation. 
- Relevant prior release: 2050fc5fc4d260c0908aedba2f9b273d748741a9 (approved rain/vehicle mix); pigeon integration 8c0415bd46524153fb4de66339d1b484c7f44d3f; rain/night wildlife fix 7152e6664efe4bf79529a69dfc360bf0104c3fee.

## Test pass list
- Full Render build: npm ci && npm test && npm run build; 286 tests passed, 0 failed. Both same-commit deployments verified live; latest finished successfully.
- Fresh local targeted run: node --check public/game.js and node --test tests/pigeon-sound.test.js tests/city-sound.test.js tests/vehicle-sound.test.js tests/sf-weather.test.js. 18 passed, 0 failed. Game, mixer, pigeon and SF weather source blob hashes matched the live commit.
- Weather cases: SF endpoint, Pacific winter/summer, weather code and rain intensity, consent/caching/reconnection, offline fallback, provider failure.
- Audio cases: category separation, distance falloff, shelter/mute/inactive gain, gesture-only fetch, 25% rain reduction, three pigeon clips, invisible/distant group exclusion, voice cap/mute, both parks rain/night rule, car/bus positioning and movement, independent mute, bounded loops, quieter smoother Waymo variant.
- Full suite also covers pre-existing traffic, chess, NPC, VR and city features.

## Manual acceptance / next steps
- User previously approved rain and electric vehicle sound mix and is currently testing pigeons in-game. Fresh in-game listening, visual checks and headset performance are not independently verified.
- Test dry daylight in both parks, near/far positional calls, randomized takeoff sounds, night and rain suppression, dry daylight recovery, sound toggles, and unchanged rain/vehicle audio.
- Do not advance to other sound categories until user requests. Pedestrian and butterfly sound work not yet implemented in this task.
- Preserve approved visuals, vehicles, routes, city systems, and existing VR settings. No new game, service, or duplicated project.
