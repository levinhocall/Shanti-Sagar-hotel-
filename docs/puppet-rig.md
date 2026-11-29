# Cinematic V5 restaurant host

The menu currently presents the supplied illustrated character in a dedicated rail. The repository contains no skinned restaurant host, professionally clothed character mesh, licensed character GLB, or motion clips. The public experience uses the expression portraits and the optional eye layers in `public/images/mascot/`. The local skeletal calibration view is labeled unskinned.

## Menu interaction

Hover, keyboard focus, or a pause in scrolling selects a visible dish. The controller reads the bounding rectangle of the actual dish and uses its upper edge as a target. The illustrated host turns toward it and acknowledges it with an expression. The menu highlights the selected dish and preserves ordinary activation. The six phases are IDLE, OBSERVING, ANTICIPATING, REACHING, PRESENTING and RETURNING. HOST_TIMING in `src/components/puppet/host-timing.ts` specifies dwell and phase durations. The portrait expresses the reaching phase with gaze and lean. It has no articulated arms.

The rail keeps the artwork within its own bounds. Touch uses the same viewport dwell cue without a WebGL context. Reduced motion retains an on-demand greeting. Scroll, filtering, dialog opening, loss of visibility and unmount cancel pending movement. The host loads facial variants on demand.

## Skeletal calibration

On localhost, open `/?puppet=rig-test` to exercise the technical armature. An orthographic camera maps actual DOM viewport coordinates into the arm's bend plane. A two-link shoulder and elbow solution preserves segment lengths and clamps unreachable targets. Wrist roll aligns the articulated fingers to the target. Before contact feedback, the renderer projects the index fingertip through the camera and checks its distance to the latest DOM bounds. No contact triggers a click or changes focus. The calibration renderer runs on demand and yields to active dialogs and the table viewer.

## Asset handoff

Supply a commercially cleared hospitality character with a neutral bind pose, a skinned upper body and hands, clothing, physically based materials and idle, presentation and return clips. The validator reports its expected bilateral joint chains. Eye joints are optional. Face names and all supplied clips are inventoried. Retarget the solver to the model's bind-space rotations, calibrate wrist twist and finger offsets, blend clips, check shoulder deformation, and test in the lighting and camera of the approved setting.

Run the following asset inventory before wiring a new model into the experience.

```sh
node scripts/validate-puppet-glb.mjs character.glb provenance.json
```

The optional sidecar records `author`, `source`, `license`, `rightsEvidence` and the exact file's `sha256`. Record the source or commission and the evidence of distribution rights in the asset manifest. The script checks a bound, weighted skin, named arm and finger chains, duplicate names, optional eyes and blend shapes. It inventories animation channels, texture formats and dimensions, materials and compression extensions. An incompatible skeleton or an invalid supplied provenance record sets a failing exit code. A human must review the license terms, deformation, realism and the render budget before shipping a model.
