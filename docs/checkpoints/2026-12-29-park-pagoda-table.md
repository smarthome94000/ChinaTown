# Chinatown C.0.1 — park pagoda chess table handoff
December 29, 2026, Pacific time.

## Correct project and task
Live target https://chinatown-c01.onrender.com/; repository smarthome94000/ChinaTown main; Render static service srv-dcndr16c6qcc73d3b38g. User clarified explicitly that this is ONLY the table in the existing park pagoda. Do not replace the city, change the park pavilion itself, or work on the separate Cyber Chess 4 game. Cyber Chess site is reference only. The unrelated standalone Cyber Chess prototype is on its own branch and is not used here.

## Implemented
- In public/tea-garden.js, table centered at local (0,0), corresponding to park.x, park.z in the existing Clay Garden / East West Pavilion.
- Dimensions 4 ft × 4 ft × 3 ft high from raised pavilion deck (1.2192 × 1.2192 × 0.9144 metres).
- Green tabletop, four legs and apron, 192 white board squares with separated north/east/south/west 8-by-4 sections and 8-by-8 center; diagonal marks. Collision footprint registered using existing wall/rect helper.
- User references: chess 44(1).webp and p1 (12)(1).webp. No Christmas room, TV or other elements added. Existing market chess unchanged.
- This milestone is a physical table and board only, not playable pieces or gameplay. User said build that first.

## Verification and resume
JavaScript syntax and two targeted geometry tests passed locally (park coordinates stubbed to isolate geometry); full Render build and in-game visual check pending at note creation. Test path test/pagoda-table.test.js. Latest prior live deployment dep-dcput23tqb8s73c065dg at main 9b4bb09138af237c319036cb94febe69ef5842a1, automatic deployment off. Code commit 43f04da67ca22b27245146e0811d761e619046ed; tests 12d9ebdc85bff345f2295f88a83c2cd2c61a9f4a. Deploy only the confirmed Chinatown service after verifying main; verify exact live commit and inspect table in the pavilion. If visual details need changes, make them only to the table. Preserve all other work.

## Deployment follow-up
Initial deployment dep-dcpv9q7b9u1s738opkn0 failed only because the old pavilion regression expected an unobstructed center path. The new collision is intentional. Updated test/tea-garden.test.js to validate a detour on the deck, both directions, and blocked table footprint, preserving original pavilion geometry assertions (commit 1146dd37ce45d519dd3d5a188737c226118ae14d). Retry Render and verify the live commit before claiming publication.
