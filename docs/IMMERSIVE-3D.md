# Immersive Indian dining preview

The integration starts from the Cinematic V5 feature work and was checked against main at e5d0fdd5965b2491c9082725462fa6ebf32f2706. The existing Worker serves the same Vite static output. The production marker for this edition is `immersive-3d`.

## Art, scene and interaction

One progressive WebGL renderer follows the hero, plate story, signature menu and dining table. Each HTML section supplies its viewport to the renderer. The actual three-dimensional objects include the tray, individual serving bowls, food portions and utensils. Scroll progress controls the reversible assembly. Selection and pointer/touch coordinates direct the scene. HTML prices, recipes and allergy guarantees are excluded until confirmed by the business.

The plated food is an original procedural interpretation using representative texture crops. It is not a scan of the restaurant's food. The atmospheric setting is also a concept. The chef calibration view is a local development tool. A commercially licensed, skinned chef with compatible hand joints, professional costume, facial controls, motion and documented distribution rights is needed for the production character.

## Blender and compressed assets

The service spoon uses a concave bowl, turned lip, tapered shank and scalloped finial. Its Blender source generates a GLB in the glTF coordinate system. The shipped asset uses EXT_meshopt_compression. Its linear roughness map uses a Basis-compressed KTX2 mip chain. Three.js selects the GPU format supported by the device. Both assets are original to this project. No owner-provided asset was used for either.

To reproduce with Blender 4.3, gltfpack 1.3 and Basis Universal 1.15:

```sh
blender -b -P scripts/art/serving-spoon.py -- /tmp/serving-spoon.glb
gltfpack -i /tmp/serving-spoon.glb -o public/models/serving-spoon.glb -cc -ce ext
python scripts/art/brass-grain.py
basisu -ktx2 -linear -mipmap -file /tmp/brass-grain.png -output_file public/models/brass-grain.ktx2
```

The compressed assets are retained as source references but are not loaded by the public scene. A procedural brass spoon replaces them at runtime so the production Content Security Policy needs no eval or third-party scripts. Google Maps opens as an external link.

The roughness source is 128 × 128 pixels. The original and released serving spoon are geometry assets. Blender source, textures and production licence records for third-party character art belong in the documented character intake process.

[Baseline and screenshot comparison](v5-qa/) · [Business sources](v5-business-sources.md) · [Base asset manifest](v5-assets.md) · [Character handoff](puppet-rig.md)
