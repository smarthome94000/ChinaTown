# Task 41 — Park pagoda four-player Xiangqi research and reference
Date: 2026-12-29, Pacific time. Status: research/reference only; gameplay implementation not yet authorized or completed.

## Target and scope
- Chinatown C.0.1: https://chinatown-c01.onrender.com/
- Repo: smarthome94000/ChinaTown, main.
- Existing park table handoff: [park pagoda table](2026-12-29-park-pagoda-table.md). Preserve the existing pagoda, surrounding park, and market chess separately.
- The user confirms the new chess is based mostly on Xiangqi rules, with customized pieces and later rule modifications to be supplied. Use traditional round, low-profile Chinese-lettered discs as the initial example; custom names and character appearances will be specified later.
- The user confirmed 533 playable corners (grid intersections), not 533 square cells. The reference is a four-arm cross with 13 positions across each arm. A symmetrical coordinate model matching that total is a 27 × 27 intersection lattice minus four 7 × 7 corner cutouts: 729 − 196 = 533. Equivalent: 13 × 13 central zone plus four 7 × 13 arms = 533. This is a proposed derived geometry, consistent with the observed overhead reference and count, to be verified when building.

## References
- User-supplied Chinese-Chess.pdf, ten scanned pages, in user's ChatGPT Library. OCR text and a separate visual page-by-page read completed. Pages 1–6 rules, page 7 piece legend, page 8 blank board, pages 9–10 starting positions and annotations. Source PDF remains in Library, not republished in public repository.
- User-supplied chess 44.webp (3D court figure view), chess 2.webp (four-arm disc setup), cadnav-16051G64G2.webp (traditional two-player disc board); originals retained by user, not redistributed here.
- Owner's standalone [Cyber Chess](https://cyber-chess.bracedgrove8.chatgpt.site/) is a gameplay and visual reference, separate from the park. Public menu offers Download Offline (Cyber-Chess-VR-Offline.html); offline file contents and individual source meshes not yet inspected. No standalone site modifications were made.

## Traditional Xiangqi baseline (PDF, paraphrased)
A normal two-player board has nine files by ten ranks, with 90 intersections, a river separating the territories, and two 3 × 3 intersection palaces marked by diagonals. Play occurs on intersections, not the interiors of squares. Red moves first; each side moves one piece per turn. Traditional army: 16 pieces, consisting of 1 General, 2 Advisors, 2 Elephants, 2 Horses, 2 Chariots, 2 Cannons, and 5 Soldiers. Rear row from left to right: Chariot, Horse, Elephant, Advisor, General, Advisor, Elephant, Horse, Chariot. Cannons are on the third rank aligned with the Horses; Soldiers are on alternate files of the fourth rank.

| Type | Traditional labels | Movement and capture |
|---|---|---|
| General / King | 帥 / 將 | One orthogonal intersection within palace; no diagonals; cannot expose own General to check. Opposing Generals must not face one another on a clear file. |
| Advisor / Guard | 仕 / 士 | One diagonal intersection, only within own palace. |
| Elephant / Minister | 相 / 象 | Exactly two diagonal intersections, midpoint must be empty; cannot cross own river in traditional play. |
| Horse / Knight | 傌 / 馬 | L-shaped destination; first orthogonal step must be unoccupied, so it cannot jump over a blocked leg. |
| Chariot / Rook | 俥 / 車 | Any distance orthogonally along unobstructed points; may capture first opposing piece but not jump. |
| Cannon | 炮 / 砲 (also 包 in the supplied legend) | Non-capture: unobstructed orthogonal movement. Capture: exactly one intervening screen of either color and enemy at destination. Zero or multiple screens cannot capture; never jump for a quiet move. |
| Soldier / Pawn | 兵 / 卒 | One point forward before river; also one point left/right after crossing. Same movement for capture and quiet moves; no backward step, opening double step, or promotion. |

Legal moves cannot leave own General checked; friendly occupancy blocks landing. Traditional win by checkmate or stalemate (no legal move); stalemate is not automatically a draw. The supplied PDF prohibits perpetual check (same piece and positions more than three consecutive checks) and indefinite forced pursuit; the initiating side usually must break the repeating pattern. Draw when neither side can force mate or stalemate. The precise four-player repetition, elimination, general-facing and river/palace rules must be confirmed with user before implementing.

## Standalone live exploration (two passes)
- Seat colors: North sky blue, East gold, South dark green, West pink. Default South, first player your seat, clockwise order South → West → North → East.
- Players: solo + 3 AI; local 2 humans + 2 AI; local 3 humans + 1 AI; local 4 humans; 4 AI. Online menu: create a room for 2 humans + 2 AI, 3 humans + 1 AI, or 4 humans (no public room created in this inspection).
- First player selectable from all four seats; clockwise/counterclockwise; board color Light Green or White. New game, move history, take back moves, hide menu, board overhead view, reset 3D view, Enter VR, laser angle slider default 160°.
- In solo mode selected South Soldier at point 475; legal point 462 highlighted and move accepted. Test AI responses West Horse 119→94, North Horse 2→27, East Horse 145→116; returned to South. Take-back restored initial board and history, undo disabled again.
- Second pass selected White board, North seat, East first, counterclockwise, local 4 humans, then New game. Confirmed East→North→West→South order, East to move, seat selector inactive in the four-human mode. Restored defaults afterward.
- YouTube TV menu: local video selection, repeat playlist, YouTube link, Play, TV View, Turn off. PC video suggested for immersive VR. Twitch TV menu: channel/video field, desktop playback, view, off, first-person-view checkbox, external Twitch tab sharing for VR. Settings inspected only; did not transmit media or join voice.
- Open Mic warns public participants can hear you; direct voice may expose IP; push-to-talk T offered. Microphone blocked in this test; no voice joined. VR unavailable in browser, physical headset not tested.
- Reference disc layout photo shows 13 rear pieces, two forward-offset pieces and seven alternating front-line pieces per side (22 per side, 88 total inferred from visual count; confirm exact piece names, duplication/roles and starting coordinates). The user will supply names and more pictures. Reference also has sculptural figures on discs, a green jade-like table, diagonal palace markings, and room decorations. Only the park chess scope is intended, not the standalone Christmas room or TVs.

## Implementation plan (not executed)
Model the 533 intersections as integer coordinates and separate renderable piece designs from rule types. Use the same legal move generator for human UI, AI, validation and tests. Parameterize per-seat inward direction, palace/territory membership, starting layout, capture and check semantics, and four-player win/elimination behavior; avoid silently importing Western pawn promotion, diagonal pawn attack, unrestricted knight leaps, or Western king movement from public/market-chess-core.js. Existing market chess is separate and unchanged. Verify map/game geometry, all twelve rule boundaries for each seat, rotations, blocked horses/elephants, cannon screens, own king safety, invalid corner cut-outs, capture/turn transitions, bot moves, take-back, and endgame and repetition after user confirms variant details. Start with discs; later swap models and names without altering underlying movement classes. No gameplay code or Render deployment changed by this checkpoint.

## User-confirmed numbering (later clarification)
- Board intersections are numbered sequentially from the top-left playable point (1) to the bottom-right playable point (533), scanning each row left to right, then progressing downwards, excluding all invalid cutouts. North is at the top.
- With the derived 27 × 27 lattice, zero-based rows 0–6 have 13 points each (columns 7–19), rows 7–19 have 27 points each (columns 0–26), and rows 20–26 have 13 points each (columns 7–19). This generates exactly 533 stable IDs: rows 1–7 in display notation cover 1–91, rows 8–20 cover 92–442, rows 21–27 cover 443–533. First row IDs 1–13; second 14–26; first full-width row 92–118; last row 521–533.
- Cross-check against the actual played test: South central Soldier 475→462 is one intersection forward (row decrease, same column). North Horse 2→27, West Horse 119→94, East Horse 145→116 each map to a rotated L-shaped displacement. This strongly corroborates the derived numbering.
- Additional user visual reference p1 (12).webp shows the smaller separated four-arm schematic with palace diagonals. It is a reference to earlier park table form; preserve the user's explicit latest 533-point requirement, not the smaller diagram's cell count.
