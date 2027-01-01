# Task 41 — Chess: Cyber Chess 2 reference

User-supplied [Cyber Chess 2 Builder Handover](Cyber_Chess_2_Builder_Handover.pdf), archived January 1, 2027 as a reference only. The 192-square Western-style variant described here matches the topology of the existing Golden Harvest Market tabletop game at Bush Street and Grant Avenue (`public/market-chess-core.js`: 16×16 minus four 4×4 corners). This is not the park pagoda Task 41 VR Xiangqi variant (533 intersections), which must retain its separate rules and implementation. The handover's live-site inventory, multiplayer, chat, voice, media and proposed tests are reference information, not a claim that those features exist in Chinatown. No game code or deployment change is authorized by this archive.

## Rules study — comparison with current Market Chess engine

Read the supplied six-page handover and current `public/market-chess-core.js` (blob 1b34a28a7ef58272f0b7df8a4f078978a93a1d30). No gameplay changes in this study.

- Board: 192 valid squares, four 4×8 arms around an 8×8 center; 64 starting pieces (16 per team). Current engine uses a 16×16 logical coordinate grid excluding four 4×4 corners.
- Pawns outside the center: forward one square, initial unobstructed two-square advance in current engine, diagonal forward capture. In the center: one orthogonal square to move or capture; entering the pawn's own home arm requires a capture. Confirm whether initial double-step and all edge behavior are retained in the revised external rules.
- Promotion: queen only on the opposite back rank. No castling or en passant in the current engine. Kings cannot be directly captured; legal moves cannot expose own king to attack.
- Checkmate or stalemate eliminates a team, removes its pieces, and advances to the next active team; last team wins. Confirm intended elimination timing and any changed edge cases on the revised external implementation.
- Draw: 120 quiet moves with three or four active teams, 40 with two; current engine counts each executed team move, resets on capture or new maximum pawn-forward depth, and evaluates the threshold after elimination. Handover calls them turns but does not settle the exact increment policy; confirm before changing.
- Current local undo snapshots include pieces, active teams, turn/order, bots, move history and quiet/draw state. Online synchronization, shared media, VR and voice remain separate verification items, not inferred from the PDF.

### Local focused rule checks (8/8 passed)
192 squares / 64 starting pieces; central lateral movement; reject noncapturing return home; permit capturing return home; queen promotion; new maximum pawn depth resets quiet counter; 120-move draw with four teams; 40-move draw with two teams. These isolated source checks did not test the external website, network sessions, complete checkmate/stalemate scenarios, or VR. Most of the handover's documented rule behavior is already present in the Chinatown market engine. No unverified changes were implemented; confirm the exact new rule deltas before the next coding pass.
