# Task 72 — VR Phase 5: Valve Index controller bindings

Date: 2027-01-01 (Pacific)
Project: Chinatown C.0.1 — existing main branch and Render service only.

## User-approved mapping

| Input | Game action |
|---|---|
| A (either controller) | Jump |
| B (either controller) | Enter / interact |
| Right controller trigger | Left mouse button (primary click and hold/drag) |
| Left controller trigger | Right mouse button (secondary click and hold where supported) |
| Left thumbstick | Keep walking |
| Right thumbstick | Keep existing turning |

**Interaction has priority (user clarification).** Prefer A = jump and B = enter/interact only when B is confirmed available and reliable. If B is unavailable or unreliable, switch to A = enter/interact and B = jump wherever exposed. Default to A = enter/interact until B can be verified on the actual headset; if B is not exposed at all, jumping remains unavailable through B until a supported custom binding is configured. Do not sacrifice reliable interaction for jumping. Keep mappings stable for the session; never swap during a button press.

Keep the system button reserved for SteamVR; do not change grip or trackpad behavior without user direction. Preserve PC controls and Phase 4 graphics/performance settings.

## Implementation considerations

- Existing `public/game.js` reads WebXR input sources for locomotion, and uses both controllers' selectstart/selectend for chess picks and drops. Separate triggers by handedness; retain right-hand primary ray pick/drag and route left-hand secondary actions without accidentally selecting chess pieces. Mouse-equivalent actions are in-game, not operating-system mouse injection.
- Use edge detection so held A/B buttons do not repeatedly jump or interact. Use the existing jump curve and reset on XR session end.
- The upstream Valve Index profile (https://github.com/immersive-web/webxr-input-profiles/blob/main/packages/registry/profiles/valve/valve-index.json) defines A at gamepad button 4, with B marked reserved and omitted from its standard gamepad button array. Detect actual browser exposure and validate a SteamVR custom binding if needed; do not assume B is always button 5 or remap the system button. See https://help.steampowered.com/en/faqs/view/57B5-E574-406A-4E61.
- Current desktop interaction/ride functions have immersive-mode restrictions; implement VR-safe boarding/interactions and world-space feedback rather than simply invoking a desktop DOM action or camera path.
- Test both controller hands, press/release, held button, disconnect/reconnect, right/left click semantics, existing chess, walking/turning, and desktop controls. Verify on the user's physical Valve Index with SteamVR/Chrome; simulated tests cannot establish whether B is exposed.

## Developer-managed controls (user clarification)

Do not add player-facing remapping settings, buttons, or URL options. Keep the layout fixed for players and easy for developers to alter through the single `INDEX_CONTROLLER_BINDING` configuration in `public/game.js`. Default interaction is A; the B index remains null until verified in the headset. Right trigger remains primary in-game chess selection/drag; left trigger is secondary/context cancel, not an OS-wide mouse injector. 

## Status

Initial VR-only runtime code saved in commit 699a23f9b498e9403fe6d45d527cf299b0e4afd3. Adds the interaction-first A mapping, proximity-based vehicle entry/exit and basic in-world information cards, jump handler gated on confirmed B input, and handed trigger behavior for Index. Ten simulated button assertions passed twice; JavaScript syntax and the ten previous performance tests passed. Headset validation, B exposure, full mouse-equivalent UI and live deployment remain unverified. No player-facing remapping UI added.

## Phase 5 follow-up — fixed run layout

After user reported a nonresponsive button, tests reproduced that the original code ignored generic-only WebXR fallback inputs, and B was intentionally unbound. User confirmed fixed layout: A interact, B jump, left trigger hold-to-run (Shift equivalent), right trigger primary in-game click. Left stick walking, right stick turning, PC controls and VR graphics unchanged. No player remapping UI.

Implementation commit 107ad6225d1a90d67a11d7f797642ce8cbfb926e: recognize Valve Index and compatible generic-only profiles; B index 5 is a test candidate only when exposed, not a guarantee of physical B identity. Left trigger scales the existing collision-checked VR walking displacement by 1.9 while held; release returns to normal. 12 simulated assertions passed twice, syntax passed. Physical headset verification pending.
