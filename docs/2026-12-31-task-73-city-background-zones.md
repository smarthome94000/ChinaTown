# Task 73 — City background area sounds (December 31, 2026)

User confirmed the pigeon sound works but remains too low; defer any further pigeon changes. New request: divide existing Chinatown into as many areas as the uploaded city-background recordings, randomly assign one recording to each area, and make the beginnings and ends smooth. Before publication, the user withdrew recording 8 and requested recalculation; the revised implementation uses nine areas.

## Implementation
- Nine approved supplied inputs: recordings 1–7, 9 and 10. Recording 8 is omitted from the deployed source tree and playback; the original user upload is not modified. No generated or externally fetched audio.
- Nine map zones in a 3-column × 3-row grid over actual map bounds. Fixed shuffled assignment, south to north, west/center/east: 7/2/10, 4/1/9, 3/6/5. Stable on revisits, not reshuffled every session.
- 18 m-wide smooth equal-power transition centered on each boundary; up to four target beds at a grid intersection. 0.22 s gain smoothing, old voices subsequently released. Non-directional stereo neighborhood ambience; camera position selects the local sound.
- Each recording is edited to a 9.5–13.5 s stereo loop with a 1.5 s tail/head equal-power overlap, gentle peak limiting and matched decoded RMS approximately -24.4 dBFS. The nine output files total approximately 1.3 MB. Reproducible preparation script: `tools/prepare-city-ambience.py`.
- Base mixer gain 0.55, reduced to 35% of this in locations already treated as sheltered by the game; not linked to weather. Independent persistent City background sound toggle, respects hidden page, inactive/orbit state, and browser audio gesture restrictions. Existing rain, pigeon, and vehicle mix unchanged.
- Source: `public/city-ambience.js`, wired into `public/city-sound.js` and `public/game.js`. Assets: `public/assets/sound/ambience/`.

## Verification
- Targeted automated tests: 18 passed, including nine unique zones, boundary continuity, corner mixing, mute, shelter, single loading, and voice retirement, plus prior pigeon/rain/vehicle tests.
- Output clips decoded successfully; levels closely matched and no digital clipping. In-game listening acceptance (including repeat seams and border blend) remains pending.
- No pigeon volume modification in this change.
