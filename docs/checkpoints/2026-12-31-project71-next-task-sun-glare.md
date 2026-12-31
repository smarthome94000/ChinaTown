# Project 71 — Next task reminder: sun glare during rainy and cloudy weather

Date: December 31, 2026 (Pacific). **Notes only; no implementation requested yet.**

User request: In rainy and cloudy weather, the sun should not show its strong sunshine glare/rays. Remind the user when returning to weather work and implement only when requested.

Acceptance to discuss: suppress the direct sun-ray/lens-glare effect during rain and cloudy weather, including manual weather previews and live San Francisco weather; restore the normal effect when clear sunny daylight returns. Preserve the existing sun artwork, day/night cycle, weather effects, and previously approved sound systems. Do not change the current deployment for this note.

## Implementation update
User explicitly requested implementation and clarified: clear weather only; suppress sun rays in cloudy, rainy **and snowy** conditions (all non-clear modes). The rays are baked into the supplied sun artwork. User explicitly clarified that the sun should remain behind the clouds; retain its face with a soft circular runtime alpha mask removing the exterior rays and dim it under cloudy/rainy/snowy conditions. Restore the unmodified original full artwork when residual cloud/precipitation clears. The sun's existing clear-weather art, direct weather-adjusted lighting, moon, celestial motion and city view behavior stay unchanged. The unrelated merchant-exterior precipitation issue is saved separately for future work.

Additional user correction: when the solar disk is blocked by a building or other solid city object, its outer rays must also be hidden, even during clear weather. Preserve normal depth-tested core rendering and use a camera-to-sun opaque geometry visibility test, not an always-on full-city shadow-map pass. This changes the glare artwork only; physical sun shadow rendering is not added by this update.
