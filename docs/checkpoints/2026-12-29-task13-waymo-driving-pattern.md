# Task 13 — Waymo driving pattern (December 29, 2026)

User authorized implementation and publishing. All three lane preferences are implemented in the shared route generator; no new routes or changes to road geometry. Existing crossing controller, car counts, stop distances, following gaps, speeds and pedestrian routes remain unchanged. Turns connect the selected lane centerlines using the existing curve construction. No new overtaking or merging behavior was requested.

1. On a two-way, four-lane street (two lanes in each direction), the Waymos should drive in the inner lane of their own direction, immediately beside the yellow center divider. This is the left lane from each driver's perspective, not the opposing traffic lane. Keep the outer lane available; turning, merging and any other lane-use rules await the user's further instructions.

2. On a four-lane, one-way street, Waymos should drive in the second lane from the driver's left (lane 2 of 4 counted left to right in the direction of travel). Apply this regardless of the street's compass direction. Turning and merging exceptions await any further user instructions.

3. On a two-lane, one-way street, Waymos should drive in the left lane (lane 1 of 2 counted from the driver's left), regardless of compass direction. Both lanes are in the same legal travel direction.

Local targeted tests verified both routes, exact lane positions, legal directions, gate clearance, route wrap, and 40 distributed starts. The full build and visual test are separate release checks.
