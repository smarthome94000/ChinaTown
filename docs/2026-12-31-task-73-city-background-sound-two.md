# Task 73 — City Background Sound 2: streets and crossings

The user requested an alternate background option with its own button, preserving the existing nine-area Sound 1. The final layout supersedes the initial three-slice suggestion: all named streets have a stable assigned ambience; at crossings randomly choose one of the two intersecting streets once, then follow the actual street traveled. The user clarified that 80%/85% mean **volume only**, never playback speed or pitch. Minimize human words/conversations and smooth all loops and transitions.

## Sound references and processing
- User-provided: `baranova_n-city-birds-444667.mp3`, `freesound_community-city-traffic-outdoor-6414.mp3`, `freesound_community-city-street-downtown-52115.mp3`.
- Original inputs remain unchanged. Prepared three stereo MP3 beds (~31.7, 34.5, 34.5 seconds); 1.5-second equal-power wrap splices. A conservative WebRTC voice-activity detector selects quieter speech-likelihood sections and applies smoothed attenuation to mid/center speech frequencies (250–3800 Hz) while preserving stereo sides. Birds/traffic may trigger false positives; this is a reduction, not guaranteed speech removal. Listening acceptance remains pending.
- Approximate decoded RMS: birds -27.4 dBFS, traffic -22.4 dBFS, downtown -24.4 dBFS. These deliberately different base levels create quieter and noisier streets. Two runtime variants per bed at 0.80 or 0.85 of the normal ambience gain; playback rate always 1. Six variants total, not six separately stored MP3s.
- Variant 1/2 = birds 80/85%; 3/4 = traffic 80/85%; 5/6 = downtown 80/85%.
- Reproducible audio prep: `tools/prepare-city-ambience-two.py` (NumPy, SciPy, FFmpeg, webrtcvad-wheels). Runtime assets `public/assets/sound/ambience-two/`.

## Street routing
Fixed balanced shuffle; three streets per variant. All 7 north–south and 11 east–west names from existing layout; no roadway geometry changes.

| North–south | Variant |
|---|---:|
| Mason | 4 |
| Powell | 5 |
| Stockton | 6 |
| Grant | 3 |
| Kearny | 5 |
| Montgomery | 1 |
| Sansome | 2 |

| East–west | Variant |
|---|---:|
| Sutter | 5 |
| Bush | 1 |
| Pine | 6 |
| California | 1 |
| Sacramento | 4 |
| Clay | 2 |
| Washington | 6 |
| Jackson | 4 |
| Pacific | 3 |
| Broadway | 2 |
| Vallejo | 3 |

A crossing is the 15 m neighborhood of both road centerlines including sidewalks. Select one of the two streets randomly on entry; retain it until exiting, then follow whichever street is closest. A 2 m deadband avoids unstable switching in blocks. Sound Two fades over the existing 0.22-second gain time constant; released sources stop after 1.5 seconds. All 77 intersections (both random possibilities and both exit directions) are unit tested.

Controls: City background sound 1 and 2 buttons. Sound 1 default on unless previously muted; Sound 2 default off; turning one on turns the other off with a smooth handover, and both can be off. Independent persisted selection. Sound 2 audio only loads after activation and audio gesture. Existing rain, vehicle, pigeon and nine-zone Sound 1 audio assets, routing and mix unchanged.
