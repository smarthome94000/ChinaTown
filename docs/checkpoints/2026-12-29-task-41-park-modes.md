# Task 41 — Park chess modes, facing and physical dragging

- Default start and view: North. North pieces face South, South/East/West pieces face North (glyph orientation only; movement rules untouched).
- AI Mode: four autonomous bots with Pause/Resume AI. All-bot play pauses when leaving park chess. Undo goes back one move in this mode.
- Freestyle Mode: one local operator may play whichever of the four seats is currently on turn. Legal moves and existing clockwise/counterclockwise settings remain in force.
- Existing Solo + 3 AI, 2 humans + 2 AI and 3 humans + AI remain selectable. Choose mode in Settings, then New game. Table and adjacent carpet remain synchronized.
- Direct 3D drag preview now follows mouse, touch or VR controller ray; the lifted piece can travel freely over/off the board without changing logical state. Valid release commits the legal move; invalid release, same-origin release or interruption restores the piece. Click selection remains available.
- Hide Menu hides chess HUD and prevents reopening chess settings until menu is shown; direct world interaction remains available. No separate gameplay canvas.
- Task 35 street lighting canceled by user before any code edits; no lighting/traffic changes.
- Nine targeted chess tests and JavaScript syntax checks passed locally. In-game and headset verification pending.

- Reconciled with Render's existing 50-foot north-lawn release f3ec72a6, preserving north lawn location and prior changes. Default entry is now the North side lawn board. Nine tests passed again.
- Next requested task (after this drag release): chess-only close-up zoom to 1–2 inches, with an upper-hemisphere multi-angle/dome camera. Not yet implemented.
