# Chinatown C.0.1 — Task 35: Stop Signs and Stop Lights

Opened December 29, 2026 at the user's direction.

- Add stop signs and traffic lights to the city. Specific locations, quantities, models, signal timings and whether the signs/lights control Waymo motion await the user's instructions.
- User screenshot reference: `city fix(1).webp`.
- Preserve existing street-name signs, road geometry, Task 13 lane selection and crossing logic, and the previous standalone ONE WAY sign removal until explicitly requested otherwise.

Status: stop signs and signals remain requirements only; street-name pole adjustment implemented separately below.

## User-specified fictional game signal design

Three circular lights in a vertical column, exactly in this order: green at the top, yellow in the middle, red at the bottom. This is the user's custom in-game design, not a real-world traffic-signal standard. Notes only; do not implement or deploy until instructed.

## Four-way street-name pole adjustment

- User clarified: all 77 four-way street-name pole centers must be one foot (0.3048 m) inside their existing sidewalks, measured from the north–south curb edge. This supersedes the fixed westward shift. Keep the east-side location.
- Extend the poles one foot upward from their original bases; raise the four blades, labels and collars by the same amount. Preserve sign sizes, text, orientation and counts.
- At Grant/Sutter's south perimeter use the actual eight-meter sidewalk edge. At the unpaved outer southeast Sansome/Sutter corner use the adjacent northeast sidewalk; five other outer east-side poles at the edge of pavement receive an additional foot of north/south clearance. No road or sidewalk geometry changes. Automated geometry and rendering tests verify the corrected curb clearance; in-game visual verification remains pending.
- Signal design remains deferred pending the user's reference pictures. Publication not requested for this change.
