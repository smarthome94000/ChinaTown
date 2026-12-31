# Task 2027 fireworks

**Project:** Chinatown C.0.1  
**Recorded:** December 31, 2026 (Pacific time)  
**Status:** Reference saved; pending implementation.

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
