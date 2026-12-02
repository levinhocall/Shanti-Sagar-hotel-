import { useEffect, useId, useRef, useState } from 'react';
import type { PointerEvent } from 'react';
import { useRenderQuality } from '../hooks/use-render-quality';
import { FoodImage } from './FoodImage';
import '../styles/dining-table.css';
import '../styles/food-orbit-controls.css';

const normalize = (degrees: number) => ((Math.round(degrees) % 360) + 360) % 360;

export function TableExperience() {
  const stage = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [angle, setAngle] = useState(0);
  const quality = useRenderQuality();
  const available = ready && quality !== 'fallback';
  const controlId = useId();
  const drag = useRef<{ id: number; x: number; y: number; startAngle: number; pixels: number; locked: boolean } | null>(null);

  useEffect(() => {
    const element = stage.current;
    if (!element) return;
    const sync = () => setReady(element.dataset.immersiveReady === 'true');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(element, { attributes: true, attributeFilter: ['data-immersive-ready'] });
    return () => observer.disconnect();
  }, []);

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (!available || !event.isPrimary || event.button !== 0) return;
    drag.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, startAngle: angle,
      pixels: Math.max(1, event.currentTarget.clientWidth), locked: false,
    };
  }

  function onPointerMove(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!available || !state || event.pointerId !== state.id) return;
    const dx = event.clientX - state.x;
    const dy = event.clientY - state.y;
    if (!state.locked) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        drag.current = null;
        return;
      }
      state.locked = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setAngle(normalize(state.startAngle + dx * 360 / state.pixels));
  }

  function endDrag(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.id === event.pointerId) drag.current = null;
  }

  return (
    <section id="experience" className="dining-scene" tabIndex={-1} aria-labelledby="table-heading">
      <div className="shell">
        <header className="dining-scene-heading">
          <div><p className="eyebrow">The dining room</p><h2 id="table-heading">A seat at the <em>table.</em></h2></div>
          <p>Warm light falls across the copper bowls. Rice, dal and paneer sit within reach of the next place setting.</p>
        </header>
        <figure className="dining-scene-figure">
          <div
            ref={stage} data-immersive="dining" data-orbit-angle={angle} className="dining-photo-stage"
            onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onLostPointerCapture={event => { if (event.target === event.currentTarget) endDrag(event); }}
            onPointerLeave={event => { if (!drag.current?.locked) endDrag(event); }}
          >
            <FoodImage className="dining-still" src="/images/v5/dining-table-960.webp"
              srcSet="/images/v5/dining-table-600.webp 600w, /images/v5/dining-table-960.webp 960w, /images/v5/dining-table-1440.webp 1440w"
              sizes="(max-width: 700px) 100vw, (max-width: 1400px) 92vw, 1280px"
              width={1440} height={960} loading="lazy" decoding="async"
              draggable={false}
              alt="Concept table setting with dal, rice and paneer in hammered copper bowls" />
          </div>
          <figcaption><span>Concept dining environment</span><a href="#location">Visit the restaurant</a></figcaption>
        </figure>
        <div className="food-orbit" hidden={!available} role="group" aria-label="Rotate the 3D dining scene">
          <p id={controlId + '-help'}>Drag sideways on the scene, or use the rotation controls.</p>
          <div className="food-orbit__actions">
            <button type="button" onClick={() => setAngle(value => normalize(value - 45))} aria-label="Rotate left 45 degrees">←</button>
            <label className="food-orbit__range">
              <span>Rotation</span>
              <input id={controlId} aria-describedby={controlId + '-help'} type="range" min={0} max={359} step={1} value={angle}
                aria-valuetext={`${angle} degrees`} onChange={event => setAngle(event.currentTarget.valueAsNumber)} />
              <span aria-hidden="true">{angle}°</span>
            </label>
            <button type="button" onClick={() => setAngle(value => normalize(value + 45))} aria-label="Rotate right 45 degrees">→</button>
            <button className="food-orbit__reset" type="button" onClick={() => setAngle(0)}>Reset</button>
          </div>
        </div>
      </div>
    </section>
  );
}
