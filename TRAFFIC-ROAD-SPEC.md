# Chinatown C.0.1 traffic specification
User-defined game road layout. Lane counts are total; assume equal directional split on two-way roads.

| Road | Lanes | Direction |
|---|---:|---|
| Mason | 4 | North/South |
| Powell | 4 | North/South |
| Grant | 2 | North only |
| Kearny | 4 | North only |
| Montgomery | 4 | North/South |
| Sutter | 4 | West/East |
| Bush | 4 | East only |
| Pine | 4 | West only |
| California | 4 | West/East |
| Sacramento | 2 | West only |
| Commercial | 2 | West only, Kearny to Grant, between Sacramento and Clay |
| Waverly Place | 2 | South only, Washington to Sacramento through Clay, between Stockton and Grant |
| Wentworth Place | 2 | South only, Jackson to Washington, between Grant and Kearny |
| Walter U Lum Place | 2 | South only, Washington to Clay, between Grant and Kearny |
| Clay | 2 | East only |
| Washington | 2 | West only |
| Jackson | 2 | East only |
| Pacific | 2 | West only |
| Broadway | 4 | West/East |
| Vallejo | 4 | West/East |

Commercial Street is an explicit exception to east-west alley removal. Apply to road geometry, markings, signs and future NPC/Waymo traffic. Stockton and other unspecified roads remain unspecified. Preserve spawn at Bush and Grant. Implementation: shared road rules, generated lane markings and arrows, one-way signs, narrower curbs, adjusted pedestrian crossing heights, designated Commercial connection, and legal Waymo circuits. Stockton and Sansome keep their previous two-way behavior until specified. Targeted automated checks passed; full browser/VR visual validation and traffic-signal/yield behavior still pending.

Latest user change (Dec 26): Kearny is four lanes northbound only; all narrow east-west streets have seven-unit sidewalks to match four-lane streets, initially including Commercial. Grant and Dragon Gate unchanged.

Dec 26: the three named north-south alleys use the same 8-unit carriageway; their curb-to-facade clearance is now four units per side (previously seven), matching Grant Avenue’s narrow sidewalk profile. The adjacent buildings extend three units closer to the alley on each side, with matching collision geometry. Main-street setbacks and lane widths remain unchanged. Building footprints, sidewalk openings, one-way signs and minimap updated. Existing Waymo circuits retained; alley routing and visual tests remain pending. The blocks are approximated to the existing game grid.

Concrete repair: Grant's sidewalk strips now reach the actual cross-street curbs, preserving the Commercial Street opening. Subtle concrete slab joints are rendered on Grant, the three alleys, all two-lane east-west streets and Commercial. Crosswalk and roadway dimensions remain unchanged.

Commercial refinement: match the three alleys with four-unit concrete sidewalks on both sides of Commercial, expanding the six neighboring buildings three units into the previous seven-unit setback. The Sacramento and Clay facades and their seven-unit sidewalks are unchanged. Two westbound lanes and the Grant–Kearny connection remain unchanged.

## Continuous Waymo route (Dec 26, 2026)
Replaces the previous six neighborhood circuits with one repeating left-turn loop. Start/end Powell & Bush; initially east on Bush to Kearny. The user approved Stockton southbound as the missing Broadway-to-Jackson connector.

Bush east → Kearny north → Broadway west → Stockton south → Jackson east → Montgomery north → Pacific west → Powell south → Clay east → Grant north → Washington west → Powell south → California east → Montgomery north → Sacramento west → Powell south → Bush east → Kearny north → Pine west → Powell south → Bush east → Grant north → Broadway west → Powell south → repeat at Bush.

Four autonomous cars (two white, two light blue) share one rounded, continuous 6,319.77-world-unit route. Treating one game unit as one metre, loop length is 3.927 miles and the equal cyclic gap is 1,579.94 m (0.982 mile), measured along the route, including wrap-around, not straight-line distance. All vehicles retain the same 8-unit/s speed and passenger functionality. Existing street directions and geometry remain unchanged. Automated route, road, layout and alley tests passed (17 tests); browser/VR visual validation pending.
