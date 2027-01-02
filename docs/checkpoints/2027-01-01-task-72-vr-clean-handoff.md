# Chinatown C.0.1 — Task 72 VR clean, detailed handoff
**Date:** Friday, January 1, 2027 (Pacific). **Status:** published; real headset acceptance still pending.

## 1. Authoritative recovery point
- Existing repository: https://github.com/smarthome94000/ChinaTown — branch `main`. Do not duplicate, rename or migrate the game.
- Render static service: `srv-dcndr16c6qcc73d3b38g`; https://chinatown-c01.onrender.com/ . Dashboard: https://dashboard.render.com/static/srv-dcndr16c6qcc73d3b38g .
- Latest confirmed live commit: `db38ff2e10e315f0f52287e8a8917cb4d7bf7a46` (optional-dot checkpoint). Runtime commit: `890c5a5192419c66662e41f22a4b8b0b989317c9`; verified current public/game.js blob `904c89f9073b82e82ae568c76cd30166995d5899`.
- Render deploy `dep-dcs7kkh42hec73cfkc40` confirmed LIVE Jan 1 at 8:19:08 PM PST. Build logs: **347 tests, 347 passed, 0 failed**. Render build command: `npm ci && npm test && npm run build`; publishes `dist`. Auto-deploy is disabled on this existing static service.
- This handoff is documentation only; do not unnecessarily redeploy it. Keep the above live commit as the fallback. No assets or user reference screenshots copied into the repo.

## 2. Phase ledger
| Stage | Final or relevant verified commit | Scope |
|---|---|---|
| Phase 1 research | f92675aec2105ca9fb9cfdda3e32eb14d11ecfb0 | VR profiling and future optimization research; distinct from implementation |
| Phase 1 implementation | 4a77edf36b7cee10e2569df0dc54efea7ee0abff | VR clarity and fallback |
| Phase 2 | d8dc060e7954814fb603b9b8ff3633679b072f2a | Restore street lamps/light pools and texture filtering |
| Phase 3 | ae66cca8a2811c9a21b8764f0cc08410e6b81fbb | Distant 300–400 ft clarity profiles, trilinear sampling, desktop texture restoration |
| Phase 4 | fbcf556bc08a14764d1b1ae170a28b2106c9acb9 | VR material sharpening, adaptive frame budget, storefront clarity and pacing |
| Phase 5 revised | 107ad6225d1a90d67a11d7f797642ce8cbfb926e | Fixed developer-managed Index controls, generic fallback, left trigger run |
| Phase 6 | 6306f3dd3e3560d1d766da1fab7b2b627d09e9af | Vehicle right-stick look and remove generic empty-space submenu |
| Phase 7 | 03f4cdaf542f0625776a3bc1215cfcbbbb4b11e2 | VR walking inside standard and articulated buses |
| Optional center dot | 890c5a5192419c66662e41f22a4b8b0b989317c9 | Tiny dim VR gaze reference, opt-in, directly under Reset defaults |

Prior checkpoint files:
- [Phase 1 research](2027-01-01-task-72-vr-phase-1-research.md)
- [Phase 5 controller mappings](2027-01-01-task-72-vr-phase-5-controller-bindings.md) — follow-up section supersedes initial layout.
- [Phase 6 passenger look](2027-01-01-task-72-vr-phase-6-passenger-look.md)
- [Phase 7 bus walking](2027-01-01-task-72-vr-phase-7-bus-walking.md)
- [Optional center dot](2027-01-01-task-72-optional-vr-center-dot.md)

## 3. Fixed VR controller intent (Valve Index / SteamVR / Chrome)
| Input | On foot | In Waymo | In city bus |
|---|---|---|---|
| Left thumbstick | Walk | No translation (remain seated) | Walk forward/back/side, existing aisle and door limits |
| Right thumbstick | Existing snap-turn | Smooth yaw/pitch look | Smooth yaw/pitch look |
| A | Interact, enter; empty space no action | Request/cancel exit | Request/cancel exit |
| B | Jump, only if exposed by runtime | No jump | No jump |
| Left trigger | Hold run (1.9x) | No translation | Existing bus run speed |
| Right trigger | Primary in-game select/drag | Primary in-game intent, full TV/UI support not yet verified | Primary in-game intent |
| Head tracking | Active | Active | Active |

No player-facing VR remapping menu. Keep changes centralized in `INDEX_CONTROLLER_BINDING` in public/game.js. A candidate index 4; B candidate 5 only if provided by browser. Actual B physical identity/exposure remains unverified; do not claim guaranteed or assign the SteamVR system button. Primary trigger is an in-game selection handler, not an operating-system mouse injection. Desktop settings/controls and desktop graphics preserved.

User reported A interacted a little but displayed a generic floating submenu in open space (removed in Phase 6). User reported passenger camera stopped responding, and bus walking stopped: respective changes are Phase 6 and Phase 7. No subsequent explicit physical pass/fail for those changes recorded. Shop/landmark/chess information cards remain intentional. Waymo stays seated; bus riders stand/walk freely within existing aisle/door rules.

## 4. Center dot
Controls/settings → immediately below **Reset defaults** → **VR center dot: On/Off**. Off initially, saved in localStorage as `ct-vr-center-dot`. Enable before entering VR. One shared headset-relative view dot across Chinatown areas, vehicles and online sessions; no separate instance needed in same world. Visual only, not a raycast target, no desktop crosshair. Radius .005 m at a 5 m distance, material opacity .32, approximately .11 degree angular diameter. Physical visibility/comfort needs testing. Do not add a controller-remapping UI.

## 5. Code map and safe next work
- `public/game.js`: XR session lifecycle, input sources, `indexCompatible`, `indexFaceEdges`, `indexRunHeld`, `xrInteract`, `xrPassengerLook`, `xrBusWalk`, `updateXRPassenger`, `updateXR`, `updateXRDot`, controls settings, right-trigger selection and park/market chess hit logic.
- `public/vr-input.js`: existing stick deadzone, XR movement/snap turn and frame substeps.
- `public/city-bus.js`: moveBusPassenger, busInteriorPlan and busNearDoor used by existing desktop and VR; both bus variants. No bus asset changes.
- `public/render-performance.js`: headset clarity, texture filters, restoration, adaptive foveation and frame budget. Keep Phase 4 quality settings unchanged while fixing input.
- User's next requested work: **VR chess interaction**. The center dot is a gaze guide, whereas existing chess selection rays originate from the controller. Determine desired gaze-vs-controller targeting; do not silently change chess/game rules. Verify park/table/lawn and market chess select, drag/drop, release, cancel, AI and freestyle, and online synchronization as applicable. Existing desktop chess must remain unchanged. Inspect parkChessRay/chessTarget and immersive restrictions on openParkChess. No chess-specific fix was implemented during the center-dot change.
- Validate right trigger for ordinary game UI/TV as separate work if needed. Do not claim support for all DOM/OS mouse events. B may require a SteamVR binding exposed by WebXR.

## 6. Acceptance checklist (physical headset)
1. Exit VR, refresh existing game URL, reenter with SteamVR controllers activated. Ensure correct build.
2. On foot: A near Waymo/bus enters; A in empty space does nothing; left stick walks, left trigger accelerates and releases; B jump if exposed; right trigger selects; no repeated A/B action when held.
3. In Waymo: right stick looks in all four directions, head tracking works, no unwanted translation, A exits safely and resets standing pitch.
4. Both bus models: left stick all four directions, aisle and end boundaries, run/release, right-stick look, moving vehicle turns, exit at clear curb.
5. Center dot off/on, saved across reload, visible in street/vehicle/chess areas, comfortable and small; no effect on click targets.
6. Regression: PC input, VR graphics/day-night/weather, traffic/pedestrians, existing chess and screen functions. Do not modify unrelated game systems.
7. Record results before changing bindings again. If something fails, distinguish physical button exposure, game action mapping and UI/raycast mechanics.

## 7. Verification and release discipline
- Full Render build: 347/347 tests passed; deployment live. This is not proof of headset operation.
- Local targeted validation during this session: revised Phase 5 12 simulated input assertions twice; Phase 6 10 additional directional/limits/source assertions; Phase 7 21 assertions twice (including bus bounds, both variants, run and release); center dot 13 source checks and JS syntax. Targeted scratch checks were local, not added to the repository's test suite. Recreate as needed or add proper regression tests in next session. No hardware test from assistant.
- Before implementation: fetch latest main and check Render live commit; avoid overwriting unrelated concurrent autonomous commits. Use one small change at a time, run syntax and regressions locally, then publish through the existing Render static service only after tests pass. Confirm exact commit and live status from Render. To recover from a regression, restore only affected source from the known live commit above, test it, and deploy; do not force-reset main. Existing scheduled automation settings were not changed; verify latest HEAD at resume.
- Preserve existing project URL, map, vehicles, pedestrians, weather, sounds, day/night, TVs, chess assets and prior tuning. Do not duplicate game or create new service. 
