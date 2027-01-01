# Task 26 — traffic signal placement map (review draft)

January 1, 2027. Source: current in-game public/layout.js and public/road-rules.js; not a real-world traffic engineering plan. North is up, west is left. No runtime changes. Each table cell groups proposed VEHICLE signal heads by corner pole. N/E/S/W means **traffic travel direction served** (the physical head faces the opposite direction). NW:NE means one pole at NW serving northbound and eastbound independently. A single letter is one three-lens head; two letters are two heads on one pole. All poles and housings polished shiny silver; pedestrian heads not included in counts.

## Placement rules used for this preview
- Four-lane street: two heads for every legal inbound direction, one per far-side corner from the driver's perspective. This is the working interpretation of the owner's four-lane rule, including two-way four-lane streets. Where streets share a corner, put two perpendicular heads on one pole.
- Two-lane street: one head per legal inbound direction. At two intersecting one-way two-lane streets, share a corner: N+E → NW (owner example), S+E → NE, S+W → SE, N+W → SW (rotated examples). At mixed widths, prefer sharing a wide-road pole, choosing driver-left when possible, otherwise a far-side corner. This mixed-width choice is proposed, not yet approved.
- The two-way two-lane four-way example (not present in the current main grid) uses NW:N/E and SE:S/W as a proposed two-pole pattern. The owner can confirm the diagonal interpretation. Pedestrian signals separately coordinated.
- † marks perimeter candidates: street directions shown, but not all theoretical approaches exist within playable bounds; verify boundary approaches, crossings, terminals and route transfers before installing. The interior cells are also placement candidates, not confirmation that each crossing must be signalized. Exact curb/sidewalk offset, crosswalk/stop-line visibility, collision and facade checks still required. No poles will be placed by this draft.

## Main grid — 77 candidate junctions

| East–west road ↓ / north–south road → | Mason NS4 | Powell NS4 | Stockton NS4 | Grant N2 | Kearny N4 | Montgomery S4 | Sansome NS4 |
|---|:---|:---|:---|:---|:---|:---|:---|
| Vallejo EW4 | NW:NW NE:NE SW:SW SE:SE † | NW:NW NE:NE SW:SW SE:SE † | NW:NW NE:NE SW:SW SE:SE † | NW:WN NE:E SW:W SE:E † | NW:NW NE:NE SW:W SE:E † | NW:W NE:E SW:SW SE:SE † | NW:NW NE:NE SW:SW SE:SE † |
| Broadway EW4 | NW:NW NE:NE SW:SW SE:SE † | NW:NW NE:NE SW:SW SE:SE | NW:NW NE:NE SW:SW SE:SE | NW:WN NE:E SW:W SE:E | NW:NW NE:NE SW:W SE:E | NW:W NE:E SW:SW SE:SE | NW:NW NE:NE SW:SW SE:SE † |
| Pacific W2 | NW:N NE:N SW:SW SE:S † | NW:N NE:N SW:SW SE:S | NW:N NE:N SW:SW SE:S | SW:NW | NW:NW NE:N | SW:SW SE:S | NW:N NE:N SW:SW SE:S † |
| Jackson E2 | NW:N NE:NE SW:S SE:S † | NW:N NE:NE SW:S SE:S | NW:N NE:NE SW:S SE:S | NW:NE | NW:N NE:NE | SW:S SE:SE | NW:N NE:NE SW:S SE:S † |
| Washington W2 | NW:N NE:N SW:SW SE:S † | NW:N NE:N SW:SW SE:S | NW:N NE:N SW:SW SE:S | SW:NW | NW:NW NE:N | SW:SW SE:S | NW:N NE:N SW:SW SE:S † |
| Clay E2 | NW:N NE:NE SW:S SE:S † | NW:N NE:NE SW:S SE:S | NW:N NE:NE SW:S SE:S | NW:NE | NW:N NE:NE | SW:S SE:SE | NW:N NE:NE SW:S SE:S † |
| Sacramento W2 | NW:N NE:N SW:SW SE:S † | NW:N NE:N SW:SW SE:S | NW:N NE:N SW:SW SE:S | SW:NW | NW:NW NE:N | SW:SW SE:S | NW:N NE:N SW:SW SE:S † |
| California EW4 | NW:NW NE:NE SW:SW SE:SE † | NW:NW NE:NE SW:SW SE:SE | NW:NW NE:NE SW:SW SE:SE | NW:WN NE:E SW:W SE:E | NW:NW NE:NE SW:W SE:E | NW:W NE:E SW:SW SE:SE | NW:NW NE:NE SW:SW SE:SE † |
| Pine W4 | NW:NW NE:N SW:SW SE:S † | NW:NW NE:N SW:SW SE:S | NW:NW NE:N SW:SW SE:S | NW:WN SW:W | NW:NW NE:N SW:W | NW:W SW:SW SE:S | NW:NW NE:N SW:SW SE:S † |
| Bush E4 | NW:N NE:NE SW:S SE:SE † | NW:N NE:NE SW:S SE:SE | NW:N NE:NE SW:S SE:SE | NE:EN SE:E | NW:N NE:NE SE:E | NE:E SW:S SE:SE | NW:N NE:NE SW:S SE:SE † |
| Sutter EW4 | NW:NW NE:NE SW:SW SE:SE † | NW:NW NE:NE SW:SW SE:SE † | NW:NW NE:NE SW:SW SE:SE † | NW:WN NE:E SW:W SE:E † | NW:NW NE:NE SW:W SE:E † | NW:W NE:E SW:SW SE:SE † | NW:NW NE:NE SW:SW SE:SE † |

Interior: 45 candidate junctions, 137 proposed poles / 202 vehicle heads under the draft width rule. Perimeter: 32 candidate junctions, theoretical 128 poles / 204 heads, excluded from confirmed quantities. These are not installed asset totals.

## Additional fractional-grid junctions (8 candidates)

Only physically available incoming directions at alley/Commercial mouths counted; direction W on Commercial enters Grant from the east, not Kearny. Waverly enters Sacramento and Clay southbound; no southbound entry at its northern Washington mouth. Walter U Lum/Wentworth share the same x at Washington. Wentworth's north mouth is Jackson. An empty approach may be a pedestrian crossing rather than a two-road traffic junction.

| Junction | Inbound NS / EW directions | Proposed corner heads |
|---|---|---|
| Waverly / Sacramento | S / W | SE:SW |
| Waverly / Clay | S / E | NE:SE |
| Waverly / Washington | — / W | SW:W |
| Walter U Lum / Clay | S / E | NE:SE |
| Walter U Lum / Wentworth / Washington | S / W | SE:SW |
| Wentworth / Jackson | — / E | NE:E |
| Grant / Commercial | N / W | SW:NW |
| Kearny / Commercial | N / — | NW:N NE:N |

Special junctions need individual sightline checks, particularly at dead-end and narrow passage mouths. Confirm before implementation.
