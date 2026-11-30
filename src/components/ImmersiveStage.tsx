import { useEffect, useRef } from 'react';
import { useRenderQuality } from '../hooks/use-render-quality';

/** The HTML edition paints before any renderer, model or studio code is requested. */
export function ImmersiveStage() {
  const host = useRef<HTMLDivElement>(null);
  const quality = useRenderQuality();
  useEffect(() => {
    const element = host.current;
    if (!element || quality === 'fallback') return;
    let current = true;
    let dispose: (() => void) | undefined;
    const start = () => {
      if (!current) return;
      void import('./immersive-world').then(({ mountImmersiveWorld }) => {
        if (current) dispose = mountImmersiveWorld(element, quality);
      }).catch(() => { if (current) element.dataset.state = 'fallback'; });
    };
    // Give the browser a paint for its LCP image and editorial cover first.
    const frame = requestAnimationFrame(() => { if (current) timer = window.setTimeout(start, 16); });
    let timer = 0;
    return () => { current = false; cancelAnimationFrame(frame); clearTimeout(timer); dispose?.(); };
  }, [quality]);
  return <div ref={host} className="immersive-world" aria-hidden="true" data-quality={quality}
    data-state={quality === 'fallback' ? 'fallback' : 'loading'} />;
}
