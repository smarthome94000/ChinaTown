# Chinatown C.0.1 — Clean handover, January 1, 2027 (Pacific)
## Verified deployment
- Runtime commit: [7139e2ebb91737d45571bea0f136f0c0e430a2f8](https://github.com/smarthome94000/ChinaTown/commit/7139e2ebb91737d45571bea0f136f0c0e430a2f8).
- [Live site](https://chinatown-c01.onrender.com/). Render static service srv-dcndr16c6qcc73d3b38g, branch main, auto-deploy off. Build command: npm ci && npm test && npm run build; publish dist.
- First Task 4 release dep-dcrqk3qvcj2c7386mu6g completed successfully. Latest same-runtime manual redeploy [dep-dcrqm52vcj2c7386u2lg](https://dashboard.render.com/static/srv-dcndr16c6qcc73d3b38g/deploys/dep-dcrqm52vcj2c7386u2lg) verified live, finished 2027-01-01 13:34:51 UTC. Latest Render build logs show 325 tests, 325 passed, zero failures, zero skipped, and successful upload. No additional deployment required for these documentation-only commits.
- Earlier live fallback: 393fff00ebfc907a6686fd045d4e3e782280166f (Task 29 lasers); retain existing history.
## Task 4 — Environmental Weathering
- Published phase 1: shared snow and wetness uniforms, gradual snow buildup/melt and surface drying, pavement/sidewalk/road marking shader, pagoda roof, approximate static 512x512 ground shelter mask. Integrated with Project 71; Tasks 5–8 remain paused. Existing rain particles and basic road wetness preserved.
- Files: public/task4-environmental-weathering.js, public/game.js, test/task4-environmental-weathering.test.js. Details: [Task 4](2027-01-01-task4-environmental-weathering.md).
- Nine targeted weather tests passed locally; full Render suite 325/325. Cloud browser opened the game shell but timed out loading the 3D scene. No completed visual, shader-output or VR performance verification; check manually on desktop/headset using Controls → Weather preview → Snow/Rain/Clear, allowing gradual accumulation/melt. Check sheltered floors, day/night lighting, navigation, frame rate and shader errors.
- Pending: additional rooftop and park surfaces, better shelter geometry, puddles/reflections, tracks, optional rust/moss, visual tuning.
## Task 26 — Traffic Light System (planning only)
- Owner merged the former standalone Task 75 traffic-light proposal into Task 26. Task 75 is no longer an active traffic task; historical registration retained as superseded. Do not modify unrelated Task 45 files.
- Current master plan: [Task 26 — Traffic Light System](2027-01-01-task-26-traffic-light-system.md). Preserve existing pedestrian group priority, braking, intersection locks, queues, bus turns/routes/stops and collision avoidance. Add shared intersection FSM, all-red clearance, safe yellow, pedestrian phases, emissive signals, optional future green waves and online synchronization.
- No traffic runtime changes. Wait for owner instructions on placement, design, timing and implementation. No Render deployment needed for the plan.
## Unassigned future reference
- Owner supplied a nighttime Chinese Theatre-style facade/forecourt photo (uploaded filename evhj0195ko5c1.webp), retained in the user's ChatGPT Library. Save for a future task number, not Task 26; no number or building location assigned. Do not implement now. Key visual cues: central tall curved roof, upturned finials, red columns, illuminated sculptural relief, symmetrical pale side wings and broad stone courtyard.
## Next session
1. Confirm the owner's manual Task 4 visual feedback.
2. Await Task 26 traffic signal design and timing directions.
3. Await new task number and scope for theatre reference.

## January 1 later checkpoint — Task 26 placement review
- Owner selected shiny silver poles, housings and mounting metal; one three-lens head for a two-lane single approach, shared two-face head assembly for two streets; two heads per four-lane approach in the working draft. Preserve pedestrian coordination.
- Placement matrix: [2027-01-01-task-26-signal-placement-map.md](2027-01-01-task-26-signal-placement-map.md), 77 grid plus 8 fractional junction candidates. Visual source: [2027-01-01-task-26-signal-placement-preview.html](2027-01-01-task-26-signal-placement-preview.html). Preview is a standalone design file; interactive chat display failed and browser rendering was unavailable. A static schematic PNG was generated separately for owner review.
- Review facing arrows (point toward oncoming traffic), shared corner positions, four-lane mixed-width cases and edges with owner. Do not implement or publish until approved. Owner paused session and requested save only. Runtime unchanged.
