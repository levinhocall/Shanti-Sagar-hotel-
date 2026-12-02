import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { useDeviceProfile } from '../three/quality';

const Scene = lazy(() => import('./ThreeCanvas'));

class HeroBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? null : this.props.children; }
}

/**
 * Progressive enhancement for the hero. The photograph is the real LCP
 * element; the 3D thali only mounts on capable desktops after the page has
 * settled, and unmounts as soon as the hero leaves the viewport so the hero
 * never keeps a second WebGL context alive.
 */
export function HeroThali() {
  const host = useRef<HTMLDivElement>(null);
  const inView = useInView(host, { amount: .35 });
  const reduced = useReducedMotion();
  const device = useDeviceProfile();
  const [enabled, setEnabled] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!inView || !device.webgl || device.tier !== 'high' || device.saveData || reduced) {
      setEnabled(false);
      setReady(false);
      return;
    }
    const timer = window.setTimeout(() => setEnabled(true), 6000);
    return () => window.clearTimeout(timer);
  }, [inView, device.webgl, device.tier, device.saveData, reduced]);

  return (
    <div ref={host} className="hero-thali" data-ready={ready} aria-hidden="true">
      {enabled && (
        <HeroBoundary>
          <Suspense fallback={null}>
            <Scene
              presentation
              quality={device.tier}
              reduced={Boolean(reduced)}
              angle={0}
              light="golden"
              hotspot="paneer"
              onReady={() => setReady(true)}
            />
          </Suspense>
        </HeroBoundary>
      )}
    </div>
  );
}
