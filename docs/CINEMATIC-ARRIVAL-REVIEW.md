# Shanti Sagar cinematic arrival | private review

The private approval version was based on the existing site at `b7c3bc61377268b915d0224d5b3b4d5749139bde`. The final integration is described below. Existing business links, Cloudflare configuration, and production headers are preserved.

## Motion system

- `src/arrival/ArrivalFilm.tsx` is a property-agnostic, typed React component. It takes a single original image or poster. A crop parameter is available for private reference screenshots; use full uncropped source assets in production.
- Native scroll calculates a reversible, eased path through three camera poses: macro detail, lateral angle, and establishing wide. A single requestAnimationFrame handles passive scroll events. The monitor stays pinned only during this short chapter. Desktop uses 242svh; phones use 190svh and a smaller horizontal move.
- Typography arrives in the wide shot instead of competing with the opening image. No artificial loading percentages, autoplay sound, dependencies, or scroll interpolation. The initial loading signal reflects whether the actual poster has loaded.
- Skip intro, reduced motion, data saver when supported, and broken-image recovery expose the final headline immediately without a pinned track. Brand, buttons, and core content remain semantic HTML.
- The preview gallery evaluated filters, touch controls, arrow keys, Escape and focus restoration. The public implementation uses the existing native lightbox rather than duplicating it.

## Asset inventory and next production shoots

| Asset | Available for private review | Production input |
|---|---|---|
| Arrival film and background loop | 10-second automotive motion reference; amber arch photo screenshot | Rights-cleared footage of the exact property: 4K establishing exterior, detail on sign/door/arch, lateral tracking shot, steady wide exit; include portrait-safe take. |
| Entrance still and scroll poster | User-supplied architectural mood image; copyright/identity not verified | Capture real daylight and dusk stills. Export AVIF/WebP at 480, 800, 1280 and 1920 widths, preserve texture, and record positions for landscape/portrait crops. |
| Editorial hotel look | Eleven Mirrors screenshot used as typography/framing reference only | Do not reproduce its brand, photograph, or copy. Source an approved Shanti Sagar wordmark, logo and style rules. |
| Rooms and interiors | User-supplied bedroom mood screenshot, not a verified room | For each verified category: 24–35 mm doorway and window shots, backlit detail, bathroom/accessibility detail, and signed usage clearance. No simulated or AI room imagery as inventory. |
| Dining and food | User-supplied plating mood screenshot plus existing illustrative Vite WebP photography and food textures (see existing license manifests) | Confirm menu first; capture the actual dishes, preparation details, and venue interior. Use truthful descriptive alt text and obtain permission from identifiable subjects. |
| Ambience / architectural texture | Existing concept lighting and procedural 3D props; no verified property textures | Record local materials and ambient light at consistent white balance. Optional consented location sound, never autoplayed. |
| Gallery and closing | Reusable gallery UI; no genuine accommodation gallery in repo | Export signed-off property photographs, separate mobile cuts and MP4/WebM derivatives. Add captions/transcripts where needed. |

Private review references are not committed, deployed or represented as images of the business. Preserve originals and a record of photographer, subject consent, rights holder, usage, and whether an image shows the actual property.

## Launch gates

The GitHub repo at the reviewed base presents Shanti Sagar Pure Veg, Camp Road, Ulhasnagar. It is a static frontend with no approved lodging inventory, booking or payment service, backend, or database. Do not switch it to a different property or add Hotel structured data/SEO claims unless the business identity is confirmed. An accommodation launch requires a canonical property URL, owner-approved media/contact details and the existing booking provider or signed-off rates and reservation procedure. A restaurant release retains only verified restaurant services.

Before any production release, verify remote CI, actual Cloudflare preview response and headers, smoke test the exact commit, confirm rollout/rollback using the pre-release Cloudflare deployment ID or revert the release commit, then verify the live revision. Do not turn a failed or inaccessible check into a pass.

## Production adaptation

The approved motion and typography are integrated into the existing
Shanti Sagar Pure Veg site. The hero uses original AI concept artwork of a
fictional courtyard, with a visible label and two local WebP variants
(864 and 1536 wide). The private reference screenshots and video remain
private. The production gallery implements filters in the existing URL-linked
viewer, preserving legacy links and keyboard navigation. The existing 3D
dining scene loads as the visitor approaches it, after the opening.
