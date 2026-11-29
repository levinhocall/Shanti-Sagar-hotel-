import { useEffect, useRef, useState } from 'react';
import { useInView, useMotionValue, useReducedMotion } from 'motion/react';
import type { Point } from '../puppet/puppet-rig';
import { MascotRenderer } from './MascotRenderer';
import { loadMascotPose } from './mascot-expressions';
import type { MascotExpression } from './mascot-expressions';
import './mascot.css';

export function InteractiveMascot({ expression, target }: { expression: MascotExpression; target: Point | null }) {
  const host = useRef<HTMLDivElement>(null);
  const timer = useRef(0);
  const greetingRequest = useRef(0);
  const visible = useInView(host);
  const reduced = useReducedMotion();
  const [greeting, setGreeting] = useState(false);
  const gazeX = useMotionValue(0);
  const gazeY = useMotionValue(0);
  const tilt = useMotionValue(0);
  useEffect(() => {
    const face = host.current;
    let x = 0;
    let y = 0;
    if (face && target && visible && !reduced) {
      const rect = face.getBoundingClientRect();
      const dx = target.x - rect.left - rect.width / 2;
      const dy = target.y - rect.top - rect.height * .4;
      const span = Math.max(rect.width, Math.hypot(dx, dy));
      x = dx / span;
      y = dy / span;
    }
    gazeX.set(x * 4);
    gazeY.set(y * 3);
    tilt.set(x * 3);
  }, [target, visible, reduced, gazeX, gazeY, tilt]);
  useEffect(() => () => {
    greetingRequest.current++;
    window.clearTimeout(timer.current);
  }, []);
  return <div ref={host} className="editorial-host">
    <MascotRenderer expression={greeting ? 'happy' : expression} visible={visible || greeting} gazeX={gazeX} gazeY={gazeY} tilt={tilt}
      onHello={() => {
        const request = ++greetingRequest.current;
        window.clearTimeout(timer.current);
        loadMascotPose('happy').then(loaded => {
          if (!loaded || request !== greetingRequest.current) return;
          setGreeting(true);
          timer.current = window.setTimeout(() => setGreeting(false), 1400);
        });
      }} />
  </div>;
}
