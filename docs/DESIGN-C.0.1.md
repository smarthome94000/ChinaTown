# Chinatown — ChinaTown C.0.1

Peaceful, nonviolent realistic 3D exploration game inspired by San Francisco Chinatown. Target 8 × 4 blocks; exact boundaries and geographic dimensions remain to be validated. Game title Chinatown; versioned project name ChinaTown C.0.1.

## Visual references supplied by owner
- Aerial city model: distinct building footprints and heights; orbit and zoom preview.
- Dragon Gate examples: layered roofs, stone pillars and guardian lions. Adapt to actual San Francisco gate at Bush and Grant, facing south.
- Brick grocery building and traditional shop row: bilingual signs, produce displays, awnings, lanterns, apartments above shops.
- Mott Street historical and contemporary renderings credited in supplied filenames to Cheryl Wing-Zi Wong: fire escapes, balconies, narrow storefronts, varied facades and rooflines. These are architectural inspiration, not San Francisco geographic references. Create original assets; do not redistribute reference images without confirming rights.

## World and controls
Grant Avenue and Stockton Street run north–south. Bush, California, Sacramento, Clay, Washington, Jackson, Pacific and Broadway run east–west. Sutter is south of Bush; do not place it between Bush and California. Additional streets and exact 32-block boundaries TBD. Default spawn near Dragon Gate looking north (proposed). Readable street signs, sidewalks, crosswalks, traffic signals and day/night cycle.

Browser-based aerial orbit viewer, first-person and third-person modes; V switches player camera. Rebindable controls; proposed WASD, mouse look, E interact, M map. Two ambient autonomous vehicles: Waymo 1 white, Waymo 2 light blue. AI pedestrians. Walkable shops with readable menus and simple clerk/cashier dialogue. No combat, weapons or crime. Advanced purchases, economy, rides and business management deferred.

## Implementation plan
Build modular street and terrain layout, then original building meshes and Dragon Gate, camera and collision systems, pedestrians and traffic, and store interiors. Keep menus, dialogue, controls and assets separately editable. Use optimized GLB/glTF assets for browser rendering. Validate performance and navigation before release. This document is a design checkpoint, not a playable build.
