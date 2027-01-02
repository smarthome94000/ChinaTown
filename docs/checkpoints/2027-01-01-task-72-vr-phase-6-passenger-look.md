# Task 72 — Phase 6: VR passenger look and quiet interaction

January 1, 2027 (Pacific). Chinatown C.0.1 only.

Runtime commit: `6306f3dd3e3560d1d766da1fab7b2b627d09e9af`.

- While seated in a Waymo or city bus, right thumbstick looks left/right and up/down with smooth elapsed-time yaw/pitch; physical headset tracking remains active and the seat stays anchored to the moving vehicle. Left stick does not translate the seated passenger. Pitch limited to +/-1.15 rad; yaw continuous; look rates 1.25 and 1 rad/s. Reset pitch on exit.
- A interaction in empty space no longer creates a generic floating submenu. Existing intentional shop/landmark/chess information and direct vehicle boarding/exit remain.
- Phase 5 revised fixed controller mapping retained: A interact, B jump if exposed, left trigger hold run (1.9x), right trigger existing in-game primary click. No player remapping; desktop and graphics unchanged. Generic Index-like fallback accepted; candidate B index requires physical headset verification.
- Syntax check passed; 12 prior controller assertions and 10 Phase 6 directional/limits/source assertions passed locally. Simulated only; physical Valve Index test pending. Test boarding, looking four ways, release stick, physical head motion, vehicle turn, exit, pressing A in empty space.
