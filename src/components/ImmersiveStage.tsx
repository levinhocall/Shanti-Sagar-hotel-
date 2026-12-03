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
    // Do not compete with the opening artwork. Warm up the shared renderer
    // only as a 3D scene approaches, including visits via deep links.
    const holder = Array.from(document.querySelectorAll('[data-immersive]'));
    let observer: IntersectionObserver | undefined;
    if ('IntersectionObserver' in window && holder.length) {
      observer = new IntersectionObserver(entries => {
        if (!entries.some(entry => entry.isIntersecting)) return;
        observer?.disconnect();
        start();
      }, { rootMargin: '350px 0px' });
      holder.forEach(stage => observer?.observe(stage));
    } else {
      start();
    }
    return () => { current = false; observer?.disconnect(); dispose?.(); };
  }, [quality]);
  return <div ref={host} className="immersive-world" aria-hidden="true" data-quality={quality}
    data-state={quality === 'fallback' ? 'fallback' : 'loading'} />;
}
