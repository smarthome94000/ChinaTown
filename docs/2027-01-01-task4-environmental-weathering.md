# Task 4 — Environmental Weathering (phase 1)
Started January 1, 2027. Integrates with Project 71; existing Tasks 5–8 remain paused.
- Shared snow/wetness uniforms; snow accumulates over tens of seconds and melts slowly. Wetness gradually rises and dries.
- Shader-only road, sidewalk, painted road markings, and pavilion roof pass; unchanged road wetness controller.
- Static 512×512 shelter mask from broad city batch footprints plus the pavilion eaves. It is an approximate ground mask, not per-triangle rooftop occlusion. Ground effects are also height-limited to avoid weathering shared-color building details. Vehicle, character, chess, and dedicated interior materials are intentionally not registered.
- No extra scene meshes or draw calls for surface weathering. No runtime defines or recompiles during weather transitions. Existing weather particles and atmospheric behavior remain independent.
- Next phases: additional roofs and park ground, exact shelter depth/geometry, puddles with reflected lighting, footprints/tire tracks, moss/rust, desktop and headset visual/performance verification.
