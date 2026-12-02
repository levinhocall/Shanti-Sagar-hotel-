# Cinematic V5 · The Art of Indian Dining

## Starting point

The feature branch was cut from remote main at `e5d0fdd5965b2491c9082725462fa6ebf32f2706`. The public Worker reported that SHA and `cinematic-v4` at the start of the audit. V4 already used a cream/brown editorial layer over several generations of CSS. The hero still featured a dosa, the plate story switched static chapters, and the table mixed photos with procedural food geometry. The explorer and the floating host competed for space on small screens. Some sample descriptions read as confirmed recipes.

V4's initial JS was 457 kB minified (148 kB gzip). Its approximately 834 kB of Three.js and Fiber code was already opt-in. The older 16-frame paneer sequence remains archived under public/images/v4; V4's refreshed page did not request it. The historic pinned mobile track had already been removed. The V5 sequences keep native document scroll and add no artificial travel. The V4 production build, ESLint and TypeScript checks passed on Node 24.22.3.

## Architecture

| Surface | Implementation |
| --- | --- |
| First screen | Vite generates a static version of the same React cover during the build. The browser can paint real text and the responsive hero photograph while loading the app. HTML also provides a sample menu, order link, landline and directions when scripting is disabled. |
| Thali | A generated vegetarian thali photograph leads both aspect ratios. An optional Three.js mesh projects it onto locally modelled depth for the tray, vessels, bread and rice. Perspective, material lighting and camera parallax provide a shallow relief. The image contains a single view. |
| Culinary sequence | Native scrolling drives a scoped GSAP/ScrollTrigger timeline. Masked bowls from an overhead concept artwork settle around the rice. Chapter buttons offer direct navigation. |
| Menu | Cuisine filters, an editorial index, rolling table and deep-linked native dialogs present the sample dishes. A detail hotspot and bounded zoom inspect photographs. Browser Back/Forward and focus restoration use the existing explorer history controller. |
| Dining table | A responsive atmospheric concept table photograph and an optional rotatable, physically based brassware study have separate controls and captions. Geometry is generated locally and renders on demand. |
| Character | The public menu has a single illustrated host with DOM-based selection, dwell timing, gaze and idle/return states. A localhost-only calibration rig exercises shoulder, elbow, wrist, fingers, reach and projection. A licensed skinned character and deformation calibration remain production dependencies. |
| Business | Click-to-call, maps, reviews and ordering use the original destinations. Street and phone evidence and the conflicting postal codes are recorded in the business audit. |
| Rendering | Devices with data saving, reduced motion or missing WebGL2 receive a photographic hero. Resource estimates, viewport and pointer capabilities select low, balanced and high tiers. Renderer creation and context-loss handling still guard actual GPU availability. Three.js and GSAP enter via dynamic imports. There is no page-wide smooth-scroll controller. |

The component UI continues to use React 18, TypeScript, Vite, Tailwind, Motion and the existing shadcn-compatible conveyor. GSAP and a locally served Cormorant Garamond variable font are the two new runtime dependencies. No production mesh downloads are required. Draco, KTX2 and postprocessing were omitted because the shipped scenes use procedural geometry, local WebP textures and lightweight lighting.

## Release checklist

- [x] Audit remote main and preserve the existing Worker and deployment configuration.
- [x] Establish a separate V4 checkout for baseline builds, browser checks and screenshots.
- [x] Implement the cover, art sequence, food inspector, dining scene, host fallback and visit experience.
- [x] Record imagery provenance and reviewed business information.
- [ ] Obtain production review and approval, merge the reviewed branch and verify the deployed main SHA with the public smoke script.

[Asset manifest](v5-assets.md) · [Business sources](v5-business-sources.md) · [Puppet asset handoff](puppet-rig.md) · [Screenshot evidence](v5-qa/screenshots/)
