# Chinatown C.0.1 — Realistic daytime streets

Date: 2027-01-01
Status: Design reference only; implementation and deployment not authorized by this checkpoint.

## Objective
Bring Chinatown C.0.1 closer to photorealistic street-level graphics while preserving the existing city layout, building dimensions, street topology, gameplay, traffic, weather logic and avatar controls. Target smooth rendering at 60 FPS where hardware permits; this is a target, not a measured result.

## Visual specifications
- Buildings: physically based brick, concrete, glass and painted façades.
- Roads: detailed asphalt, subtle surface imperfections and realistic lane markings.
- Sidewalks: concrete textures, pavement joints and defined curbs.
- Sunlight: natural directional illumination and accurate building shadows in clear weather.
- Windows: environment reflections and realistic glass transparency.
- Vehicles: reflective bodywork, realistic tires and glass.
- Pedestrians: smooth 3D models with natural illumination.
- Atmosphere: clear blue skies and subtle distance haze.
- Performance: GPU instancing, compressed textures and distance-based level of detail.

## Visual reference subjects
The design discussion used four illustrative image-search subjects, not approved game assets:
1. Grant Avenue in sunny daytime, street-level architecture and Chinese lanterns.
2. Photorealistic daytime urban rendering with asphalt and sidewalks.
3. Stockton Street storefronts and pedestrians in daylight.
4. Grant Avenue at Bush Street, Dragon Gate, clear sunny day.

No specific image files are included in this checkpoint. Search subjects are directional inspiration only.

## Proposed rendering approach
- Introduce PBR materials incrementally: albedo, normal, roughness, metalness and ambient occlusion where appropriate.
- Use HDRI/environment lighting for metal and glass reflections.
- Profile the current renderer before introducing WebGPU; retain a WebGL2 fallback if a migration is pursued.
- Evaluate baked static lighting and cascaded directional shadows without breaking existing weather behavior.
- Use glTF/GLB models, appropriate geometry compression (Meshopt or Draco), KTX2/Basis textures, instancing, LOD, texture atlases and material sharing.
- Consider dynamic resolution scaling and restrained post-processing; prioritize stable frame times and visual clarity.
- Preserve current clear-weather-only sunlight glare/shadow behavior and avoid changes to existing game controls.

## Implementation gate
This is a documentation checkpoint, not a live graphics change. Before implementation, inspect the current engine and baseline frame times, then prepare a representative street preview and obtain approval for any rendering changes. Test desktop, mobile, VR and multiplayer compatibility as applicable. No production deployment requested.
