# Chinatown C.0.1 — Task 35: Stop Signs and Stop Lights

Opened December 29, 2026 at the user's direction.

- Add stop signs and traffic lights to the city. Specific locations, quantities, models, signal timings and whether the signs/lights control Waymo motion await the user's instructions.
- User screenshot reference: `city fix(1).webp`.
- Preserve existing street-name signs, road geometry, Task 13 lane selection and crossing logic, and the previous standalone ONE WAY sign removal until explicitly requested otherwise.

Status: stop signs and signals remain requirements only; street-name pole adjustment implemented separately below.

## User-specified fictional game signal design

Three circular lights in a vertical column, exactly in this order: green at the top, yellow in the middle, red at the bottom. This is the user's custom in-game design, not a real-world traffic-signal standard. Notes only; do not implement or deploy until instructed.

## Four-way street-name pole adjustment

- Every existing four-way street-name assembly on the east/right side of north–south streets (77 posts): move exactly one foot (0.3048 m) west, retaining north/south coordinates.
- Extend the poles one foot upward from their original bases; raise the four blades, labels and collars by the same amount. Preserve sign sizes, text, orientation and counts.
- Some four-lane road posts originally centered on the curb line now sit one foot roadward of that line; check the visual curb placement before publication. No road or sidewalk changes.
- Signal design remains deferred pending the user's reference pictures. Publication not requested for this change.
