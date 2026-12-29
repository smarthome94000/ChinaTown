# Chinatown C.0.1 — Numbered Character List

User-directed naming convention (2026-12-29). Keep the existing first three characters and assign every remaining character design or distinct shop clerk a consecutive reference name starting at Character 4. Use the numbered names in project discussions and future tasks. Original names below are lookup aliases only; preserve source asset identifiers, paths, appearance, animation, route and existing gameplay. Repeated copies of the same design share its character number. No NPCs are removed or added by this list.

| Official reference | Previous name / identifying description | Role | Configured copies |
|---|---|---|---:|
| Character 1 | Cyber Rider | Task 21 cyber trio | 8 |
| Character 2 | Blue Walker | Task 21 cyber trio | 8 |
| Character 3 | Robot Cowboy | Task 21 cyber trio | 8 |
| Character 4 | Boy 1 | Street walker | Variable |
| Character 5 | Girl 3 | Street walker | Variable |
| Character 6 | Girl 4 | Street walker | Variable |
| Character 7 | Girl 1 | Street walker | Variable |
| Character 8 | Boy 2 | Street walker | Variable |
| Character 9 | Girl 2 | Street walker | Variable |
| Character 10 | Blue Boy One | Long Waymo-route walker | 1 |
| Character 11 | Jedi Man | Grant Avenue walker | 1 |
| Character 12 | Baby Number Three | Baby walker | 12 |
| Character 13 | Black Rider | Black hoverboard rider | 8 |
| Character 14 | King | King walker | 10 |
| Character 15 | Cleaner | Grant Avenue corner cleaner | 11 |
| Character 16 | Original Hoverboard Rider | Original 3D hoverboard rider | 12 |
| Character 17 | Photo Hoverboard Rider | Opposite-side photo hoverboard rider | 12 |
| Character 18 | Blue Block Walker | Block avatar | 7 |
| Character 19 | Wei | Block avatar | 3 |
| Character 20 | Jun | Block avatar | 3 |
| Character 21 | Ming | Block avatar | 3 |
| Character 22 | Hao | Block avatar | 3 |
| Character 23 | Lin | Block avatar | 3 |
| Character 24 | Mei | Block avatar | 3 |
| Character 25 | Lili | Block avatar | 3 |
| Character 26 | Xinyi | Block avatar | 3 |
| Character 27 | Yan | Block avatar | 3 |
| Character 28 | Lan | Block avatar | 3 |
| Character 29 | Jade Garden Tea clerk | Shop clerk | 1 |
| Character 30 | Lotus Bakery clerk | Shop clerk | 1 |
| Character 31 | Red Lantern Books clerk | Shop clerk | 1 |
| Character 32 | Pearl Noodle House clerk | Shop clerk | 1 |
| Character 33 | Cloud Mountain Gifts clerk | Shop clerk | 1 |
| Character 34 | Good Fortune Florist clerk | Shop clerk | 1 |
| Character 35 | Moon Bridge Café clerk | Shop clerk | 1 |
| Character 36 | General Supplies clerk | Shop clerk | 1 |
| Character 37 | Noodle House clerk | Shop clerk | 1 |
| Character 38 | Bookstore clerk | Shop clerk | 1 |
| Character 39 | Future Man | Animated pedestrian | 9 |

The six street-walker designs together have 297 configured walkers (114 base walkers plus 183 randomly assigned copies). The renderer normally loads 434 moving/cleaning characters plus 10 shop clerks, or 444 NPCs total, assuming all assets load. Golden Harvest Market has no clerk. This is a character reference roster, not a runtime rename of asset IDs or an independently verified live headcount.

For a single instance, use `Character N / location or route / instance identifier`. New character designs receive the next unused character number; never renumber earlier entries.

## Character 39 — Future Man

User supplied two visual references on December 29, 2026: a three-pose character sheet (black hair, dark sunglasses, blue-lit headset, black tactical streetwear, blue illuminated shoe soles, smartphone) and a five-pose side-view walking sheet. Preserve the approved visual design and keep Characters 1–38 unchanged. Nine copies at 5 ft 9 in (1.7526 m): one each on Mason, Powell, Stockton, Grant, Kearny, Montgomery and Sansome, with randomized available sidewalk side, spawn position and direction; copy 8 loops Bush → Grant → Pine → Stockton → Bush (counterclockwise); copy 9 loops Grant → Washington → Kearny → Clay → Grant (clockwise). Both loops use inner sidewalks to keep the specified turns continuous. Image-based walking sprites use five supplied side views and mirroring; front/back views are not fully modeled. The regular crowd is randomized across both valid sides per street, with independent spacing. Kings, Baby Number Three street walkers and Blue Walker street walkers also choose a random valid side. Existing fixed continuous loops preserve their approved sidewalk path, and map-edge streets use the inward sidewalk.

Reference uploads: `9bd59174-6938-4e58-a57f-33b00181dd23.webp` and `ef5a541f-dafd-4be6-8ce3-294d560efee7.webp`.
