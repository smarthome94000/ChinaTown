# Task 41 — Park VR Chess: Cyber Chess VR Room handover study

January 1, 2027. User-supplied [Cyber Chess VR Room Builder Handover](Cyber_Chess_VR_Room_Builder_Handover.pdf), reference only. This six-page document describes broader social-room requirements and an unverified implementation, not the authoritative rules or code of the Chinatown park chess game.

## Keep separate

- Park pagoda: original four-sided Xiangqi (Task 41.Chess.VR Chess), 533 intersections and 88 pieces. Table and lawn share a game state. Default four-bot exhibition; local human/freestyle and solo/bot settings are applied on New Game. Park multiplayer seats were deferred; do not activate or promise online play, voice, or shared media in this area.
- Golden Harvest Market at Bush and Grant: separate 192-square Cyber Chess Western-style variant. Do not mix its pawn promotion, draw counters, piece types or board coordinates into park Xiangqi.
- The reference PDF proposes a cylindrical room (~1,000 sq ft, ~20 ft high), 3 ft square table, night skyline and Valve Index support, which are historical room concepts, not requirements to replace the Chinatown pagoda or its existing table/carpet dimensions. Current project priority is desktop PC web graphics and functionality; mobile and VR compatibility work deferred unless specifically requested.
- Orthodox castling, en passant and queen promotion listed in the PDF are standard chess examples, not Xiangqi rules.

## Existing park source comparison

Inspected `public/park-vr-chess-core.js` (blob e3bbbdc5513c68d4b2d8d033108d96beb7ccfdb9) and `public/park-vr-chess-table.js` (blob 71ce5b911ed338ae9cc7369759ce812f39f7d10a).

- 27×27 logical grid minus four 7×7 corners; row-major valid IDs 1–533. Four teams of 22, rotated from North's home arm.
- Chariot straight unobstructed; cannon straight unobstructed for quiet move and exactly one screen for capture; horse L move with a blocked-leg restriction; elephant diagonally two with blocked eye and home-arm restriction; guard diagonal inside palace bounds; king orthogonal inside palace bounds, with open-file king capture; soldier forward, lateral only after crossing into the center. Legal moves must keep own king safe.
- Current engine permits capturing a king and eliminates a team when its king is taken or it has no legal moves; last surviving team wins. This is the current provisional variant, not a claim that the external site uses the same rules.
- Four-bot exhibition restarts on win/draw or after 20 capture-free completed moves with only two teams remaining. Undo restores up to four snapshots and pauses four-bot play in the table UI. Do not import the market's 120/40 quiet-move rule.
- Piece interaction, selection targets and mirror table/lawn views exist in source. The local menu offers AI, solo/human mixtures and freestyle; online world guests use the local freestyle board until shared seating is implemented. The PDF's offline packages, headset-specific support, voice, media or authoritative network features require separate verification and scope approval.

## Isolated source checks: 8/8 passed

533 points / 88 pieces / 22 per team and endpoint IDs; seat rotation symmetry; horse-leg blocking; cannon capture zero/one/two screen handling; elephant home restriction; soldier lateral center boundary; play/undo restores the initial state; two-team 20-move AI restart rule. These tests do not verify complete checkmate scenarios, live visuals, controller hardware, external website, or multiplayer.

Study completed. No executable game code, gameplay rules or Render deployment changed.
