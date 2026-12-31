# Chinatown C.0.1 — Merchant Street / Hilton handoff

Date: December 30, 2026 (Pacific). Continue the existing game only; do not create another game or deployment.

## Resume point
- Repository: https://github.com/smarthome94000/ChinaTown, branch main.
- Implementation commit: 353e7da07eddadd7320956755235528b451b8833.
- Existing live game: https://chinatown-c01.onrender.com/ ; Render static service `srv-dcndr16c6qcc73d3b38g`.
- Code is saved on main. The implementation passed targeted local tests. A deployment of this particular revision and an in-game visual check have not been confirmed; verify Render before publishing or reporting it live.

## User-confirmed design
- Five plots per supplied diagram: Washington north, Clay south, Kearny west, Montgomery east. Lots 1 and 2 north of Merchant Street; lots 3, 4 and 5 south. Lot 1 is twice the width of lot 2. Keep the street open.
- Building 1 Hilton-inspired exterior first pass: 130 m tall, half the in-game 260 m Transamerica Pyramid. Retain flared concrete base, slab tower, concrete end cores and simple entrance canopy.
- Reduce long-face window bays from six to five without changing height; shift the tower east by half a bay pitch, keeping its east edge fixed to free space along Kearny.
- Kearny-facing forecourt/parking occupies one quarter of lot 1 (10 x 24 m in the current model); four marked stalls around central drop-off are a provisional layout, subject to visual review.
- Single vertical column of stairwell windows on Kearny-facing concrete end: 30 upper-floor panes, all illuminated at night. The separate general Hilton lighting pool remains 88% (city and district rates unchanged).
- Merchant Street eastbound one-way, Kearny to Montgomery. Three pavement arrows; do not restore standalone ONE WAY signs. Two white painted zebra crosswalks, one at each end, eight stripes each. The latest change is visual road markings, not integration of a new vehicle route or pedestrian priority logic.
- Buildings 2–5 remain basic massing placeholders. No detailed garage, interior, bridge, landscaping or final hotel podium/driveway geometry. No garbage can by the future Washington-side garage; preserve this requirement.

## Files and verification
- `public/merchant-block.js`: five-plot layout, road and crossings, Hilton exterior, forecourt, stairwell windows.
- `public/district-window-lighting.js`: independent Hilton window/stair pools.
- `public/game.js`: calls Merchant block builder, supplies existing arrow helper and imports updated modules with cache versions.
- `tests/merchant-block.test.js`: five targeted checks.
- Commands run: `node --check public/game.js` and `node --test tests/merchant-block.test.js`. Results: 5 passed, 0 failed. This is geometry/source verification, not a full game regression or visual test.

## Reference material
Prior checkpoints: [street reference](2026-12-30-merchant-street-reference.md) and [first-pass structure](2026-12-30-merchant-block-structure.md). User supplied reference images are stored in their ChatGPT Library separately, not copied to the public repository. Latest uploads include kearny street(2).webp (block diagram), Capture(20261231-025137).webp, hilt 5(1).webp, hilton front left.webp, hilton parking.webp, hily parkin.webp, kearny 3.webp, kearny 4.webp, kearny 5.webp, images (1)(3).jfif, images (2)(1).jfif, images (3)(1).jfif. Images include Kearny frontage, Merchant side, Washington garage and neighboring storefront references.

## Next steps
1. Verify Render's deployed commit and deploy the saved revision if requested or otherwise authorized. Do not create a second service.
2. Inspect the game visually at Kearny and Montgomery in daytime and nighttime: crossings and arrows, tower and stairwell lighting, parking proportions, clear road, correct placement and no overlap. Check that previously existing features remain intact.
3. Refine parking/podium/garage and buildings 2–5 only when the user asks. Preserve other city systems and assets.
4. If asked to add traffic or pedestrian behavior to this street, implement and test that separately; pavement markings alone do not change AI routes.


## Updated Hilton height — December 30, 2026 (Pacific)
The user approved lowering the building to exactly 35% of the map's 260 m Transamerica Pyramid: **91 m** (about 299 ft), replacing the previous 130 m target. Preserve the existing five window bays, thirty window rows, footprint, parking/drop-off, stair illumination, road markings and other buildings. The supplied nighttime screenshot is reference only. San Francisco Planning Commission reports the real Hilton at 298 ft; the Skyscraper Center lists an alternative architectural height of 365 ft. The user chose the in-map 35% ratio.
- [SF Planning Commission](https://sanfrancisco.granicus.com/TranscriptViewer.php?clip_id=40284&view_id=87)
- [Transamerica Pyramid height](https://www.shvo.com/portfolio/transamerica-pyramid-center/)
- [Alternative Hilton measurement](https://www.skyscrapercenter.com/building/san-francisco-hilton-hotel-financial-district/17634)
- Five targeted Merchant block geometry and lighting tests passed after the height change. Live visual verification is still required.
