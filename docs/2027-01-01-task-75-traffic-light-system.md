# Superseded registration — Traffic Light System

Project: Chinatown C.0.1. Registered January 1, 2027 (Pacific). Status: superseded by owner instruction. All traffic-light design and implementation now belong to Task 26, not a standalone task. See [Task 26 — Traffic Light System](2027-01-01-task-26-traffic-light-system.md). Retained only as a historical record.

## Scope
- Shared intersection-level finite state machine driven by game simulation delta time, not per-lamp timers.
- North–south and east–west green/yellow/red groups with an all-red clearance interval; no conflicting greens.
- Integrate with the existing Task 26 crossing controller rather than replace it. Preserve pedestrian group priority, current stop-line braking, intersection occupancy locks, vehicle queue clearance, bus turn sweep reservations and passenger stops.
- Yellow uses safe stopping distance; already committed traffic may clear. New greens are blocked until the intersection is clear. Pedestrian crossing grants must agree with vehicle permissions.
- Render traffic light bulbs using emissive materials/instancing; no point light per signal. Update visual state on phase transitions.
- Support green-wave offsets and deterministic shared timing for future online synchronization, subject to later design decisions.

## Next steps
1. Choose initial intersections, pole placement, signal design, phase lengths and pedestrian timing with the owner.
2. Add and test independent signal phase logic and integrate experimentally with Task 26.
3. Add matched physical signals and test conflicting turns, queued vehicles, buses and pedestrian groups. Verify desktop and VR performance before release.

No runtime changes made by this task registration. No Render deployment required for this documentation-only commit.
