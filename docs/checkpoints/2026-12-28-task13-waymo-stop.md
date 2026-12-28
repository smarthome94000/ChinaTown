# Task 13 — Waymo full stop at least 6 feet before the crosswalk

December 28, 2026 · ChinaTown 94108

All 40 Waymos slow down on approach and come to a full stop at least 6 feet from the nearest painted edge, measured from the front bumper. Hold for at least half a second and wait for pedestrian and traffic clearance before entering. Keep the alternating crossing turns.

Starting positions are distributed away from Bush Street. Both routes still pass through Bush Street.

All seven automated crossing tests passed, including four approach directions, the Bush and Grant queue and five simulated minutes with 40 cars. A separate fleet simulation measured about 6.07 feet at each car’s first stop. Street-level visual confirmation remains pending.

Render confirmed the [stopping update](https://github.com/smarthome94000/ChinaTown/commit/deadcdf839b11510d6ceca69a12d2d9e41bcf722) live on [ChinaTown 94108](https://chinatown-94108.onrender.com). It includes the [distributed starts](https://github.com/smarthome94000/ChinaTown/commit/6c053d3b7a81dd2603c427d34f23a3ae6893ae54).

## Side windows and queue spacing

Removed three painted beams per side on all 40 Waymos. Each car draws a stable 3–5 foot following target for same-lane queues. The six-foot crosswalk stop remains in force. Eight traffic tests passed and a model comparison checked all 40 cars. Visual review pending.
