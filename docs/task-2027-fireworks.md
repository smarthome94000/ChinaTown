# Task 2027 fireworks

**Project:** Chinatown C.0.1  
**Recorded:** December 31, 2026 (Pacific time)  
**Status:** Initial and two-port revisions deployed; latest Bush enlargement pending deployment and visual/VR validation.

## User-provided technical reference

Build a Happy New Year fireworks effect in the web-based game using a 2D particle system on an HTML5 canvas with additive blending (`lighter`) and gravity/drag physics. A two-stage lifecycle consists of rising rockets followed by exploding clusters of sparks.

### Core mechanics and physics

- Launch a rocket with negative Y velocity. Near its apex, remove it and generate 50–100 spark particles at that location.
- Assign each spark a random angle from 0 to 2π and a randomized speed. Calculate `vx = Math.cos(angle) * speed` and `vy = Math.sin(angle) * speed`.
- Apply friction (example: 0.95 per frame) to velocity and gravity (example: +0.05 to vy).
- Create fading motion trails. The reference uses a translucent black rectangle (`rgba(0, 0, 0, 0.15)`) instead of clearing completely.
- Use `ctx.globalCompositeOperation = 'lighter'` for bright overlapping sparks and glowing cores.

### Canvas implementation

1. Create a transparent canvas over the game viewport with `pointer-events: none` so gameplay inputs pass through.
2. Define particles with x, y, vx, vy, alpha (initially 1), hue, and decay (example: 0.015–0.03).
3. At the target height, spawn particles with randomized HSL colors, e.g. gold (45), cyan (190), and magenta (320).
4. Update and draw particles each frame; decrement alpha and remove expired particles.
5. Form “Happy New Year” text bursts by sampling pixels from an offscreen canvas with the text and placing slowly fading particles at those coordinates.

### Integration options from the reference

| Framework | Approach |
| --- | --- |
| Phaser 3 | Use `this.add.particles(x, y, 'flare', { speed: { min: 50, max: 200 }, gravityY: 150, blendMode: 'ADD', lifespan: 1000 })` with `emitter.explode(80)`. |
| Three.js | Use a shared `THREE.Points` with `BufferGeometry` position/color attributes updated in the animation loop and additive blending. |
| Vanilla JS / DOM | Use a standalone overlay canvas and custom events for launch triggers. |

### Quality and performance

- Remove dead particles and consider object pooling to avoid memory leaks and frame drops.
- Randomize spark speeds to avoid hollow rings and create fuller explosions.
- Use delta-time-normalized velocity, decay, friction, and gravity for consistent results on high-refresh-rate screens.
- Implementation consideration: verify that trails fade without darkening the underlying 3D city on a transparent overlay (e.g. alpha fading using destination-out, or a separate trail buffer).

## Handoff

This is a saved reference, not a completed implementation. Exact launch schedule, placement, frequency, effects duration, and integration into the existing Chinatown game remain to be confirmed. No gameplay or deployment changes are requested by this note.


## Additional detailed user-provided JavaScript reference

This sample illustrates a rocket followed by an 80-spark radial burst, drag, gravity, fade-out, and cleanup. It is reference code, not yet plugged into the live game.

```javascript
class Particle {
  constructor(x, y, color, velocity) {
    this.x = x;
    this.y = y;
    this.color = color;
    this.velocity = velocity;
    this.alpha = 1;
    this.friction = 0.96;
    this.gravity = 0.08;
  }
  update() {
    this.velocity.x *= this.friction;
    this.velocity.y *= this.friction;
    this.velocity.y += this.gravity;
    this.x += this.velocity.x;
    this.y += this.velocity.y;
    this.alpha -= 0.015;
  }
  draw(ctx) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, this.alpha);
    ctx.beginPath();
    ctx.arc(this.x, this.y, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = this.color;
    ctx.fill();
    ctx.restore();
  }
}
class Firework {
  constructor(x, targetY, color) {
    this.x = x;
    this.y = window.innerHeight;
    this.targetY = targetY;
    this.color = color;
    this.velocity = { x: (Math.random() - 0.5) * 2, y: -12 };
    this.exploded = false;
    this.particles = [];
  }
  explode() {
    const particleCount = 80;
    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.PI * 2 / particleCount) * i;
      const speed = Math.random() * 6 + 2;
      this.particles.push(new Particle(this.x, this.y, this.color, {
        x: Math.cos(angle) * speed,
        y: Math.sin(angle) * speed
      }));
    }
    this.exploded = true;
  }
  update(ctx) {
    if (!this.exploded) {
      this.x += this.velocity.x;
      this.y += this.velocity.y;
      this.velocity.y += 0.15;
      ctx.fillStyle = this.color;
      ctx.fillRect(this.x, this.y, 3, 8);
      if (this.velocity.y >= 0 || this.y <= this.targetY) {
        this.explode();
      }
    } else {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.update();
        p.draw(ctx);
        if (p.alpha <= 0) this.particles.splice(i, 1);
      }
    }
  }
}
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let fireworks = [];
const colors = ['#ff0044', '#ffdd00', '#00ffcc', '#ff66ff', '#ffffff'];

function spawnFirework() {
  const x = Math.random() * canvas.width;
  const targetY = Math.random() * (canvas.height * 0.4) + 50;
  const color = colors[Math.floor(Math.random() * colors.length)];
  fireworks.push(new Firework(x, targetY, color));
}

function animate() {
  requestAnimationFrame(animate);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.15)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  if (Math.random() < 0.05) {
    spawnFirework();
  }
  for (let i = fireworks.length - 1; i >= 0; i--) {
    fireworks[i].update(ctx);
    if (fireworks[i].exploded && fireworks[i].particles.length === 0) {
      fireworks.splice(i, 1);
    }
  }
}
animate();
```

### Text-shaped fireworks

- Use an offscreen canvas, draw “HAPPY NEW YEAR” or “2027” with fillText(), and sample nontransparent pixels using getImageData().
- Sample every third or fourth pixel; center and scale the coordinates to the burst location and viewport.
- At detonation, guide each spark toward a target using a proportional velocity such as `vx = (targetX - x) * 0.08` and the corresponding Y component, then allow gravity and fading to take over.
- For readable letters, use an approach phase, short hold phase, and dispersal/fade phase. Cap text particle counts and adjust sampling to screen resolution.

### Technical learning and adaptation checklist (recommendations, not approved final requirements)

- At 60 FPS the example's 0.05 spawn probability averages 3 launches per second, and its 0.015 alpha decay lasts about 67 frames (1.1 s). Neither is a fixed timing requirement. Use elapsed seconds and a time-based launch scheduler.
- With a launch velocity of -12 and gravity +0.15, the example reaches an apex after roughly 80 frames and rises roughly 486 pixels; that may not reach the desired sky region on tall displays. Compute the initial velocity from the height and gravity or scale parameters to viewport size.
- Normalize drag as `Math.pow(0.96, dt * 60)` when dt is measured in seconds; use a capped timestep for long frame gaps.
- Render additive sparks only after setting the appropriate composite mode. A black fade rectangle suits a standalone opaque canvas; on a transparent game overlay use alpha erasure or a separate trail buffer. Restore the default blend mode after drawing.
- Keep canvas CSS size synchronized with the display and scale backing resolution for device pixel ratio; use consistent CSS-pixel coordinates for rocket starts, targets, and rendering.
- Separate update, draw, spawn, and lifecycle functions. Limit active rockets/sparks, clean up arrays, and stop the overlay animation when the celebration ends.
- Keep the overlay non-interactive and compatible with the existing game's UI and immersive modes. Test whether screen-space or in-world, sky-anchored Three.js fireworks better match the desired effect before implementing.
- Test night/day visibility, high refresh rates, resize, paused tabs, text readability, repeated launches, and performance. No audio choice or exact celebration timing has been confirmed.

## Confirmed launch location and height (December 31, 2026)

- User selected the in-game city block bounded by Montgomery Street, Sansome Street, California Street, and Pine Street as the launch area.
- Target roughly 200–400 feet (61–122 m) above the local ground, with higher bursts allowed as needed to reach or clear the nearby in-game skyscraper rooflines for a good view.
- Prefer world-space Three.js fireworks, with visible rocket trails, golden chrysanthemum-style radial bursts, multicolored displays and cascading golden sparks, using the four user-provided animated references as visual guidance only.
- Exact number of launch points, launch schedule, burst size, duration, and sound configuration remain open. Location and altitude are confirmed; implementation and deployment are not part of this documentation change.

## Initial implementation

- Runtime commit `07f45522019d41e28483c2f0118656fd1fa331c3`: world-space Three.js points with depth testing, rising rockets, gold chrysanthemum, multicolor and cascading bursts, and glowing 2027 formations in two perpendicular planes.
- The Fireworks 2027 menu button starts a provisional 35-second preview and can stop it. Nighttime only: explicit Night and actual night in Auto/Real Time; Day disables it and clears active particles. Timing/frequency beyond manual preview is not yet approved. No fireworks audio has been added.
- Five launch origins inside the chosen block, roof-aware origins and 200–400 ft general burst heights or higher for clearance/text, capped particle count and delta-time updates. Three targeted Node tests and both JS syntax checks passed locally; live visual/VR check remains pending.

## User revisions: continuous show and single south-looking greeting

- Keep a single north-facing text plane readable when the player looks south (east-west text, reversed X relative to the previous south-side view). Remove the second perpendicular 2027 formation.
- Four times the previous linear 2027 size, with the center 100 ft higher than the earlier lower text plane. Add `HAPPY NEW YEAR'S` above, preserving the enlarged 2027 size below.
- Continuous while started in nighttime, using the existing start/stop button. Greeting remains visible for three seconds, fades, then repeats after one second; decorative rockets use independent randomized 3–5 second launch intervals. Daylight immediately stops the show. No scheduled real-world midnight activation has been added.
- Four focused tests passed locally, including coordinates/height, night gate, continuous lifecycle, and header placement. Visual/VR verification remains pending.

## Second launch port

- User added the in-game block bounded by Grant Avenue, Kearny Street, Pine Street and Bush Street. Both blocks now have five roof-aware launch origins and independent continuously repeating 3–5 second randomized decorative launch intervals while the show is enabled at night.
- Retain the single large south-looking two-line greeting at the original Montgomery/Sansome block. The second port adds decorative fireworks, not a duplicate greeting, unless later requested.
- Four focused tests passed, including both simultaneous launch origins within their approved boundaries; deployment and visual/VR check remain pending.

## Bush Street enlargement and deployment checkpoint

- Verified previous two-port runtime LIVE on Render deployment `dep-dcrck4nnifrs73corvo0`, commit `aa3bd6c57f521606dcf5d713c9bc154969072f90`.
- User requested only the Pine–Bush–Grant–Kearny decorative fireworks launch twice as high and expand twice as large. The original Montgomery/Sansome port and large Happy New Year's / 2027 greeting remain unchanged. General Bush bursts now target about 400–800 ft (or roof-clearance adjusted); spark size and count unchanged. Five focused tests passed.

## Final height and brightness revision

- Supersedes the preliminary 2× Bush height: user selected **2.5× original height** (approximately 500–1,000 ft, with roof clearance) and **2× burst diameter** at the Pine/Bush/Grant/Kearny port only.
- Both ports' decorative bursts and trails use 2× emission brightness; greeting launch, text size, placement, and brightness remain unchanged. Five focused tests passed including brightness differentiation and height scaling.

## Temporary high-intensity decorative fireworks

- User confirmed only decorative bursts at both ports should be much more explosive and ten times brighter than the preceding setting. Burst emission now uses 20× original (10× the previous 2×), 3× spark density, 1.6× spark glow size, with bounded trail generation. No launch height, launch rate, burst diameter, greeting or sky artwork change. Brightness is an emission multiplier, not a guaranteed perceived lux value.
- The temporary show can be disabled by changing `NEW_YEAR_FIREWORKS_ENABLED` in `public/task-2027-fireworks.js`. Intensity, density and glow are individually editable. Existing moon/sun art has its separate `NEW_YEAR_ART_ENABLED` switch in `public/day-night-cycle.js`. No automatic removal time specified.
- Six focused regression tests and syntax check passed; visual/VR performance requires user validation.
