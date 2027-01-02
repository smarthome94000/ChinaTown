# Chinatown C.0.1 — VR daytime graphics trial (handover)

Date: 2027-01-01 Pacific. Status: experimental branch only, not merged or published. Phase 9 remains live on Render (dep-dcs8t1mi0phs73dde03g, runtime commit fb9977bced1c08c45994f4ce8919ecb7b8cc1a86). User has resumed daytime graphics work; Phase 10 movement smoothness remains a separate future task. The branch name predates that clarification.

## User feedback and scope
- Daytime realism rated 1/10 by user; assistant visual estimate 2/10. User screenshots show flat facades, uniform asphalt/concrete, little apparent shadow depth, block-style avatars. Preserve the existing street layout, storefronts, vehicles, snow/rain, pigeons, nighttime and fireworks. User confirmed traffic and pedestrian speeds are generally correct, but intermittent slow walking remains to be diagnosed separately.
- Do not add music now. Downloadable-game music library was discussion only.
- Keep the same VR resolution, avoid new shadow-map passes and preserve the emergency performance mode.

## Work checkpoint
1. Daytime lighting trial (d065240f35c869a2740ff8854fbb9e8813b567d5). Daytime keyframes only: noon ambient reduced 2.2 to 1.45, direct raised 2.8 to 3.1, exposure reduced 1.25 to 1.12, sky and daylight tints adjusted. No new light or draw call. Compared all 721 nighttime minute-boundary samples: identical ambient/direct/exposure; lamp behavior and night state identical across full cycle. Nighttime color keyframes unchanged. 
2. Targeted regression test commit 39b8f68f7e96ae4415ef472d5c37bf08bb0233c6. 19 day/night tests passed.
3. Intermediate daytime VR detail trial: under adaptive level 1, retain coarse road/facade variation rather than turning off all surface detail. No additional geometry, textures, or draw calls; existing full-detail level 0 and emergency level 2 unchanged; explicit low-cost mode, desktop and nighttime behavior unchanged. Commits 5756e769ad5f3fe230fce09469d191aab16223a8, 144b4fdd4a425cda2110bb39c48acb8a97035a06, 1732ebbd6ed96f50d2f9249f87f5cee8e193efeb. Cache refresh for the performance helper included.
4. Local syntax check passed; 30 combined day-night and performance tests passed. No rendered visual comparison, GPU shader compilation, full build, or physical headset benchmark performed. Do not claim a realism or FPS improvement yet.

## Next steps
- Preview the trial in a quarantined build; compare same clear/cloudy/snow intersections and distances, record headset frame times and clarity.
- Check pavement joints and asphalt micro-detail, facade texture/recesses, window depth and contact shadows. Prefer baked or inexpensive shared materials; use no added VR shadow-map pass without measured headroom.
- Confirm snow-only white coverage and TV playback unchanged. Full regression build before publication. Do not merge or deploy without approval.
- Separate Phase 10 lead: public/vr-input.js movementFrame caps elapsed at 150 ms. Local simulation shows 200/250/500 ms frame advances 150 ms (75/60/30% normal time respectively). This is not evidence the headset actually sees those intervals; profile frame pacing before changing collision safety. No movement code changed.
