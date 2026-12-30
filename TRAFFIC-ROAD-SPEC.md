# Chinatown C.0.1 traffic specification
User-defined game road layout. Lane counts are total; assume equal directional split on two-way roads.

| Road | Lanes | Direction |
|---|---:|---|
| Mason | 4 | North/South |
| Powell | 4 | North/South |
| Grant | 2 | North only |
| Kearny | 4 | North only |
| Montgomery | 4 | South only |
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

Forty autonomous cars (20 white, 10 light turquoise/light green, 10 light blue) share one rounded, continuous 6,319.77-world-unit route. Treating one game unit as one metre, loop length is 3.927 miles and the equal cyclic gap is 157.99 m (0.09817 mile, approximately one-tenth mile or 518.35 ft), measured along the route, including wrap-around, not straight-line distance. All vehicles retain the same 8-unit/s speed and passenger functionality. Existing street directions and geometry remain unchanged. Automated route, road, layout and alley tests passed (17 tests); browser/VR visual validation pending.

Fleet increase requested Dec 26: retain the exact same route, legal turns, speed and passenger mode. Forty cars fit at approximately a tenth of a mile by route progress; exact 0.1 mile would fit only 39. The full-lap verification checks all cyclic gaps and physical clearance at route self-crossings. The 17 targeted tests pass; live PC/VR frame rate and gameplay have not been measured.

## Task 13 — Montgomery Street (Dec 29, 2026)
Montgomery Street is four lanes, one-way southbound (north to south), across the existing grid. Its carriageway width is unchanged. Shared road rules produce white lane separators and southbound arrows in all four lanes. Both current Waymo circuits already avoid Montgomery; the Kearny detour and light-blue circuit are unchanged. The older Dec 26 circuit description above is historical and is not the current route.

## Task 13 — Pink Waymo routes (Dec 29, 2026)
Six additional Waymos circulate exclusively on Pink Route 1: four bright candy pink (#ff4fa3), two existing-model white, for 46 total (22 white, 10 turquoise, 10 light blue, 4 pink). The original forty route assignments and speed are preserved. Route 1 has three inner circuits; Route 2 has four and is reserved with no vehicles. The common inner circuit is Kearny north → Washington west → Walter U Lum Place south → Clay east → Kearny north → Washington west → Grant north → Jackson east → Montgomery south → Sacramento west, repeated three or four times. Start Bush east at Powell, final return Kearny north → Washington west → Stockton south → Sacramento west → Powell south → Bush east. Walter U Lum Place is a fractional-column alley with two southbound lanes; vehicle paths use the existing driver-left lane rule and intersection locks include alley entrances.

### Candy-festival wrap pair
Two additional candy-pink vehicles (Waymo 47–48) join Route 1, with original smiling wrapped-candy characters, stars, dots, lollipop swirls and pastel ribbon graphics applied directly to the existing body sides. Four solid bright candy-pink and two additional white Waymos remain on Route 1. Total fleet: 48 (22 white, 10 turquoise, 10 light blue, 6 pink including 2 wrapped). Route 2 is still reserved. No third-party character artwork or altered collision body.

### Task 13 checkpoint — December 29, 2026
The final 48-car configuration was published in commit `db2b9067d6bfc4a412c4c851c6d608cc88bc4a24`. The five-minute shared-traffic simulation reported no detected collisions and the deployment test run reported 162 passing tests. Pink Route 1 carries exactly eight cars (four solid bright candy-pink, two white, two candy-wrap pink); Pink Route 2 remains intentionally unassigned. The original 40 vehicles and their established routes are unchanged. See `public/traffic.js` and `public/candy-waymo-wrap.js` for current implementation.
