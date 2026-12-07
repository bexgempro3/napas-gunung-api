# Style: Museum Pop-Up Cut-Paper Diorama (9:16)

## 1. Medium & Render Pipeline
- **Medium:** Hybrid 2.5D — Three.js WebGL2 physical cut-paper diorama cards with real cast shadows + transparent Canvas 2D overlay for vector drafting callouts, depth scales, and safe-zone kinetic captions.
- **Render Passes:** `WebGLRenderer` (`ACESFilmicToneMapping`, `exposure: 1.05`, `PCFSoftShadowMap` 2048px) -> HDR MSAA `WebGLRenderTarget` (`HalfFloatType`, `samples: 4`) -> `EffectComposer` (`RenderPass` -> selective `UnrealBloomPass` `threshold: 1.08, strength: 0.24, radius: 0.45` -> `OutputPass`) -> composite Canvas 2D HUD overlay.
- **Resolution & Frame Rate:** `720x1280` (9:16 portrait) @ `24 fps`.
- **Visual Craft Standard:** Every visual plane reads like hand-cut museum cotton card stock (`0.04–0.09m` thick) with crisp cream core-bevel edges, visible scored pop-up fold hinges, layered Z-plane cast shadows (`0.14–0.45m` separation), and rich procedural paper grain rather than flat digital vectors.

## 2. Color System
| Role | Hex | Usage & Coverage |
| :--- | :--- | :--- |
| Primary Background / Studio Parchment | `#EFE4D0` | Upper cyclorama & illuminated tabletop gradient (`#EFE4D0` -> `#D5C3A5`, ~35% frame coverage) |
| Deep Shadow / Subsurface Ink | `#181B22` | Deepest cutaway cavern, drafting desk vignette, and shadow anchor |
| Midtone / Basalt & Ocean Slate | `#2B3D4F` | Dense lower crust layers, deep ocean water cards, and cutaway frame edges |
| Hero Structure / Warm Ochre & Terracotta | `#C78A58` | Upper crust strata, mountain slopes, book boards, and tactile warm strata |
| Living Nature / Lush Foliage | `#4B7843` | Secondary verdant planes (`#4B7843` mid, `#7AA85B` sunlit terrace highlight) |
| Focal Accent / Radiant Core | `#FF571A` | Emissive subsurface glow (`#FF571A` -> `#FFBD4A` core) and diagram focal pulses |
| Water / Mineral Accent | `#3B8EA5` | Translucent surface sea strips (`#3B8EA5`) & pale cyan droplet accents (`#8AE0ED`) |
| Typography / Caption | `#FAF6EE` | Caption text on `#151820` (`alpha 0.86`) rounded pills; `#1E222B` ink for light-paper labels |

## 3. Surface, Material & Form Language
- **Geometry / Line Grammar:** Extruded `ExtrudeGeometry` cutout cards (`depth: 0.04–0.09m`, `bevelEnabled: true`, `bevelThickness: 0.008`, `bevelSize: 0.007`, `bevelSegments: 2`) with `#FAF3E5` matte paper-core edge material on extruded sides and textured watercolor/ink wash on front/back faces.
- **Surface Finish & Texture:** 512–1024px offscreen procedural `<canvas>` maps generated once at init (`map` cotton fiber + strata wash + subtle edge darkening; `roughnessMap` matte `0.78–0.94`; `bumpMap` cold-press rag tooth `bumpScale: 0.014`).
- **Scale & Detail Density:** Macro silhouette cards (strata, ocean, mountain ridges) stepped in `0.14–0.32m` Z-planes; mid-level hinged fold tabs, terraced contour strips, and cut-paper cloud billows; micro accents limited to subtle drafting ticks, paper fasteners, and ember/droplet chips.

## 4. Lighting, Value & Atmosphere
- **Key / Fill / Rim Setup:** Warm museum key `DirectionalLight` (`#FFF2DC`, intensity `2.2`, top-front-left `(-4.5, 8.5, 6.0)`) casting soft shadows across Z-planes; cool sky `HemisphereLight` (`#DCE8F2` / `#5A493A`, intensity `0.95`); crisp warm rim `DirectionalLight` (`#FFE0B2`, intensity `0.75`) to separate cut edges; dark cutaway interiors lit locally by warm point/emissive bounce (`> 1.0` for selective bloom).
- **Depth & Atmosphere:** Soft background `FogExp2` (`#E6D8C0`, density `0.022`) on wide outdoor frames, shifting smoothly to warm subterranean charcoal (`#1C191C`) inside deep cross-section shots so foreground magma/water mechanics pop cleanly.
- **Post-FX Restraint:** Bloom strictly capped to emissive regions (`threshold: 1.08, strength: 0.24`); zero full-screen grain noise overlays that inflate H.264 bitrate.

## 5. Camera & Composition Grammar
- **Lens / Framing Set:** Perspective camera (`38mm–52mm` equivalent FOV `36°–46°`) sized for `9:16` vertical depth: wide diorama reveals (`40mm`), vertical shaft crane pushes (`46mm`), and macro cutaway inserts (`52mm`).
- **Motion Feel:** Physical pop-up hinge kinematics (`easeOutBack` / damped spring settle over `0.45–0.7s`) combined with weighty tripod-smooth camera arcs and parallax tracks (`smoothstep` / cubic-bezier, zero linear robot starts).
- **Social Safe Zones (`720x1280`):** Keep hero diorama silhouettes and callouts inside `x: 36..585px`, `y: 190..850px` (clearing top platform header `<170px`, right social icon rail `>595px`, and bottom platform UI `>1015px`).

## 6. Typography & Subtitles
- **Fonts (Self-Hosted):** `Plus Jakarta Sans` (`Medium 500`, `Bold 700`, `ExtraBold 800`) for titles & captions; `JetBrains Mono` (`SemiBold 600`) for depth/temperature/rate indicators (`assets/fonts/`).
- **Title & Caption Layout:** Editorial pill captions (`max-width: 530px`, `2–6` words per cue synced to VTT) anchored centered-left at `y: 875..985px` (`x` centered around `330px` to clear right icon rail); chapter pills at `x: 42px, y: 182px`; title cards held cleanly `>= 3.0s`.

## 7. Acoustic Aesthetic
- **Spatial Character:** Intimate museum tabletop / warm study room (`room(size=0.32, mix=0.18, damp=0.55)`) for crisp paper-craft hinges and narration, opening into deeper subterranean chamber resonance (`size=0.58, mix=0.28, damp=0.72`) during mantle/eruption scenes.
- **Sonic Palette:** Crisp real CC0 foley (paper folds, stone rumble, boiling magma texture, light rain, valley birds) layered with physical-modeling `dsp.py` card snaps, resonant wood/ceramic ticks, and low sub-bass swells, continuously ducked (`amount=0.50`) under clear close-mic voiceover.
