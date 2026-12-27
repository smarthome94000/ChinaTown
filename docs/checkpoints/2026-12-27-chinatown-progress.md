# ChinaTown C.0.1 | December 27, 2026

## Task 21 — King pedestrians

Approved build [ebca3b6](https://github.com/smarthome94000/ChinaTown/commit/ebca3b682bdcf1c7b84fb6e4ee9580121ff8e897) was on main and task-21-king-preview before this documentation checkpoint. This update preserves the same playable files.

- Ten pedestrians, each 5 ft 9 in tall, use the approved silver coat and lime sleeves. Directional images show a fixed stride, including a mirrored right profile.
- One route per street on Grant, Washington, Clay, Jackson, Stockton, California, Commercial, Kearny, Pacific and Broadway. Commercial stays within its existing block.
- Three automated tests passed, including two simulated round trips per route. Ten views rendered in an isolated browser test.
- [Render test build](https://chinatown-task-21.onrender.com/) was live on the approved revision. Its start screen opened. Full city gameplay and VR remain unverified after a browser timeout. Select Walk the neighborhood and look near Grant and Bush.
- [Original site](https://chinatown-c01.onrender.com/) previously lacked the King modules. Render returned 404 for the original service in the connected workspace. Verify the owning workspace and release before claiming the original site has Task 21.

## Task 25 — Day/night cycle

Planning only. Explore real-time lighting or a customizable full day and night. One and two hours are examples. No game changes.

## Task 26 — Recast Navigation

Research only. Explore Recast and Detour via WebAssembly with Three.js. Preserve the ten route assignments, sidewalk boundaries and designated crossings. Evaluate local crowd steering separately from long-distance routing.

An isolated recast-navigation test used a 20-unit sidewalk with a start at x=1 and goal at x=19. A clear path went straight through. A narrower opening caused a detour. With a complete blockage the path ended at x=7.5 despite success being true. Verify the endpoint before treating a route as complete. No runtime dependency was added to ChinaTown.

## Map scope

The 60-block layout remains unchanged. Expansion was an estimate only.
