# V5 asset manifest

All paths are relative to `public/` unless specified. Responsive variants share the provenance and terms of the listed source. Image dimensions in filenames describe export width, in pixels. Images represent culinary subjects. The concept dining room and table are original imagined settings.

| Asset family | Source / attribution | Licence or basis of use | Format and usage |
| --- | --- | --- | --- |
| images/v5/thali-cover-{800,1280,1536}, thali-mobile-{480,800} | OpenAI ImageGen, generated for this project, 29 Nov 2026. No external source URL. | Generated project output under the [OpenAI terms](https://openai.com/policies/terms-of-use/) | WebP. Desktop and mobile photographic cover and WebGL fallback. |
| images/v5/dining-surface.webp | OpenAI ImageGen, generated for this project. No external source URL. | Generated project output under the [OpenAI terms](https://openai.com/policies/terms-of-use/) | 960 × 640 WebP, 1536 × 1024 source PNG. Imagined walnut table and maroon runner behind immersive objects. |
| images/v5/dining-table-{600,960,1440} | OpenAI ImageGen, generated for this project, 29 Nov 2026. No external source URL. | Generated project output under the [OpenAI terms](https://openai.com/policies/terms-of-use/) | WebP. Imagined dining still life. |
| images/editorial/masala-dosa-* | Wischmann, [Masala Dosa mit Sambar und Chutneys](https://commons.wikimedia.org/wiki/File:Masala_Dosa_mit_Sambar_und_Chutneys.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), retained for all derivatives | Resized, slightly desaturated WebP. Dish index, inspection and thumbnails. |
| images/editorial/vegetarian-thali-* | PrashuKalyan, [Vegetarian Thali](https://commons.wikimedia.org/wiki/File:Vegetarian_Thali.jpg) | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/), retained for all derivatives | Resized, slightly desaturated WebP. Story and sample thali. |
| images/feast* | Unsplash, [photo-1546833999-b9f581a1996d](https://images.unsplash.com/photo-1546833999-b9f581a1996d) | [Unsplash License](https://unsplash.com/license) | Responsive WebP photographs. Gallery and related views. |
| images/dosa* (idli photograph) | Unsplash, [photo-1630383249896-424e482df921](https://images.unsplash.com/photo-1630383249896-424e482df921) | [Unsplash License](https://unsplash.com/license) | Responsive WebP. Idli sample and gallery. |
| images/paneer* | Unsplash, [photo-1631452180519-c014fe946bc7](https://images.unsplash.com/photo-1631452180519-c014fe946bc7) | [Unsplash License](https://unsplash.com/license) | Responsive WebP. Paneer sample and gallery. |
| images/biryani* | Unsplash, [photo-1642821373181-696a54913e93](https://images.unsplash.com/photo-1642821373181-696a54913e93) | [Unsplash License](https://unsplash.com/license) | Responsive WebP. Rice sample and gallery. |
| images/v4/* and earlier concept imagery | Generated for earlier editions of this repository, [original inventory](v4-food-assets.md) | Existing project concept art | WebP. Overhead plate layers and selected detail/gallery views. Legacy frame sequence is unused. |
| Original immersive thali, dining objects and lotus mark | Authored for this project, [scene notes](IMMERSIVE-3D.md) | Project-authored geometry and line art | Three.js meshes, SVG and favicon. The food is a procedural interpretation with representative material crops. |
| models/serving-spoon.glb | Project-authored [Blender source](../scripts/art/serving-spoon.py) | Original geometry, generated locally | Meshopt-compressed glTF binary. Serving utensil in the immersive scene. |
| models/brass-grain.ktx2 | Project-authored [roughness texture generator](../scripts/art/brass-grain.py) | Original generated texture, 128 × 128 px source and 128 × 128 px KTX2 base level | Linear, mipmapped Basis texture for the spoon's brushed finish. |
| Cormorant Garamond and Manrope | [Cormorant Garamond](https://fontsource.org/fonts/cormorant-garamond), [Manrope](https://fontsource.org/fonts/manrope) | SIL Open Font License, bundled under licenses/ | Latin variable WOFF2, local editorial headings and interface. |
| Interface icons | [Phosphor](https://phosphoricons.com/) and [Lucide](https://lucide.dev/license) | MIT and ISC respectively | SVG components from the installed packages. |

## Original dimensions and restaurant approval

Dimensions below describe the original source when available. Pixel measurements of earlier derivatives are identified separately. A source licence and approval to present an image as a photograph of this restaurant are separate records. For every family below, the restaurant owner’s approval is **unconfirmed**. The images are published as illustrative assets for an independent concept.

| Family | Original dimensions (width × height, px) | Attribution or measurement record |
| --- | --- | --- |
| V5 thali cover | 1536 × 1024 | Measured project-generated PNG, exported to the desktop and mobile WebP crops above. |
| V5 dining table | 1536 × 1024 | Measured project-generated PNG. The depicted room and dishes are a concept. |
| Editorial masala dosa | 1599 × 1200 | Original JPEG by Wischmann, documented in the linked Commons file history. |
| Editorial vegetarian thali | 2854 × 2592 | Original JPEG by PrashuKalyan, documented in the linked Commons file history. |
| Unsplash sharing thali | 6000 × 4000 | Creator name unavailable in the source metadata reviewed. Source photo ID is retained above. [Original metadata](https://images.unsplash.com/photo-1546833999-b9f581a1996d?fm=json) |
| Unsplash idli | 4412 × 2612 | Original metadata credits Prabhakaran Sambandam. [Original metadata](https://images.unsplash.com/photo-1630383249896-424e482df921?fm=json) |
| Unsplash paneer | 3648 × 5472 | Creator name unavailable in the source metadata reviewed. Source photo ID is retained above. [Original metadata](https://images.unsplash.com/photo-1631452180519-c014fe946bc7?fm=json) |
| Unsplash biryani | 6720 × 4480 | Original metadata credits Anil Sharma. [Original metadata](https://images.unsplash.com/photo-1642821373181-696a54913e93?fm=json) |
| Inherited concept food art | Original generation dimensions unavailable | Largest retained thali concept export is 1440 × 1080. Dosa concept export is 900 × 675. V4 exports range from 256 × 256 material crops to the 1600 × 900 paneer cover. [V4 export inventory](v4-food-assets.md) |
| Geometry, vector marks, variable fonts and interface icons | Resolution independent | Kept in vector, outline or geometric form. Attribution and software licences are listed above. |

[Source review and owner-asset intake status](v5-business-sources.md)
