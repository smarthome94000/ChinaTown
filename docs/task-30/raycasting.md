# Raycasting

ChinaTown · Task 30 · December 27, 2026

## NPC obstacle avoidance proposal

Planning checkpoint only. Preserve King's ten assigned routes. Leave vehicle controls, player movement and VR unchanged.

Coordinate with [Task 26 — Recast Navigation](../task-26/npc-obstacle-avoidance.md). Use Recast to map sidewalks and designated crossings, Detour to plan routes and DetourCrowd for pedestrian spacing. Test three short rays as an extra steering input. Work in the X/Z plane and reserve Y for gravity and ground contact on curbs and slopes.

## Steering rules

- Cast left (−30°), forward (0°) and right (+30°) each movement update. Check obstacle bounds expanded by the pedestrian radius.
- Prefer forward on ties. The supplied 2D example checks left first with a strict greater-than comparison, which causes drift in open space.
- If forward is blocked, choose the clear side with the most room. Steer away from an isolated side hit. Stay inside the walkable area and allow clearance for the entire body.
- Smooth turns using elapsed time. Check the actual next step before moving. If all paths are blocked, stop and replan. Return to the assigned route once clear.
- Walk around parked cars and fixed obstacles only where permitted. Predict moving vehicles crossing the path and wait at the curb until the crossing is clear.

## Initial test distances

Try 10 ft for walking, 20 ft for running and 40 ft for moving vehicles, increasing the vehicle range with closing speed. Convert distances to game units and tune in testing.

## Next test

In an isolated scene, check straight travel without drift, left and right avoidance, a fully blocked sidewalk, a passing car, crowd spacing, grounded feet and recovery to each of King's ten routes.
