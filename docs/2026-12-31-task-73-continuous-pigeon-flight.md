# Task 73 — Continuous pigeon flight and landing flutter

The user supplied `freesound_community-pigeons-flying-6351 (1).mp3` as the flight reference and requested smooth beginnings and endings, continuous flight sound while disturbed, and a landing sound when leaving the pigeon's stationary location.

- Applied to all 40 pigeons across both existing parks using shared movement and audio modules. Player proximity under 2.6 m now sustains flight indefinitely instead of forcing landing after 5.4 s. Departure lets the bird descend continuously over up to 1.5 s and return to its original stationary area; existing 2.5 s cooldown retained.
- Flight bed: mono 24 kHz, 4.586 s, 0.75 s equal-power splice, about -22.4 dBFS RMS and -4.4 dBFS peak after MP3 decoding. Voice gains fade in and out; loop starts at randomized phase with mild rate variation. Existing positional pan, 20 m range and two-voice cap retained for performance. All birds are eligible, closest audible airborne birds prioritized when channels are available.
- Landing flutter: one-second edited excerpt from the same user reference, smooth 70 ms start / 300 ms end, approximately -25.3 dBFS RMS. A single cue is queued at touchdown, with a quick smooth handoff from the ending flight loop; not a separate recorded footfall. Grounded coo asset and timing retained.
- Rain/night hides and silences wildlife as before; hidden page and sound toggle remain respected. Existing city ambience, vehicles, rain and other game systems unchanged.
- Reproducible editing: `tools/prepare-pigeon-flight.py`. New outputs in `public/assets/sound/wildlife/`. The existing original reference assets remain intact.
- Test by standing on a pigeon's home location for at least 60 seconds, moving away but remaining within 20 m to hear the descent and landing flutter, and checking both parks, sound mute, night and rain. Human listening acceptance pending.
