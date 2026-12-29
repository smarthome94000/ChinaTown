# Task 13 — Waymo upgrades (2026-12-28)

Status: notes only; on hold until user authorizes implementation. Preserve existing Task 13 interior requirements. Remind user once when Task 13 resumes.

## Night mode
All Waymo front headlights and red rear tail lights automatically turn on in night mode and off in day mode. Headlights must not shine through opaque objects. Use vehicle-local downward-aimed Three.js spotlights, shadow maps, appropriate castShadow/receiveShadow settings, tuned bias and range. Fog beams must respect light-space occlusion. Handle transparent glass separately. Pool nearby shadow-casting lights for 40-car performance. Test walls, vehicles, pedestrians, slopes, corners, day/night switching and PC/VR performance.

References: https://threejs.org/docs/pages/SpotLight.html and https://threejs.org/manual/pages/shadows.html

## YouTube TV
- Screen 1: front dashboard, primary functional YouTube TV and playback controls.
- Screen 2: rear left seatback, mirror-only display of Screen 1.
- Screen 3: rear right seatback, mirror-only display of Screen 1.
- One small functional button labeled exactly `Mirror` on each rear screen.
- Synchronized playback; no independent rear video selection. Validate browser embedding, autoplay and PC/VR compatibility. Prefer a single shared playback source where supported; verify YouTube embedding restrictions before implementation.

No game code changes or manual deployment requested.
