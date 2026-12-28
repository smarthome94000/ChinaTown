# Task 26 follow-up — fair crossings and NPC queues

User reported more than ten Waymos queued at Bush Street and Grant Avenue.
- All managed intersections use alternating pedestrian/Waymo turns when both are waiting.
- Pedestrian must clear the roadway before the next Waymo enters; the Waymo clears before another pedestrian enters. Unopposed traffic need not wait for an empty queue.
- Same-direction sidewalk followers use stable random centre-to-centre targets of 2, 2.1, 2.2, 2.4, 2.5, 2.6, 2.8 or 3 feet. Soft avoidance is intentionally not rigid NPC collision physics; opposing characters may occasionally pass through.
- The existing routes, character assets, and car count remain unchanged.
- Local tests passed: five simulated minutes with 40 Waymos, no detected car/car or car/person overlap; 12-car Bush/Grant queue drained in 98.05 simulated seconds, with four alternating pedestrian turns; spacing regression passed.
- Street-level visual PC/VR testing remains pending.

## Deferred option (notes only, user approval required)
If long waits persist, consider a random left/right detour of about two blocks and then rejoin the original route using sidewalks and safe crossings. Do not implement before reviewing the current update with the user.
