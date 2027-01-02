# Chinatown C.0.1 — Clean handover, January 1, 2027 (Pacific)

## Stop point and release state
User requested a final clean handover, not another deployment. The production game remains Phase 9. No code merged from the experimental daytime branch. Pause further edits/publishing until user resumes.

- GitHub: https://github.com/smarthome94000/ChinaTown
- Live game: https://chinatown-c01.onrender.com/
- Static Render service: srv-dcndr16c6qcc73d3b38g; verified latest live deploy dep-dcs91vajnfac73avc9g0, commit a034760036a3d88891c101a9af8a96400109919e, manual redeploy of Phase 9 code with updated docs. Prior deploy dep-dcs8t1mi0phs73dde03g is deactivated.
- Multiplayer Render service: srv-dcrdiltckfvc73adqhjg; verified live deploy dep-dcs8nn7b9u1s73clfm70, commit 3d0350944b75127385f451856bf6e7c793abc44e. Branch task41-guest-room-server-prototype.

## Completed and live
### Task 72 Phase 8: VR world timing and precipitation
- Preserve elapsed simulation time through bounded substeps for ordinary slow XR frames, not global speed multiplication. Weather precipitation attached to actual world-space headset position.
- Render full build 347 tests passed for Phase 8. User confirmed rain and snow work and pigeons appear in clear daytime; do not change pigeon rules. Snow-covered pavement should be white in Snow mode, clear/cloudy dry and rain dark/wet. User confirmed weather looks good. Vehicle and pedestrian motion generally correct; intermittent walking slowdown remains.
- Preserve TV/video playback and all night/fireworks behavior.

### Task Cleanup Phase 9: world rendering / fireworks performance reference
- [Detailed checkpoint](2027-01-01-task-cleanup.md). Indexed nighttime road-light geometry uses 384 instead of 960 dynamic vertices per lamp, preserving 320 triangles, colors and clipping. Exact CPU equivalence twice; nine targeted tests passed. No measured headset FPS improvement. User reported similar rendering but movement and cars generally work.
- Fireworks important; no changes to their colors, brightness, density, locations, duration, timing or text. User uses fireworks as a visual indicator of rendering smoothness.
- No resolution reductions, asset removal, gameplay acceleration or music changes.

### Online world and transport
- Tasks 41, 13 and 49. Live relay tests: five guests received each other's positions; separate Waymo and bus seat rotation tests passed. Four distinct seats, fifth waits then takes a vacated seat; occupied seat request rejected. Eight Waymos x four seats = 32 player capacity; bus positions designated four per bus in prototype.
- Server-side test only; actual client/in-game shared vehicle motion, seat binding and multiplayer game state still need integration. Do not call full multiplayer complete. Preserve account-free guest entry and intended common room.

## Experimental daytime graphics — NOT live
- Branch [daytime-graphics-phase-10](https://github.com/smarthome94000/ChinaTown/tree/daytime-graphics-phase-10), saved checkpoint commit 838526bac57ecc9e98cdcc8f7f916334d9981c14. Historical branch name; Phase 10 movement is a separate user-defined task.
- [Detailed branch handover](https://github.com/smarthome94000/ChinaTown/blob/daytime-graphics-phase-10/docs/checkpoints/2027-01-01-vr-daytime-graphics-handover.md).
- Lighting trial: existing lights only; noon ambient 2.2→1.45, direct 2.8→3.1, exposure 1.25→1.12; daylight colors adjusted. Night keyframes preserved.
- Intermediate adaptive VR tier retains lightweight coarse asphalt and facade variation instead of flat surfaces; maximum detail and emergency low-cost tiers unchanged. No new geometry, draw calls or texture files.
- 30 targeted tests passed (day/night and performance); JS syntax checked. GPU shader compilation, full regression build, visual comparison and physical headset verification pending. No claim of actual frame-rate gain or realism score improvement.
- User rated daytime 1/10; assistant rated approximately 2/10. Goals: realistic sunlight/ambient contrast, pavement and sidewalk surface detail, building facades/windows, depth/contact shadows, more realistic characters. Preserve street layout, existing assets, rain/snow, night and fireworks. Target improvement without sacrificing VR speed. Next: preview this isolated branch, test identical scenes in Clear/Cloudy/Rain/Snow, compare headset frame timing and appearance, then seek approval before merge/deploy.

## Phase 10 — next movement task, not implemented
- User requested this label for intermittent slow/glitchy walking. Existing world movement generally correct; diagnose frame pacing separately.
- public/vr-input.js movementFrame clamps long frames to 150ms; local timing simulation shows 200/250/500ms frames advance 150ms (75/60/30% normal time). This is a hypothesis, not measured headset evidence. Capture headset frame intervals; maintain collision-safe movement, no teleporting or speeding video/game clock. No Phase 10 movement code changes.

## Future discussion only (do not execute)
- Downloadable game optionally including approximately 400 MB of user-authorized music, local playback one track at a time; not a task for today. Online multiplayer still needs internet.
- Preserve the live baseline until user asks to resume, and save checkpoints regularly for continuity across sessions.

## Resume checklist
1. Read this handover, Phase 9 checkpoint and branch handover; confirm current GitHub/Render state, since it may have changed.
2. Resume VR daytime visual trial on isolated branch, unless user chooses Phase 10 instead.
3. Run full tests/build, verify visuals and timing on physical headset, protect nighttime/audio/weather/transport.
4. Obtain approval before merging/publishing and update checkpoint with exact commit, Render deployment and test results.
