# Task 41 — Park Chess: Rule Changes

January 1, 2027 — confirmed design notes and implementation checkpoint.

## Change 1 — Pawn (soldier) movement after entering the Battle Zone

- Applies equally to North, East, South and West on the 533-intersection park pagoda chessboard only.
- While in its own starting territory, a pawn moves one intersection forward toward the central Battle Zone.
- Once it enters the central 13 × 13 Battle Zone (free zone), a pawn may move one intersection orthogonally: forward, backward, left or right.
- It may enter any of the three opponents' territories, move in all four orthogonal directions there, and return to the Battle Zone.
- It may never re-enter its own starting territory after entering the Battle Zone, including to capture an opposing piece.
- No diagonal moves or multi-intersection jumps. Existing occupancy and other legal-move restrictions remain in effect.
- The Golden Harvest Market chessboard at Bush and Grant is outside this change's scope.

Status: implemented in the park chess engine; focused regression tests passed.

### Change 1 — AI defensive behavior (clarification)

- AI tactical weighting target: **70% defense / 30% offense**. Prefer defensive moves while allowing useful offensive opportunities; this is a strategy target, not a compulsory move quota.

- Pawns are primarily defensive pieces: prefer holding useful positions in their home territory rather than advancing without a tactical purpose.
- Use pawns as guards and protective screens for friendly pieces; a calculated pawn sacrifice is permitted when it serves the team's defense or tactical benefit.
- Move a pawn when necessary to make a useful move, protect another piece, assist a capture, or take an opposing piece. Sideways repositioning is allowed where legal under the movement rules above.
- Once a pawn enters the Battle Zone, retain the four-direction movement and no-return-to-home restriction.
- AI preference, not a prohibition on player-controlled legal pawn moves.

## Change 2 — Car (rook/chariot) movement and AI tactics

- Apply to all four teams on the park board only.
- Preserve legal straight-line movement and captures in all four directions, including backward captures. Do not teleport or automatically reset a car.
- When a car reaches the far end of an opponent's territory, do not let it remain idle indefinitely. If that opponent is eliminated or the attack is no longer productive, evaluate legal routes back to the Battle Zone or its own territory; choose a tactically useful and safe move.
- Target aggression: 65%. This is an AI behavior tuning target, not a probability of capturing or a license to ignore safety.
- Prioritize defeating an opponent's king when a viable attack is available. Evaluate counter-captures and the likelihood of success before committing to an attack; reject speculative sacrifices such as losing a car for a horse in an attack with an estimated 90% failure chance.
- Otherwise seek safe captures of lower-ranked pieces (horse, elephant, bodyguard/advisor, pawn/soldier), without exposing the car to a counter-capture. Do not intentionally sacrifice a car for a lower-ranked piece.
- Safety takes precedence over aggression; if no safe attack is available, reposition logically or select another legal move. Avoid repeated unproductive moves and stranded cars.
- Exact remaining piece rankings and AI evaluation/calibration are not changed or assumed in this note.

Status: implemented in the park chess engine; focused regression tests passed.

## Change 3 — Horse (AI strategy)

- Target **60% defense / 40% offense**.
- Prefer staying on its own side to protect the king, elephants, bodyguards and pawns.
- Act aggressively against invading enemy cars and cannons in its home territory: pursue them through legal horse moves, capture when tactically appropriate, or threaten them to force retreat or defensive play.
- Defensive territory preference is not a new movement restriction; preserve the existing legal horse movement.

## Change 4 — Bodyguard (advisor) AI strategy

- Target **90% defense / 10% offense**.
- King's safety is its primary responsibility. Interpose, defend and block threats when necessary.
- Willingly sacrifice itself when necessary to save or protect its king.
- Preserve the existing legal bodyguard movement and palace restrictions.

## Change 5 — Elephant AI strategy

- Target **90% defense / 10% offense**.
- Prioritize protecting the king; willingly sacrifice itself to save the king.
- Prefer staying back near the palace within its own territory, favoring the first useful legal forward/defensive move into a blocking position, then holding or adjusting as required.
- Frequently block enemy attack lines and protect the king's defensive formation. Preserve existing elephant movement and territory restrictions; the positional preference is not a new hard movement limit.

## Change 6 — Cannon AI strategy

- Target **65% defense / 35% offense**.
- Prioritize self-preservation; do not deliberately sacrifice a cannon for a horse, pawn or elephant.
- Prefer protected positions within its own territory, especially behind friendly pawns as shields or legal cannon screens.
- Avoid remaining stranded or inactive deep in enemy territory. When no productive attack remains, choose a safe, logical legal move toward the central Battle Zone or back into its own territory.
- Preserve existing cannon movement and screen-based capture rules; no teleportation or automatic relocation.

## Implementation scope

All six changes apply to the four-player, 533-intersection park pagoda board only, across all four teams. Percentages are AI tactical weighting targets rather than mandatory move quotas. Legal movement, king safety and board occupancy take precedence. Existing Market Chess at Golden Harvest Market (Bush and Grant) is unaffected.

Status: implemented in public/park-vr-chess-core.js; focused regression tests in test/park-vr-chess-strategy.test.js. Targets are heuristic weights, not measured action frequencies. Threat detection is conservative pseudo-legal one-ply lookahead, not proof against every future counterattack. Deployment separately tracked in Render.
