# Merchant Street block — Building 3 — first-pass exterior
December 30, 2026 (America/Los_Angeles)

## User-approved scope
Building 3 only, southwest plot between Merchant Street, Clay Street and Kearny Street. Keep the supplied storefront photograph on the Kearny frontage in natural proportions. Start with exterior geometry, window rhythm, corner alignment and storefronts; smaller architectural refinements and interiors are deferred. Do not change neighboring buildings or streets.

## Uploaded references
- kearny 3.webp: cream three-story corner and Merchant Street entrance.
- kearny 5.webp: broad Kearny storefront elevation, showing cream and blue-gray sections.
- rest f4.webp: supplied composite; source for two independent aspect-ratio-preserving front photo panels. The source is retained in public/merchant-building3-front.js as a WebP data URI. The panels use separate UV crops, not a single stretched photo.
- rest f6.webp, rest f7(1).webp, rest f7(2).webp, clay st.webp, front.webp: blue-gray two-story Clay corner, continuous white cornice, upper sash windows, ICAN Law Office corner and service doors.
- merchat st.webp, mwe 3.webp, mere.webp: cream Merchant wall, Garden Restaurant side sign, recessed windows, door, ventilation and fire escape.

## Implemented first pass
- Existing 19.5 m × 23 m model footprint and collider retained. Existing cream height 11 m; blue-gray height 8.14 m; north/south frontage split 33%/67%. These are approximate game-model proportions inferred from photos, not surveyed dimensions.
- Cream three-story north end, blue-gray two-story south end; cornices, windows, service doors, and simple fire escapes modeled.
- Kearny ground-floor image panels use two separate crops from rest f4.webp; the middle store bays use simplified geometry and labels. Photo crops preserve pixel aspect ratios; poles, shadows, perspective, and other artifacts in the source are not fully cleaned. Text and geometry fallbacks are present if texture load fails.
- Merchant Street remains open. No interiors or new gameplay interaction introduced.
- Updated game.js import version for browser cache refresh.

## Verification and handoff
Local targeted merchant-block tests: 7 passed, zero failures, including stepped footprint and photo ratio/orientation checks. Tests use mock geometry, not an actual rendered in-game view. Full build, browser visual check, and Render deployment are pending. Review close-up in day/night mode before calling this a finished exterior; refine perspective correction, storefront crop artifacts, exact facade dimensions, sign spacing, and fine architecture later.
