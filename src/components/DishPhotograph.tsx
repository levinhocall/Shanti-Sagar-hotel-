import { useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import { CaretLeft, CaretRight, Minus, Plus } from '@phosphor-icons/react';
import { motion, useMotionValue, useReducedMotion } from 'motion/react';
import type { DishItem } from '../types';
import { FoodImage } from './FoodImage';

type Point = { x: number; y: number };
const clamp = (value: number, limit: number) => Math.max(-limit, Math.min(limit, value));

function Frame({ dish, index, move }: { dish: DishItem; index: number; move: (step: number) => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; start: Point; offset: Point } | null>(null);
  const [zoom, setZoom] = useState(1);
  const [detail, setDetail] = useState(false);
  const [ratio, setRatio] = useState(1);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const src = dish.gallery[index];
  const concept = src.includes('/v4/') || src.includes('-concept');
  const reduced = useReducedMotion();
  function pan(nextX: number, nextY: number) {
    const viewport = frame.current;
    const img = image.current;
    if (!viewport || !img) return;
    x.set(clamp(nextX, Math.max(0, (img.clientWidth * zoom - viewport.clientWidth) / 2)));
    y.set(clamp(nextY, Math.max(0, (img.clientHeight * zoom - viewport.clientHeight) / 2)));
  }
  function switchImage(step: number) {
    setZoom(1);
    setDetail(false);
    x.set(0);
    y.set(0);
    move(step);
  }
  function changeZoom(step: number) {
    setZoom(current => Math.max(1, Math.min(2, current + step)));
    x.set(0);
    y.set(0);
  }
  function start(event: PointerEvent<HTMLDivElement>) {
    if (!event.isPrimary || event.button !== 0 || (event.target as Element).closest('button')) return;
    drag.current = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, offset: { x: x.get(), y: y.get() } };
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function end(event: PointerEvent<HTMLDivElement>) {
    const pointer = drag.current;
    if (!pointer || pointer.id !== event.pointerId) return;
    drag.current = null;
    const dx = event.clientX - pointer.start.x;
    if (zoom === 1 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(event.clientY - pointer.start.y)) switchImage(dx < 0 ? 1 : -1);
  }
  function keyboard(event: KeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const keys: Record<string, Point> = { ArrowLeft: { x: 35,y: 0 }, ArrowRight: { x: -35,y: 0 }, ArrowUp: { x: 0,y: 35 }, ArrowDown: { x: 0,y: -35 } };
    const delta = keys[event.key];
    if (zoom > 1 && delta) {
      event.preventDefault();
      pan(x.get() + delta.x, y.get() + delta.y);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault(); switchImage(event.key === 'ArrowRight' ? 1 : -1);
    }
  }
  return <div className="dish-inspector">
    <div ref={frame} className="inspection-frame" data-zoom={zoom} role="group" tabIndex={0}
      aria-label="Inspect dish image" aria-describedby="photo-instructions"
      onPointerDown={start}
      onPointerMove={event => {
        const pointer = drag.current;
        if (zoom > 1 && pointer?.id === event.pointerId) pan(pointer.offset.x + event.clientX - pointer.start.x, pointer.offset.y + event.clientY - pointer.start.y);
      }}
      onPointerUp={end} onPointerCancel={() => { drag.current = null; }} onLostPointerCapture={() => { drag.current = null; }} onKeyDown={keyboard}>
      <motion.div key={src} ref={image} className="inspection-image" style={{ x, y, scale: zoom,
        width: `min(100%, calc(var(--frame-height) * ${ratio}))`, aspectRatio: ratio }}
        initial={reduced ? false : { opacity: .7 }} animate={{ opacity: 1 }} transition={{ duration: .18 }}>
        <FoodImage src={src} draggable={false} loading="eager"
          onLoad={event => setRatio(event.currentTarget.naturalWidth / event.currentTarget.naturalHeight)}
          alt={index === 0 ? dish.visual.alt : `${dish.name} visual moodboard, image ${index + 1}. ${concept ? 'AI concept image' : 'Related illustrative food photograph'}.`} />
        {index === 0 && <button type="button" className="photo-hotspot" aria-label={`Inspect ${dish.detail.label}`}
          aria-expanded={detail} aria-controls="plating-note" style={{ left: `${dish.detail.x}%`, top: `${dish.detail.y}%`, transform: `translate(-50%,-50%) scale(${1/zoom})` }}
          onPointerEnter={event => { if (event.pointerType === 'mouse') setDetail(true); }}
          onPointerLeave={event => { if (event.pointerType === 'mouse') setDetail(false); }}
          onKeyDown={event => { if (event.key === 'Escape' && detail) { event.preventDefault(); event.stopPropagation(); setDetail(false); } }}
          onClick={event => { if (event.detail === 0 || matchMedia('(pointer: coarse)').matches) setDetail(value => !value); else setDetail(true); }}>
          <Plus size={16} weight="bold" aria-hidden />
        </button>}
      </motion.div>
      {detail && index === 0 && <div className="plating-note" id="plating-note" role="status"><strong>{dish.detail.label}</strong>{dish.detail.note}</div>}
    </div>
    <div className="inspection-caption"><span>{concept ? 'AI concept image' : 'Illustrative photograph'}</span><span id="photo-instructions">{zoom > 1 ? 'Drag or use arrow keys to pan' : 'Swipe or use arrow keys to browse'}</span></div>
    <div className="inspection-tools">
      <div role="group" aria-label="Image magnification">
        <button type="button" className="icon-button" aria-label="Zoom out" disabled={zoom === 1} onClick={() => changeZoom(-.5)}><Minus aria-hidden /></button>
        <output aria-label="Magnification">{zoom.toFixed(1)}×</output>
        <button type="button" className="icon-button" aria-label="Zoom in" disabled={zoom === 2} onClick={() => changeZoom(.5)}><Plus aria-hidden /></button>
      </div>
      <div role="group" aria-label="Dish images">
        <button className="icon-button" type="button" aria-label="Previous dish image" onClick={() => switchImage(-1)}><CaretLeft aria-hidden /></button>
        <span aria-live="polite">{index + 1} / {dish.gallery.length}</span>
        <button className="icon-button" type="button" aria-label="Next dish image" onClick={() => switchImage(1)}><CaretRight aria-hidden /></button>
      </div>
    </div>
  </div>;
}

export function DishPhotograph({ dish }: { dish: DishItem }) {
  const [index, setIndex] = useState(0);
  const move = (step: number) => setIndex(current => (current + step + dish.gallery.length) % dish.gallery.length);
  return <Frame dish={dish} index={index} move={move} />;
}
