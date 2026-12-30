# Task 49 — City Bus (December 29, 2026)

Original standard-length red/silver city trolleybus based on the supplied exterior references, not an articulated bus. Approximate body size: 12.2 m length, 2.55 m width, 3.19 m roof shell, 4 m with stowed trolley poles. GLB is Y-up with front toward local -Z, ground-level origin. 44,004 triangles, 46 batched meshes, 59 nodes, 16 PBR materials, 1,535,700 bytes. Clear tinted glazing uses alpha BLEND at 0.22 opacity and actual window openings, with driver seat, passenger seating, aisle and handrails. Wheels, front/rear door assemblies, glazing and rooftop equipment are separate named groups. Original livery and a Chinatown destination sign are included. The doors/wheels are not animated yet, and passengers, routes, collision, gameplay and actual Three.js visual validation are not yet integrated.

- Standalone [GLB asset in Library](https://chatgpt.com/library?file_id=libfile_fde3_f-4406bdf4bed48191878c3b2d45caea34_4c159bf037288191b791603a81791dff&account_id=personal)
- [Rendered preview](https://chatgpt.com/library?file_id=libfile_fde3_f-ef54cb8f62ac8191b24ccd19383467e6_4c159bf037288191b791603a81791dff&account_id=personal)
- Reproducible source: `tools/build_task49_citybus.py`, run using Blender 4.3.2 in background mode (`blender -b --python tools/build_task49_citybus.py`); optional `CITYBUS_OUT` directory.
- GLB SHA-256: `a4c7eb31e47b457d8bf4496bebe40d059e22fd5856853e46da6b6c2cc8f918db`.

Validated GLB header, file length, mesh and material metadata, alpha blend glazing and named assembly hierarchy; rendered exterior visually inspected. No scene/gameplay changes and no deployment requested for this standalone modeling stage.
