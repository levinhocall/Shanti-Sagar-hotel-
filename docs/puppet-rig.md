# Restaurant host calibration

The repository audit found no chef GLB, glTF, FBX, Blender source, character animation clips, or accompanying commercial character license. The public site ships the menu without a host. The former portrait assets and avatar controls have been removed. The development rig uses original procedural Three.js bones and guides.

## Interaction and alignment

Open `/?puppet=rig-test` on localhost to inspect the labeled skeleton. The route owns one calibration stage and suppresses the shared restaurant renderer. Public hosts ignore the query. Reduced motion and unavailable WebGL display a textual calibration status.

| State | Behavior |
| --- | --- |
| IDLE | Rest with a gentle breathing cycle sampled at 8 Hz. |
| OBSERVING | Turn the gaze toward the dish selected by pointer, touch, focus or viewport dwell. |
| TRACKING | Move the body nearer the target and follow the current DOM position. |
| ANTICIPATING | Lift the hand during the remainder of the configurable 650 ms dwell. |
| REACHING | Extend the index finger along an eased arc, with shoulder, elbow, wrist and finger articulation. |
| PRESENTING | Hold the pose. Highlight a dish only after the projected fingertip reaches its visible bounds within four CSS pixels. |
| RETURNING | Blend the arms, head and gaze back to rest. |

The director measures the selected button, intersects it with the viewport, sticky header and its clipping ancestors, and maps the resulting contact point through an orthographic camera. It chooses the arm on the target side, clamps the body away from screen edges and preserves segment lengths outside the reachable envelope. Horizontal carousel motion and vertical scrolling release the current reach. When scrolling settles, the director prioritizes the focused visible dish and then chooses the visible target closest to the viewport center. It preserves native activation, keyboard focus and touch scrolling. Opening a modal hides and pauses the rig. Unmounting removes all observers, listeners, timers and target highlights.

`src/components/puppet/host-timing.ts` specifies observation, tracking, dwell, reach, presentation, return and scroll-settle durations. Integrated pose testing covers DOM targeting, native activation, interrupted gestures and the projected index endpoint.

## Asset handoff

Supply a commercially cleared hospitality character with a neutral bind pose, a skinned upper body and hands, clothing, physically based materials and idle, presentation and return clips. The validator reports its expected bilateral joint chains. Eye joints are optional. Face names and all supplied clips are inventoried. Retarget the solver to the model's bind-space rotations, calibrate wrist twist and finger offsets, blend clips, check shoulder deformation, and test in the lighting and camera of the approved setting.

Run the following asset inventory before wiring a new model into the experience.

```sh
node scripts/validate-puppet-glb.mjs character.glb provenance.json
```

The optional sidecar records `author`, `source`, `license`, `rightsEvidence` and the exact file's `sha256`. Record the source or commission and the evidence of distribution rights in the asset manifest. The script checks a bound, weighted skin, named arm and finger chains, duplicate names, optional eyes and blend shapes. It inventories animation channels, texture formats and dimensions, materials and compression extensions. An incompatible skeleton or an invalid supplied provenance record sets a failing exit code. A human must review the license terms, deformation, realism and the render budget before shipping a model.
