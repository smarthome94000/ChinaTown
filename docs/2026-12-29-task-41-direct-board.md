# Task 41.Chess.VR Chess — direct scene interaction

- Chinatown C.0.1 park pagoda only; existing 4 ft × 4 ft × 3 ft table unchanged.
- Park chess opens at the North side, looking South, with no modal. Optional settings are on the left, not a separate playable canvas. A compact HUD controls table, carpet, overhead view, aim, settings, undo and exit.
- Select a world piece to lift it and show legal destinations. Click another highlighted intersection or hold and drag/release to move. Both surfaces project onto the same 533-point rule engine and use the same selection, match history, turns, and 88 starting pieces. Controller select events share this path; headset operation is not yet verified.
- The proposed adjacent carpet is about 8 ft square, offset 2.55 m east of the table, inside the pavilion. Carpet scale/location are provisional and can be adjusted.
- A crosshair cursor appears only during Park Chess; optional Aim enables a centered crosshair and mouse-look. Leaving chess removes both. Other camera/game modes retain the Task 13 no-crosshair behavior.
- Automated local checks: dimensions, intersection mappings, rule engine, menu entry and crosshair scope. Full build/deployment checks are on Render.

## Verified publication and handoff — December 29, 2026

- Published implementation: [3c93efa](https://github.com/smarthome94000/ChinaTown/commit/3c93efa59d72746d1087098ffb15fe284808f481).
- [Live Chinatown C.0.1](https://chinatown-c01.onrender.com/) — [verified Render deployment](https://dashboard.render.com/static/srv-dcndr16c6qcc73d3b38g/deploys/dep-dcq02vg473hc739bc0jg).
- Nine focused automated checks passed; Render completed the full npm test/build pipeline and marked the deployment live.
- On the live site, Park chess opened directly to the North-facing-South table without the large menu. A North soldier was selected, visibly lifted, and moved to a legal destination in the overhead physical view. AI turns proceeded, then the enlarged carpet reflected the moved soldier and the AI moves. The canvas cursor was verified as crosshair in chess mode.
- The optional centered Aim (pointer lock) did not activate in the cloud browser; verify on the user's actual computer and then headset. Drag-release, Android/touch, and full VR headset controls require further manual testing. Online multiplayer remains pending; carpet position/size are provisional.
- The layout retains 533 intersections, 88 starting pieces, 22 per seat. North pieces face South; South/East/West visually face North; movement remains seat-relative. The original park table dimensions and location remain unchanged.
- Prior research and source references: [Task 41 reference archive](./task-41-references/). User's original screenshot showed a menu overlay intercepting interaction; the overlay has been removed from regular play.

## NEXT HANDOFF — Bush Street & Grant Avenue chessboard crosshair

**Notes only; do not implement in this checkpoint.** User requested the next test/fix be the separate existing chessboard at Bush & Grant (Golden Harvest Market). Preserve its current game, table, pieces, and rules. Inspect existing market chess, then add or correct its targeting crosshair so it appears only during active chessboard play and disappears on exit, menu-only state or normal city exploration. Verify piece selection and legal movement at that board, ensure Park VR Chess remains working, and keep Task 13's global no-crosshair behavior. Review `public/market-chess-table.js`, `public/market-chess-core.js`, `public/game.js`, and `public/style.css`. Test desktop and VR aiming separately. Save future implementation under the Bush & Grant chess task; this note is a handoff, not a deployed change.

No gameplay source was modified in this documentation-only checkpoint.

## Park night-mode lighting — December 29, 2026
User corrected the task number from 29 to 41: both the park tabletop and north lawn board, including the chess pieces, should softly illuminate in night mode. The separate Golden Harvest Market game remains unchanged. See [Task 41 night-glow record](task-41-park-chess-night-glow-2026-12-29.md). All 20 targeted park-chess and glow tests passed; live appearance and headset review remain pending.

## AI move timing — December 29, 2026

User requested each AI chess turn wait a randomly selected three to six seconds. Park tabletop and north lawn share the scheduler; bot turns now independently sample 3,000–6,000 milliseconds inclusive instead of 400 ms, including AI turns in mixed modes. Human moves remain immediate. Clicking on a bot turn no longer restarts its timer; entering or leaving park chess in four-bot AI mode preserves the pending move. Pause/resume, undo and the existing automatic restart interval retain their prior behavior. The separate Golden Harvest Market game is unchanged. Timing boundary and 10,000 random samples checked; full Render build and manual gameplay verification pending. Implementation commit: bd9594a2c232b95e4f95a05befc63d1e50b14d0a.

## December 31 — menu layout first
User supplied a four-player chess menu screenshot. Park Settings now uses a single scrollable column: turn order, New game, Play Online, Online players, Create room, Download Offline, Players, Your seat, First player, Turn direction, Board color, status, Move history and Take back moves. Existing local behavior and AI autoplay remain; actual seat colors and default North are preserved rather than changing the board. Play Online, online player selector, Create room, and Download Offline are disabled visual placeholders until the user requests networking/export functionality. Move history retains existing recent-20 record behavior. Market game unchanged. Additional reference screenshot pending.

Room screenshot follow-up: Play Online opens a local UI preview only. Left menu exposes preview player list, display name, invite link and leave-room controls; right chat has a disabled message field and Send. The independent Hide/Show Menu and Hide/Show Chat Box switches work only in this preview and disappear on leaving it or Park Chess. Create room, name save, invitation copy, chat transport and download remain unavailable. No connection or online match is created.
