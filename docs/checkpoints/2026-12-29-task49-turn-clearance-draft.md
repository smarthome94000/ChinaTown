# Task 49 — turn clearance prototype (Dec 29, 2026)

User correction: bus waits until clear, temporarily borrows the adjacent legal lane to complete wider turns, and returns to its rightmost lane. This is a development checkpoint only, not live gameplay.

A sampled ten-metre quadratic radius with a three-metre adjacent-lane shift, 20m lane transition and 6m straight clearance passed sampled 12.2m x 2.55m bus-footprint checks. This is provisional game geometry, not a real-road steering model. A swept-area reservation waits before borrowing space and excludes other vehicles until the bus clears. Existing Waymo route generation defaults remain unchanged. Per-vehicle dimensions and bus-only stable randomized 8–10 ft stop clearance are implemented provisionally.

Five local targeted tests passed, including a stationary blocking vehicle and a five-minute seeded 48-Waymo plus bus simulation without pedestrians. Bus moved 1225.1m vs 859.1m loop, zero bus-to-car overlaps sampled. This is not full acceptance: test NPC and pedestrian priority, bumper gap and tail clearance, traffic throughput and other fleet collisions, all repository tests, asset load/checksum, actual game camera/seat controls and safe entry/exit. Bus is not added to game.js yet; no gameplay publication. Main and Render must remain unchanged until the original handoff acceptance criteria pass.
