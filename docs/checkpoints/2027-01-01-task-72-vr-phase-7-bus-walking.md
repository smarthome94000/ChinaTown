# Task 72 — Phase 7: VR bus walking

January 1, 2027 Pacific. Chinatown C.0.1 only. User corrected phase number to seven; Phase 6 remains vehicle look and quiet empty-space interaction.

Runtime commit `03f4cdaf542f0625776a3bc1215cfcbbbb4b11e2`.

- In standard and articulated buses, VR left thumbstick stands from the seat and walks forward/back/left/right relative to the view. Uses the existing desktop passenger aisle, wall and door limits in vehicle-local coordinates; left trigger uses the existing interior run speed. Movement remains attached to the vehicle while it moves. Right thumbstick and headset look remain active from Phase 6. Releasing stick stops movement. Existing exit handling retained; movement stops while an exit is pending.
- Waymo remains seated, with right thumbstick look. Desktop controls, graphics, fixed VR mappings, and existing project/URL unchanged.
- Local syntax and 12 controller assertions passed; 21 Phase 7 assertions passed twice, including both bus variants, movement directions, view-relative input, run speed, release, aisle/end/door boundaries, and phase 6 source integration. Physical headset verification still pending.
