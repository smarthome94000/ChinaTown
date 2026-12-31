# Project 71 — Next task reminder: preserve outside weather from inside merchants

User requested **note only**, December 31, 2026 (Pacific). When entering a merchant storefront during precipitation, the rain visual currently disappears, while the rain sound remains audible. The outside weather elements should stay the same when viewed through the store's doors/windows.

Future acceptance: retain precipitation/cloud effects outdoors when the player enters merchant interiors; shelter the interior itself from rain/snow particles, keep sound behavior as already approved, and preserve the weather state and intensity when entering/exiting. Test rainy and snowy weather from inside and outside using the existing merchant buildings, not a duplicate environment. Remind the user during the next weather task. Do not implement this note in the sun-glare release.

Preserve existing wildlife rule: pigeons are absent and silent in rainy conditions (and at night); entering or leaving a merchant must not restore pigeons while the outside weather remains rainy. Weather scope only; no unrelated gameplay changes.

Additional next-task reminder: all birds (including pigeons) and butterflies should be absent during rain or nighttime and return in appropriate dry daylight. Preserve quiet wildlife sound when hidden. Verify all wildlife groups across the map; the pigeon suppression already exists, but do not change butterfly or other wildlife behavior until requested. This is a note only.

Pagoda note (no implementation yet): the Clay park pavilion has an existing 30 ft × 30 ft floor. Exclude precipitation from at least a centered 31 ft × 31 ft dry footprint (9.4488 m × 9.4488 m), half a foot beyond each edge. Rain should remain visible outside; do not stop the city's rain or weather sound. Verify the entire covered perimeter and the park chess area, from inside/outside.
