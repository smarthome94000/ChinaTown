# Chinatown C.0.1 — Clean end-of-session handover
**Date:** December 31, 2026 (America/Los_Angeles)  
**Repository:** [smarthome94000/ChinaTown](https://github.com/smarthome94000/ChinaTown), main  
**Live game:** [chinatown-c01.onrender.com](https://chinatown-c01.onrender.com/)  
**Render service:** [static site dashboard](https://dashboard.render.com/static/srv-dcndr16c6qcc73d3b38g)

## 1. Verified live checkpoint
- Last successfully published runtime commit: [393fff00ebfc907a6686fd045d4e3e782280166f](https://github.com/smarthome94000/ChinaTown/commit/393fff00ebfc907a6686fd045d4e3e782280166f).
- Render deployment: [dep-dcriip142hec73ain6q0](https://dashboard.render.com/static/srv-dcndr16c6qcc73d3b38g/deploys/dep-dcriip142hec73ain6q0); status verified **live**, finished 2027-01-01 04:21:34 UTC (Dec 31 Pacific).
- Render full regression suite: **322 tests, 322 passed, 0 failures, 0 skipped**. Render logs confirm site live. Live browser/headset visual and performance testing is not asserted; owner tested the earlier avatar activation and confirmed it works manually.
- Build command: npm ci && npm test && npm run build. Auto-deploy was off; the successful deployments were manually triggered. This handover changes documentation only. No further runtime change or deployment is needed just to save the handover.

## 2. Task 40 — Player avatar
**Published**
- [Default/menu integration](https://github.com/smarthome94000/ChinaTown/commit/e0a7dabe12e163212136fe17114551e3f9071ce5) and [legacy regression update](https://github.com/smarthome94000/ChinaTown/commit/b299d831033c9dfab9a06b0b91db2d0d15039b6a); verified live at Render dep-dcridcqjnfac738smq60, inherited by latest runtime deploy.
- Black Boy ID 40 first and default for new/reset avatar selections; Blue Walker ID 2 second. All existing selectable avatars retained (13 total). Explicit saved preferences remain valid. Original game entry/camera, Z/X/C stances and C floor robot unchanged.
- Black Boy loaded as self-contained GLB. SkeletonUtils independent skeleton clones, animation mixer, Idle/Walk/Run speed-based hysteresis and 0.16-second blending. Prototype contains 19 bones and six clips. Existing physical movement/collisions still drive speed. No new physics, head/hand tracking, finger joints, foot IK or full-body tracking claimed.
- Earlier Render deploy failed because two old tests expected 12 entries. Corrected tests require 13; follow-up deployment passed.

**Deferred at owner's request**
- Owner said manual Avatar-button press works, but wants automatic activation improved later; do not change initial entry until clarified.
- Owner noticed the live character's visual identity was not sufficiently faithful. Source-faithful correction (the supplied black outfit with yellow-toned skin, cyan/gray details) is saved as a reference, not published. It has rounded geometry, 19 joints, six clips, 13,304 triangles and a 613,840-byte GLB. Owner chose to keep current working version for now. Preview and approval before replacing active model.
- The separate refined Blue Boy and three girl skin references remain deferred; do not add them to live menu now.
- Camera proposal: desktop street FOV reduction from roughly 97° horizontal to roughly 86° with ultrawide cap was set aside and active camera restored. Keep it deferred. C-button switch to avatar mode is also a reference only.
- Future work: confirm exact activation behavior; review character previews; test smooth running, collision/curb/stair behavior, stance restoration, first/third-person camera, desktop and real VR; consider fixed-step controller and tracked limb IK. Maintain global crosshair removal except chess-board mode.

**Files / reference**
- [Detailed Task 40 handoff](task-40-references/2026-12-31-task40-avatar-ik-movement-handoff.md)
- [Corrected Black Boy preview](task-40-references/black-boy-source-faithful/BlackBoy_Source_Faithful_Preview.jpg)
- [Corrected Black Boy candidate](task-40-references/black-boy-source-faithful/BlackBoy_Refined.glb)
- Runtime: public/task40-black-avatar.js, public/task21-player-avatars.js, public/game.js, public/assets/task40-avatars/BlackBoy_Refined.glb, build.mjs.
- Reference checkpoint [d4d3cb56eccfa540a3e113d78d9c91c3e59a0a77](https://github.com/smarthome94000/ChinaTown/commit/d4d3cb56eccfa540a3e113d78d9c91c3e59a0a77).

## 3. Task 2027 — New Year fireworks
Published in [62accfb24d24dcdad28b0183bec7b314802ecf75](https://github.com/smarthome94000/ChinaTown/commit/62accfb24d24dcdad28b0183bec7b314802ecf75), Render dep-dcrih3ijnfac738t4us0; preserved in latest deploy.
- Existing two ports retained; one new roof-aware center launcher per requested block. Five launch groups total. Use existing high decorative effect (2× burst scale, 2.5× ordinary height); original greeting stays at its prior port. Night-only Fireworks 2027 toolbar button remains. 
| Added block | Game center x,z (m) | Decorative peak above game ground, before roof clearance override |
|---|---:|---:|
| Broadway / Pacific / Powell / Stockton | 135, -680 | 500–1,000 ft (152.4–304.8 m) |
| Broadway / Pacific / Kearny / Montgomery | 405, -680 | 500–1,000 ft (152.4–304.8 m) |
| Sutter / Bush / Montgomery / Sansome | 495, -40 | 600–1,100 ft (182.88–335.28 m) |
- Third new port adds 100 ft (30.48 m). New ports stagger start at 0.65, 1.3, 1.95 s, recur 3–5 s. Particle cap increased to 9,000; brightness, density, original port locations, greeting and night gating retained.
- Eight focused tests passed locally, including exact new coordinates, altitude delta, five port simulation, capped particles and day shutoff. Latest full Render suite passed. Real visual/performance testing needed, especially VR; do not increase effects further before profiling.
- Runtime public/task-2027-fireworks.js, public/game.js; [detailed fireworks handoff](2026-12-31-task-2027-fireworks-additional-ports.md).

## 4. Task 29 — Transamerica Pyramid laser colors
Published in latest runtime commit; both north and south banks of four emitters use **blue, green, blue, green** (hex 426cff, 38ff70, 426cff, 38ff70). Exact same sequence for window dot, core, halo, and outer glow.
- Eight total visual emitters (four north, four south); second row below spire, floor 42 of 44, 1.86 m spacing, 1,100 m beam length. Night-only; positions, direction, brightness, length and all other geometry unchanged. No actual external hardware.
- Local pure geometry/color regression passed; strengthened Three.js regression; all 322 Render tests passed. Visual check in live game remains pending.
- Runtime public/transamerica-lasers.js, public/transamerica-pyramid.js, public/game.js; [Pyramid editing notes](transamerica-pyramid-editing.md).

## 5. Resume checklist
1. Confirm latest Render service remains on successful runtime deploy above. Refresh in browser; switch to night mode; test all five fireworks launch groups and the alternating lasers from both sides.
2. Review actual performance and visibility (including standalone headset). If intervention necessary, first capture location/stance, screenshot and logs.
3. Only when owner resumes Task 40: approve source-faithful Black Boy visual before swapping; clarify manual vs automatic activation. Keep Blue Walker/other IDs and saved choices unchanged.
4. Do not modify unrelated street, traffic/Waymo, pedestrian/NPC, chess/online, or other project tasks during this handover. Keep earlier separate task handoffs intact.
5. Each future runtime change: focused tests, full regression/build, commit with precise scope, manual Render deployment when needed, verify live status and report any remaining visual tests.

**End state:** current working website stays live, Task 40 deferred references preserved, Task 2027 launchers and Task 29 laser update published. Documentation-only checkpoint; no further publication requested for the handover.
