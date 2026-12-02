# Shared-canvas rendering check

Chromium with software WebGL rendered the hero, plate, menu and dining surfaces in a single canvas. Instrumentation from the completed render pass recorded 62,912 triangles and 33 draw calls on the desktop hero, 58,136 triangles on the mobile hero and 82,408 triangles and 42 draw calls on the dining stage. The dining scene resumed drawing after forced WebGL context loss and restoration. Reduced motion produced zero rendering canvases. These counts describe the visible scene and the software renderer; frame rate and physical-device performance require separate measurements.

[Desktop hero](desktop.webp) · [Mobile hero](mobile.webp) · [Assembly](plate.webp) · [Menu](menu.webp) · [Dining](dining.webp)
