# Raycasting

**On hold. Ask the user first and wait for explicit approval before starting Task 30 implementation, testing or deployment. This also applies to automated development runs.**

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

## Three.js integration notes

ChinaTown imports Three.js as T. In public/task21-pedestrian-roster.js, advanceStreetWalkers assigns x, y, z and yaw from kingPose(route,time) each frame. In public/king.js, King meshes also receive explicit positions. Keep the route as the goal and persist each agent's actual progress and steering offset. Pause progress when blocked. Apply avoidance before writing the final pose so the next frame cannot undo a turn or teleport a stopped walker.

- Use world coordinates and the route's horizontal direction. Confirm the model's forward axis. Cast from body height against nearby obstacle meshes, excluding the walker and ground. Use the nearest hit per ray.
- Test angles [0, -Math.PI/6, Math.PI/6] in that order with strict greater-than scoring. Prefer straight ahead on ties. Stop when all rays are blocked and check body clearance along the actual smoothed heading before moving.
- Scale range with speed times reaction time, allowing for braking distance and body clearance. Try a 300 ms turn preference to reduce jitter. Override it immediately for danger. Filter distant obstacles before mesh intersection and reuse vectors and hit arrays.
- For fixed-lane traffic, consider lane look-ahead with front and rear clearance checks before interpolating a lane change. For static grids, A* over walkable tiles is an alternative. These are options only.

## User-provided Three.js example

Reference only. The sample assumes local +Z forward, can turn on a tie and advances even when blocked. The values 15 and 10 are illustrative world units and speed.

```javascript
const raycaster = new THREE.Raycaster();
const upAxis = new THREE.Vector3(0, 1, 0);

function steerNPC3D(npc, obstacles, delta) {
  const lookAhead = 15; // Detection distance in 3D world units
  const angles = [-0.5, 0, 0.5]; // Left, Center, Right in radians
  let bestAngle = 0;
  let maxDist = 0;

  // Get the NPC's current forward direction
  const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(npc.quaternion);

  for (let angle of angles) {
    // Rotate the forward vector left or right around the Y-axis
    const rayDir = forward.clone().applyAxisAngle(upAxis, angle).normalize();

    raycaster.set(npc.position, rayDir);
    raycaster.far = lookAhead;

    const hits = raycaster.intersectObjects(obstacles, true);
    const dist = hits.length > 0 ? hits[0].distance : lookAhead;

    if (dist > maxDist) {
      maxDist = dist;
      bestAngle = angle;
    }
  }

  // Smoothly turn and move forward
  npc.rotation.y += bestAngle * 3.0 * delta;
  npc.translateZ(10 * delta);
}
```
