# Asset and dependency licenses

Food photos are downloaded from Unsplash and used as clearly labeled demo
photography under the Unsplash license: https://unsplash.com/license
They are not photographs of Shanti Sagar or confirmed restaurant menu items.

- Thali / sharing: https://images.unsplash.com/photo-1546833999-b9f581a1996d
- Idli / South Indian breakfast:
  https://images.unsplash.com/photo-1630383249896-424e482df921
- Paneer visual: https://images.unsplash.com/photo-1631452180519-c014fe946bc7
- Rice visual: https://images.unsplash.com/photo-1642821373181-696a54913e93

Images were resized locally into 480px and 900px variants. The source IDs remain
in `src/data/restaurantData.ts`. The id `dosa` is a retained asset identifier;
its actual photo shows idli and is labeled accordingly in the visible sample menu.

Manrope is distributed through Fontsource under the SIL Open Font License copied
to `public/licenses/Manrope-LICENSE.txt`. The unused Cormorant Garamond license
was moved to `archive/Cormorant-Garamond-LICENSE.txt` with its archived assets.
Font files are hosted locally.

The sculpture is original procedural geometry. No downloaded 3D model, paid UI
kit, or proprietary component is used. Three.js, React Three Fiber, Drei, Motion,
React, Vite, Tailwind, Embla and Lucide are free/open-source packages; package
license notices remain available in their installed distributions.


Cinematic V2 creates local WebP variants of the same licensed photos (480px and
900px), plus an 1800px hero source from the same Unsplash photo ID. No images
from the supplied reference video or MotionSites were copied into the project.

## V3 assets

The `thali-concept-*.webp` and `masala-dosa-concept*.webp` files were responsive
encodes of AI-generated images made for this demo. They are no longer referenced
by the current interface and now live under `archive/images/`; only deployed,
referenced assets remain in `public/images/`. The interface labels the food
imagery and the procedural 3D table as illustrative. The site uses the bundled
Manrope variable font under the existing SIL Open Font License. Phosphor icons
and the existing sample photography retain their respective licenses.

## Editorial update

- `public/images/editorial/masala-dosa-*.webp` derives from
  [Masala Dosa mit Sambar und Chutneys](https://commons.wikimedia.org/wiki/File:Masala_Dosa_mit_Sambar_und_Chutneys.jpg)
  by Wischmann.
- `public/images/editorial/vegetarian-thali-*.webp` derives from
  [Vegetarian Thali](https://commons.wikimedia.org/wiki/File:Vegetarian_Thali.jpg)
  by PrashuKalyan.

Both families were resized, lightly desaturated and converted to WebP, and layout can crop them. The derivatives are distributed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Public attribution is linked in the site footer.
