# Task 13 — Waymo driving pattern (December 29, 2026)

Requirements being collected; no driving code changes or deployment yet.

1. On a two-way, four-lane street (two lanes in each direction), the Waymos should drive in the inner lane of their own direction, immediately beside the yellow center divider. This is the left lane from each driver's perspective, not the opposing traffic lane. Keep the outer lane available; turning, merging and any other lane-use rules await the user's further instructions.

2. On a four-lane, one-way street, Waymos should drive in the second lane from the driver's left (lane 2 of 4 counted left to right in the direction of travel). Apply this regardless of the street's compass direction. Turning and merging exceptions await any further user instructions.

3. On a two-lane, one-way street, Waymos should drive in the left lane (lane 1 of 2 counted from the driver's left), regardless of compass direction. Both lanes are in the same legal travel direction.
