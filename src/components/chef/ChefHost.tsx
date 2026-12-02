import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useInView, useReducedMotion } from 'motion/react';
import { useDeviceProfile } from '../../three/quality';
import { InteractiveMascot } from '../mascot/InteractiveMascot';
import type { MascotExpression } from '../mascot/mascot-expressions';
import type { DishCue } from '../mascot/use-mascot-controller';
import type { ChefState } from './ChefStage';

const Stage = lazy(() => import('./ChefStage'));

class ChefBoundary extends Component<{ onFailure: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

/**
 * Explicit character state machine. DOM cues (hover, focus, touch selection)
 * become character intents; the 3D stage only reads the resulting state.
 */
export function useChefState(cue: DishCue): ChefState {
  const [state, setState] = useState<ChefState>('idle');
  useEffect(() => {
    const timers: number[] = [];
    if (cue.phase === 'notice') {
      setState('observing');
      timers.push(window.setTimeout(() => setState('tracking'), 280));
    } else if (cue.phase === 'react') {
      setState('anticipating');
      timers.push(window.setTimeout(() => setState('reaching'), 260));
      timers.push(window.setTimeout(() => setState('presenting'), 700));
      timers.push(window.setTimeout(() => setState('returning'), 2800));
      timers.push(window.setTimeout(() => setState('idle'), 3400));
    } else {
      setState('idle');
    }
    return () => timers.forEach(timer => window.clearTimeout(timer));
  }, [cue.phase, cue.id]);
  return state;
}

type Props = {
  cue: DishCue;
  expression: MascotExpression;
};

export function ChefHost({ cue, expression }: Props) {
  const device = useDeviceProfile();
  const reduced = useReducedMotion();
  const host = useRef<HTMLDivElement>(null);
  const inView = useInView(host, { amount: .15 });
  const [failed, setFailed] = useState(false);
  const [greeting, setGreeting] = useState(false);
  const greetTimer = useRef(0);
  const state = useChefState(cue);
  const use3d = device.webgl && device.tier !== 'low' && !reduced && !failed && inView;

  useEffect(() => () => window.clearTimeout(greetTimer.current), []);

  return (
    <div ref={host} className="chef-host" data-chef-state={state} data-chef-mode={use3d ? '3d' : 'illustrated'}>
      {use3d ? (
        <>
          <div className="chef-canvas" aria-hidden="true">
            <ChefBoundary onFailure={() => setFailed(true)}>
              <Suspense fallback={null}>
                <Stage
                  state={greeting ? 'presenting' : state}
                  target={cue.target}
                  quality={device.tier}
                  onFailure={() => setFailed(true)}
                />
              </Suspense>
            </ChefBoundary>
          </div>
          <button
            type="button"
            className="chef-greet"
            onClick={() => {
              setGreeting(true);
              window.clearTimeout(greetTimer.current);
              greetTimer.current = window.setTimeout(() => setGreeting(false), 1900);
            }}
          >
            Say hello to the chef
          </button>
        </>
      ) : (
        <InteractiveMascot expression={expression} />
      )}
    </div>
  );
}
