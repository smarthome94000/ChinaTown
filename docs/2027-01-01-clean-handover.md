# Chinatown C.0.1 — Clean session handover, January 1, 2027

## Release checkpoint
- Repository: https://github.com/smarthome94000/ChinaTown (main).
- Stable live site: https://chinatown-c01.onrender.com
- Verified live Render deployment: dep-dcs37hqjnfac73afs2vg, service srv-dcndr16c6qcc73d3b38g.
- Live application commit: `0c743f67f4da1e086c93157e25977c5e3e1b9d34` ("Task 26: pilot three traffic signal poles at Kearny and Clay").
- The user tested the pilot and said it looked great. They requested the remaining modifications be left for later. This handover is documentation only: no gameplay changes, no new deployment, no rollback, and no map repairs.
- Render manual deployment; production build command: npm ci && npm test && npm run build; publish directory dist. The next builder should run tests before requesting deployment.

## Task 41 — Park pagoda chess (completed and published)
- Application commit: 73fd03ef620b0eb239ada7d5cafd590e02c9481a; succeeded in Render before becoming part of the latest live release.
- Core and table: public/park-vr-chess-core.js, public/park-vr-chess-table.js.
- Tests: test/park-vr-chess-strategy.test.js (12 focused tests reported passing before deployment).
- Detailed original specification: docs/task-41-references/2027-01-01-park-chess-rule-changes.md.
- Applies to four teams on the 533-intersection park pagoda board only; Golden Harvest Market / Bush & Grant chess unchanged.
- Pawn: 70% defense / 30% offense. Forward in own territory; once in the 13×13 Battle Zone, moves one orthogonal intersection in any direction, including captures. Can travel to opponents' territories or back to the Battle Zone, but cannot return to home. Protect friendly pieces; calculated sacrifices allowed.
- Car/rook: 35% defense / 65% offense. Safe legal attacks, prioritize viable king attacks, avoid sacrificing for inferior pieces, reposition stranded cars legally.
- Horse: 60% defense / 40% offense. Defend own side and respond to invading cars/cannons.
- Bodyguard: 90% defense / 10% offense. Protect king, sacrifice if necessary, retain palace movement.
- Elephant: 90% defense / 10% offense. Defensive positions and blocking attacks, sacrifice to save king if needed, retain movement constraints.
- Cannon: 65% defense / 35% offense. Preserve cannon, favor pawn screens, avoid stranded positions, legally move toward battle zone/home.
- Percentages are heuristic tactical priorities, not fixed move quotas or measured frequencies. Threat detection uses conservative one-ply pseudo-legal lookahead; live play tuning remains possible. Existing move legality and king safety remain controlling.

## Task 26 — Kearny & Clay traffic light pilot (completed, published, visually accepted)
- Only this fictional in-game intersection. Do not propagate to other streets or intersections without approval.
- Implementation: public/task26-traffic-lights.js, integrated once next to renderStreetSigns in public/game.js.
- Test: test/task26-traffic-lights.test.js. Three focused plan tests passed; Three.js r170 scene smoke test confirmed 54 meshes, four active lenses and idempotent rendering; full Render build passed and published module was verified against the tested source.
- Original spec: docs/task-26-references/2027-01-01-kearny-clay-pilot.md.
- Kearny center x=360, Clay center z=-400, north is negative z; Kearny half-width 8 m, Clay half-width 4 m. In-game traffic directions are Kearny northbound and Clay eastbound.
- Three existing pilot poles, 2 ft (0.6096 m) setback from both curb edges to pole center:
  - NE (368.6096, -404.6096): two perpendicular heads face west (red) and south (green).
  - NW (351.3904, -404.6096): one west-facing red head.
  - SW (351.3904, -395.3904): one west-facing red head.
  - SE: original street-name sign only; leave unchanged.
- Match original four-way street-name pole: dark green #26523f, roughness .72, 7.5048 m (~24.62 ft) high, tapered 0.095/0.12 m radii (approximately 7.5/9.4 inches diameter). These values supersede initial illustrative silver 15-foot/11-inch mockup. Preserve pole positions, travel paths, crosswalks and street sign.
- Lights are static display only. No changes to vehicle or pedestrian AI, no new audio or timing. Existing map was reported fixed by the user, do not investigate or repair it without a new request.

## Next session — approved design direction, implementation deferred
1. Add a second head to the existing NW pole, facing south with a static green aspect to match NE. Desired 3 poles and 5 vehicle heads (NE=2, NW=2, SW=1); SE unchanged. A draft layout was prepared and four focused tests passed earlier, but it was not committed or deployed; verify/reapply the small NW heads list change to public/task26-traffic-lights.js. Update regression tests to expect five heads and both north poles carrying south-facing green heads.
2. Add square pedestrian signal displays below the vehicle lights, on the inner sidewalk sides of the existing pilot poles, 12 ft (3.6576 m) above sidewalk. The working interpretation is a display mounted on the pole rather than adding new poles; confirm exact number and facing if needed. Keep existing sign and travel paths clear. White walk symbol, visible numeric 30-to-0 countdown and red hand. User said to fix later; no pedestrian models, timer code, or new movement rules have been committed or deployed.
3. First verify visual model, display orientation/visibility and height, then tune vehicle timing and pedestrian phases one at a time; coordinate conflicting crossings. Do not enable vehicle/NPC stopping or citywide traffic signals prematurely. User will test first.
4. When publishing a future signal module edit, update build.mjs to content-version its dependency in game.js (analogous to the existing day/night module versioning). This is a suggested cache-invalidation improvement, not live now.
5. User-provided design references used in the session: initial Task 26 traffic signal mockup, lights.webp corner diagram and kearny and clay.webp in-game screenshot. The newer three-pole diagram and matching dark-green pole instruction take precedence over the original four-pole generic mockup.

## Earlier same-day graphics checkpoint
- Commit 9ae9b1cdf6aa1a7dcbe4fde019c2ff314c032584: PC graphics phase 2, sharper rendering scale, material detail and warmer street illumination. This preceded the chess and pilot releases; not independently retested during the signal handover.
- No graphics, avatar, bus, ambient sound, or online changes are proposed by this handover.

## End state
The existing live release remains the known-good checkpoint. Save this handover to main as documentation only. No deployment required for this document. Resume at Task 26 NW second signal and pedestrian displays only when the user requests further work.
