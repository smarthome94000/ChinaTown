# Task 49 — Bus passenger service and appearance update

User-approved final corners: Kearny northbound → Broadway & Kearny; Stockton southbound → Bush & Stockton; Stockton northbound if operated in future → Broadway & Stockton; Clay eastbound → Sansome & Clay; Sacramento westbound → Mason & Sacramento. The existing articulated fleet runs northbound Kearny and southbound Stockton only; this change does not add a northbound Stockton bus or change driving routes.

Both standard and articulated buses board from any clear curb along the active passenger leg; manual exit requests work at a clear sidewalk without waiting for a formal stop. At a final corner passengers automatically exit; the bus dwells before the junction, refuses boarding beyond its final stop, then continues its established driving route and hidden transfer. No change to Waymo boarding.

Existing modeled headlight lenses are brighter at night and slightly emissive during day, with no added floating lighting geometry. Black opaque gaskets follow individual glass pane bounds using the current GLB models; existing glass and body materials are preserved.

Five local route/boarding tests passed; JavaScript syntax checked for changed modules and game.js. Full GLB, lighting and visual tests have not been run locally (three dependency/assets unavailable in the scratch copy). Inspect live in daylight and night before treating visuals as verified. Render workspace confirmation is still needed for deployment verification.