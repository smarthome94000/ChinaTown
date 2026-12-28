# Task 26 — Waymo and pedestrian crossing coordination (Dec 28, 2026)

Existing Chinatown C.0.1, following Task 21's 24 cyber-trio release. Keep the original street layout, vehicles, route sequences, pedestrian asset counts, and ten deferred chibis.

- Existing 40 Waymos share a collision controller: actual model footprint, per-intersection ownership, following clearance, accelerating after a stop. Only initially overlapping spawn offsets are moved along their original routes.
- Pedestrian/rider motion uses per-actor clocks or committed movement steps. At the curb, the controller predicts traffic along the car route, pauses travel and gait; once clear, the actor resumes its existing route. Cars yield to occupied pedestrian space.
- Integrated street roster (including Jedi), block avatars, kings, long blue walker, baby/black rider and new cyber trio, and classic hoverboards. Decorative stationary cleaners/clerks remain stationary. This is route-based game logic, not a general navmesh or real autonomous-driving implementation.
- Validation: five simulated minutes of the actual 40-car network with deterministic populated walking routes, checking every frame for overlaps and continued movement. Three focused tests pass; four Task 21 regression tests pass. Visual PC/VR inspection remains separate.
