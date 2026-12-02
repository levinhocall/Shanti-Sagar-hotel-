# 3D architecture

## Goals

- Keep the restaurant identity and the existing food photography.
- Make 3D a progressive enhancement, never the only way to use the site.
- Centralise scene code so the hero, table and host do not duplicate geometry
  or quality logic.
- Never claim a downloaded model or photorealistic character that does not
  exist in the repository.

## Modules

| Module | Responsibility |
| --- | --- |
| `src/three/quality.ts` | Detects WebGL, coarse pointer, memory, cores, reduced motion, Save-Data and URL overrides. Exposes `useDeviceProfile()`. |
| `src/three/ThaliScene.tsx` | Shared thali geometry, textures, lighting, steam, drag rotation, readiness and context-loss handling. Must be rendered inside a `<Canvas>`. |
| `src/components/ThreeCanvas.tsx` | Lazy-loaded canvas wrapper with DPR, shadows, antialiasing and pointer rotation. |
| `src/components/HeroThali.tsx` | High-tier desktop-only decorative hero layer. Mounts after 6 s, unmounts out of view. |
| `src/components/TableExperience.tsx` | Integrates the table scene inline; keeps the photograph as fallback and manual option. |
| `src/components/chef/ChefStage.tsx` | Procedural 3D host built from primitives, with eye tracking and arm gestures. |
| `src/components/chef/ChefHost.tsx` | Explicit character state machine and 2D/3D fallback selection. |

## Quality tiers

| Tier | Detection | DPR | Shadows | Steam | Auto table |
| --- | --- | --- | --- | --- | --- |
| `high` | Desktop, WebGL, ≥ 8 GB memory and ≥ 8 cores | 1–1.75 | Yes | Yes | Yes |
| `balanced` | Other desktop WebGL devices | 1–1.4 | Yes | Yes | Yes |
| `low` | Coarse pointer, ≤ 4 GB, ≤ 4 cores, Save-Data or no WebGL | 1 | No | No | Manual only |

`?quality=high|balanced|low` forces a tier for visual QA.
`?force3d=1` lets automated browsers opt into WebGL; by default automated
browsers exercise the accessible fallback.

Reduced motion disables auto-rotation, camera parallax, steam and the automatic
3D upgrades. The visitor can still choose the 3D table manually.

## Lifecycle

1. The photograph renders first and remains the LCP element.
2. `useDeviceProfile()` runs after mount, so server-rendered markup and the
   initial paint do not depend on WebGL.
3. The table scene mounts lazily when its section is in view, the tier is not
   `low`, and the visitor has not requested reduced motion or Save-Data.
4. `Readiness` checks for a lost context and for at least one rendered triangle.
   A failure shows a status message and leaves the photograph usable.
5. The hero scene unmounts when the hero leaves the viewport. The host unmounts
   when its wing is out of view. The table canvas stays mounted after its first
   activation, but uses `frameloop="demand"`, so it renders only on interaction
   or state change. Low-tier phones never mount the 3D table automatically.

## Character status

The chef host is an **original, stylised procedural character**. It is assembled
from spheres, capsules, cylinders and torus geometry. It has a small state
machine (`idle → observing → tracking → anticipating → reaching → presenting →
returning`) driven by the existing dish cue. It is not a rigged GLB model and
is not presented as photorealistic.

If a future production asset is supplied:

1. Add the GLB and its licence to `public/models/`.
2. Load it through `useGLTF` inside `ChefStage`.
3. Keep the procedural fallback for low-tier devices and context loss.
4. Update `docs/ASSET-LICENSES.md` and this document before claiming it.

## Performance notes

- Three.js, React Three Fiber and the scene modules are split into separate
  chunks and loaded only when a scene mounts.
- `frameloop` is `demand` for the interactive table and `always` only for the
  decorative hero presentation.
- The 3D canvas is `aria-hidden`; equivalent text and controls are available in
  the DOM.
- The scene never blocks the menu, gallery, directions or contact actions.
