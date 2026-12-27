# Jedi Man · ChinaTown progress log

## December 27, 2026

1. Confirmed Jedi Man is a separate character from King. Earlier work was interrupted. No previous implementation was verified.
2. Saved the [full-body portrait](portrait.webp) and [Jedi Wanderer reference sheet](turnaround.webp). The project name remains Jedi Man.
3. Recorded the design. The sheet describes a calm former guardian in his late 40s, 188 cm (about 6 ft 2 in), 82 kg. He has tousled dark hair, a long black robe over a wrap tunic, a wide belt with a metal buckle, tall black boots and a blue lightsaber held low in his right hand. The portrait has subtle black edging and a clean hem. The sheet shows silver patterned trim and a distressed hem.

4. Walking only, with six frames per cycle. Keep hands, arms, saber, torso and robe stationary. Rejected an initial draft with a repeated leading foot.
5. Made the [multi-view sheet](views.webp) first. Checked all 18 cells, including overhead and underside. Angles are approximate and a few adjacent views are similar. Use the plain black robe and low blue blade.

6. Built [six leg poses](walk.gif) for each of eight viewing directions in public/walk/jedi.webp. Fixed arms and blue blade. The long coat obscures much of the stride from behind.
7. Added one independent Grant Ave walker in public/street-animation.js starting 18 m north of Bush on the west sidewalk, heading south. Height 1.88 m, speed 1.2 m/s. No King route changes.
8. Tested with the actual roster and route code and simulated rendering over 13,000 ticks. All 48 frame selections were reached and position stayed within bounds to floating point precision. Included Girl 3 hair correction for the requested combined release.

9. Render reported production deployment dep-dcopet4s728c739stes0 live on chinatown-94108 for b026917100994e95496e535e1952aa6df2ca8ae0 with both character changes. Main matched the release branch at verification.

## Resume here

Visual check in the live city near Grant and Bush remains outstanding. No further deployment needed for this note.
