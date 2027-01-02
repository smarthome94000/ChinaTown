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

## Status

User-approved mapping saved as Phase 5 research/implementation requirements. Runtime changes and deployment for Phase 5 are not yet complete or verified. Keep Phase 4 live while implementing and testing.
