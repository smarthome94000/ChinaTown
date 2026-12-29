# Chinatown C.0.1 — Task 41 turnover, 2026-12-29

## Resume only this project
- Live site: https://chinatown-c01.onrender.com/
- GitHub: https://github.com/smarthome94000/ChinaTown — main
- Render static service: srv-dcndr16c6qcc73d3b38g
- Verified live implementation: 7dc20ac3767a7f02db27f7795e43f82fff34f08c
- Render deploy: dep-dcq3p4ijnfac73e5l88g — live, completed 2026-12-29 3:05:38 PM Pacific.
- This handoff is documentation/reference-only; no gameplay change or new deployment is needed. Do not duplicate the game or switch to the canceled separate Chinatown project.

## Completed and published
- Task 41: shared park table and 50-foot north-lawn 4-seat chessboard with 88 starting pieces, 533 legal intersections, North start by default, clockwise/counterclockwise options.
- Lawn mat: opaque raised playing surface, matte green edges, exactly 2-inch thick mat on an inset underlay, no competing board planes.
- Original ornate medallion models inspired by the three user-provided reference photos. Lightweight shared geometry and cached face/body materials for VR. North black, East pink, South blue (formerly red), West gold (formerly green), full-color bodies and faces. Existing glyph facings retained.
- Direct pickup and legal placement with invalid drop returning piece. Four-move Undo in every mode. Four bots pause after Undo.
- Solo, 4-bot AI and Freestyle modes available. Continuous AI exhibition continues when the player exits Chess Mode while Chinatown remains open. Win, draw, or 20 consecutive individual capture-free moves with only two sides remaining triggers a fresh four-side match after a brief delay. Pause or switch to a human mode/New Game to stop exhibition. No server persistence when the game tab closes.
- Chess camera is single regular first-person walk-around: WASD; left-drag on empty space or right-drag to look; left-drag pieces. Desktop gamepad left stick moves and right stick looks. No dome, overhead, zoom buttons or chess mouse-wheel zoom. Z stand; X sit; C prone (first-person eye approximately one inch over floor); Space three-foot jump.
- Task 35 street lamps was explicitly paused; do not change it.

## Main relevant files
- public/game.js (controls/camera; current live implementation)
- public/park-vr-chess-core.js (board rules/AI restart)
- public/park-vr-chess-table.js (both boards, controls, mat, AI scheduler)
- public/park-chess-piece-visuals.js (original sculpted pieces, team materials)
- public/player-stance.js (Z/X/C/Space)
- public/gamepad-input.js; public/tea-garden.js
- test/park-vr-chess.test.js; test/park-chess-piece-visuals.test.js; test/player-stance.test.js; test/gamepad-input.test.js
- Earlier checkpoints in docs/checkpoints: 2026-12-29-task-41-stance-jump-zoom.md, 2026-12-29-task-41-raised-mat.md, 2026-12-29-task-41-gold-pieces.md, 2026-12-29-task-41-ai-colours-controls.md.
- User-provided reference photographs under docs/references/task-41/ (reference only; procedural game assets do not depend on them).

## Testing and next work
Re-ran the four targeted test files: 27 passed, zero failed. Render confirmed the same implementation commit is live. Actual visual appearance, physical controller behavior and physical VR headset performance still need confirmation; do not claim these are verified. User reported mouse-look trouble before the latest left-drag/controller fix, and pickup could feel smoother. Wait for user feedback on that latest build. Requested later: improve pickup feel, set default Freestyle/local shared play, physical right-hand corner turn indicators for North/East/South/West; zoom remains disabled by explicit request until user wants it tackled again. Do not add unrelated changes during turnover.
