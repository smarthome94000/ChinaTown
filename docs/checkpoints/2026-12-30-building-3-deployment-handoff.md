# Chinatown C.0.1 — Building 3 deployment handoff

December 30, 2026 (Pacific time)

## Saved and published
- Deployed source commit: `6b543e940ba324a4ff46f17bc6b16f2967d4463c` (main).
- Render deploy: [dep-dcqu49rl550s73d14480](https://dashboard.render.com/static/srv-dcndr16c6qcc73d3b38g/deploys/dep-dcqu49rl550s73d14480), status `live` confirmed at 9:05 PM Pacific.
- Render build command: `npm ci && npm test && npm run build`; 236 tests passed, zero failures, zero skipped. Build uploaded successfully.
- Published site: https://chinatown-c01.onrender.com
- Prior live build (Task 49, bus free movement): `261beca154db4bbf0634627cd6b2bd17bb47c0eb`.

## Resume here
Read [Building 3 first-pass exterior](2026-12-30-merchant-building-3-first-pass.md) for scope, exact reference filenames, game-model dimensions, known photo limitations and implementation summary. Source: `public/merchant-block.js`, `public/merchant-building3-front.js`, `public/game.js`; tests: `tests/merchant-block.test.js`. Original reference uploads remain in the user's ChatGPT Library; the storefront composite used in the game is embedded in the source. Do not change adjacent lots or block Merchant Street.

## Next pass (not yet verified visually)
1. Inspect both roof heights and all three street-facing facades in-game at pedestrian scale in day and night modes.
2. Verify all storefronts, glass, sign spacing and windows match the supplied visual references without stretching. Refine source perspective and artifacts later.
3. Keep dimensions explicitly approximate, and defer interiors and fine architectural details until requested.
4. Retain all unrelated systems, including previously deployed Task 49 bus functionality.

Render reports the site live; visual acceptance and browser-level smoke testing remain separate. This handoff is documentation-only and does not require another site rebuild. Auto-deploy remains off; manually deploy future reviewed code changes.