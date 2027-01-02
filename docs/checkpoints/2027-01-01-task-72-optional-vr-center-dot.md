# Task 72 — optional VR center dot

January 1, 2027 Pacific. Chinatown C.0.1 only. Runtime `890c5a5192419c66662e41f22a4b8b0b989317c9`.

- Controls/settings: `VR center dot: On/Off` immediately below `Reset defaults`, on its own line. Off initially; saved locally independently of keyboard reset. Enable before entering VR. No controller remapping and no new in-world menu.
- Small dim white circle (32% material opacity, radius .005 m at 5 m from the tracked viewer; about .11 degrees diameter), centered along headset forward direction in VR including during vehicle rides. Non-interactive, depth test/write disabled, hidden outside VR and when disabled. No desktop crosshair or other graphics change.
- Syntax, 12 previous controller assertions, 21 phase 7 assertions and 13 center-dot source checks passed. Actual visibility, size and comfort need headset verification. Prepare clean handoff after user confirms.
