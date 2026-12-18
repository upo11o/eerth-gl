# eerth-gl

Tiny, dependency-free, fully tree-shakeable TS wrapper over WebGL2 plus graphics/math utilities. Goal: zero overhead, full control — thin functions over raw `gl` calls, no classes, no hidden state, no scene graph.

Consumed as TS source (no build step) by sibling projects via tsconfig `paths`: `eerth-gl` → `lib/`, `eerth-gl/*` → `lib/*`. Main consumer: `../expi` (graphics experiments).

## Commands
- `bun dev` — dev server for `examples/`
- `bun tsc` — typecheck

## Code style
- snake_case for everything; types are `Snake_Pascal` (`Render_Target`, `Vertex_Data`)
- no semicolons, 2-space indent, double quotes
- no comments unless explaining a non-obvious WHY
- explicit return types on exported functions
- plain data objects + free functions: `new_x(...)` creates, `x_verb(...)` operates (`new_camera`, `camera_update_mat`)
- functions taking a GL context get it as the first arg (`gl: WebGL2RenderingContext`)
- no runtime dependencies; everything must stay tree-shakeable (no side effects at module top level)

## Math conventions
- vectors/matrices/quats are `Float32Array` (`new_vec3`, `new_mat4`, ...); `*_from_buffer` makes a view into a shared `ArrayBuffer`
- ops mutate in place: `vec3_add(a, b, t = a)` writes into `t`, which defaults to the first arg
- `mat4` is standard column-major
- `mat3x4t` is the transposed compact 3x4 layout meant for `in mat3x4` instance attributes; use `transpose(m)` in GLSL (see header comment in `lib/mat3x4.ts`)
- `math.ts` re-exports aliased `Math` fns (`sin`, `sqrt`, `PI`, `TAU`, ...) plus helpers (`clamp`, `fract`, `mod`, `rnd`, ...) — import those instead of using `Math.*`

## Layout (`lib/`)
Entry `eerth-gl` (`lib/index.ts`) re-exports:
- `gl` — core: `new_material` (program + reflected attributes/uniforms), `bind_vertex_data` (VAO/VBO from material attribute pointers, instancing via divisor), UBOs, textures (`new_texstore`, `upload_texture`), render targets (single / feedback ping-pong / MRT), `bind_canvas_target`
- `quad`, `texture-view`, `axis` — fullscreen quad, debug texture viewer, axis gizmo
- `geometry` — procedural meshes (sphere, tube, cone, icosahedron, ...), normals, winding helpers
- `gltf` — `load_glTF` / `load_glb` into `Mesh_Data`
- `camera`, `camera-orbit-control`, `camera-fly-control`, `model-orbit-control`, `spherical`
- `vec`, `mat3`, `mat3x4`, `mat4`, `quat`, `math`, `ease`, `animate`
- `blue-noise` (poisson disk), `uniform-grid-2d`, `uniform-grid-3d` (spatial hashing)
- `types` — `TypedArray`, `NumberArray`

Sub-entries (not re-exported from the root):
- `eerth-gl/helpers` — `debounce`/`throttle`, `new_worker`, binary `stream` reader, float/bit conversions, `new_logger`, `noop`
- `eerth-gl/postprocess` — `new_*_pass` / `apply_*_pass`: blur, contrast, edge, normal
- `eerth-gl/ui` — `h` DOM helper with mount hooks, on-screen `print`er + fps meter, `loader`, `ui_pool`, `qweasd` keyboard input
- `eerth-gl/gs` — Gaussian splatting `.ply` loading, parsing, decompression and depth sorting (worker-based)

`examples/` — standalone demos (e.g. `3dgs`), not part of the lib.

## Where code belongs
Generic, reusable graphics/math code goes here. Experiment-specific code stays in the consumer project. When something added in `expi` turns out to be reusable, it gets promoted into this lib.
