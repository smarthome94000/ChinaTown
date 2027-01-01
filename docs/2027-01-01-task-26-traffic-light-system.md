# Task 26 — Traffic Light System (merged planning scope)

Project: Chinatown C.0.1. Merged January 1, 2027 (Pacific) by owner direction. The former Task 75 registration is superseded; the traffic-light system is a subtask of Task 26. Status: planned for later; implementation and publication deferred.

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

No runtime changes made by this task consolidation. Existing pedestrian crossing behavior stays unchanged. No Render deployment required for this documentation-only commit.

## Owner-approved road configurations (January 1 follow-up)
- One-way, two-lane roads: both lanes travel in a single legal direction (examples: Grant Avenue, Clay Street, Sacramento Street). Signal heads face the inbound approach only.
- One-way, four-lane roads: all four lanes travel in the legal direction (examples: Kearny northbound, Montgomery southbound, Bush eastbound, Pine westbound). Use coordinated signals visible across the approach; exact head count and pole geometry await owner approval.
- Two-way, four-lane roads: two lanes in each direction (examples: Mason, Powell, Stockton, Sansome, California, Broadway). Opposing heads are independently oriented; turning conflicts remain subject to intersection reservation.
- Read road direction and lane widths from public/road-rules.js, including fractional-row Commercial Street and fractional-column alleys; distinguish actual inbound approaches from outgoing-only streets at mixed intersections. Main grid has 7 north–south by 11 east–west street lines (77 grid points, not necessarily all signalized).
- Visual study of owner-supplied references: upright three-lens heads, yellow or dark housing variants, recessed round lenses, sunshade hoods, mounting brackets, straight curb poles, multi-head poles, overhead mast arms and separate lower pedestrian heads. The display samples showing every lamp lit are not operational states. Build original modular geometry, keep inactive lenses dark, and use emissive material states without duplicating point lights. Final colors, proportions, placement and timing are undecided.
- Sample logic from supplied guide (not approved timing): 8s green, 2.5s yellow, 1s minimum all-red per axis = 23s nominal base cycle. Consume delta time across multiple phase boundaries, freeze/reconcile pause, extend clearance until committed vehicles and crossing pedestrians are out, and retain existing pedestrian group priority. An adaptive online clock will need authoritative phase/occupancy synchronization rather than a fixed modulo alone.

## Approved finish
Owner selected shiny silver for both the traffic-light poles and signal housings, including applicable mast arms and exterior visor/bracket metalwork. Use a polished silver metallic finish, not yellow or black housings. Keep red, amber and green lenses distinct, with a dark unlit lens/inner recess for contrast. Apply the same visual family to all three supported road layouts and pedestrian signal housings. Final dimensions, pole positions and number of heads remain to be specified; no runtime changes yet.

## Shared corner signal placement — one-way crossing
Owner requests a shared silver corner pole with two independently controlled vehicle signal faces, one facing each incoming perpendicular one-way street, so both approaches can see the same assembly. Example interpretation (north-up): west-to-east traffic and south-to-north traffic share the northwest corner pole (eastbound driver's first left corner; northbound driver's far/top left corner). Face one lens head west toward eastbound vehicles and the other south toward northbound vehicles. Rotate/mirror for the other one-way direction combinations according to actual street direction. Select corner locations with clear sightlines from both approaches before their stop lines. The two faces must never show conflicting greens; retain coordinated pedestrian and vehicle logic. Exact pole counts and placements for wider and two-way roads remain open. This is a design note, not a runtime change.

## Additional corner placement — wider and four-way crossings
- Owner requests far/top left and right corner signal placement for the wider four-lane configuration, with orientation relative to approaching traffic; left/right coverage also applies to the two-way layout. Working interpretation: on a northbound four-lane approach, use NW and NE (far-side pair); rotate for other approaches, sharing poles/heads where applicable.
- For a four-way crossing with two lanes, owner requests the two left corners. Working interpretation: diagonally opposite corners relative to the two opposing approaches (NW and SE for a north–south reference axis), each with two heads aimed toward its assigned incoming streets. Confirm this interpretation visually before finalizing runtime placement, especially the distinction between four-way and two-way lane counts.
- Keep the shiny silver finish, shared dual-face poles, independent conflict-free signal phases and pedestrian coordination. No runtime changes in this documentation checkpoint.

## Owner clarification — vehicle signal head count
- A two-lane one-way crossing with only one controlled vehicle approach uses one three-lens traffic signal head.
- A shared corner at a two-street intersection uses the two-face assembly, with one head per controlled direction (rather than treating the shared pole as a single lamp).
- Four-lane roads use two vehicle signal heads for the wider approach, distributed at the designated corners; owner also specified two lights on each corner for four-lane intersections. Interpret the latter as two independently oriented heads on each shared corner where two approaches are served; exact head allocation for mixed-width intersections should be checked in a placement preview, not duplicate conflicting signals.
- Pedestrian heads are separate from the vehicle-head count. Maintain shiny silver poles/housings and the previously described corner placement and synchronization. This supersedes earlier ambiguous counts. Design documentation only.
