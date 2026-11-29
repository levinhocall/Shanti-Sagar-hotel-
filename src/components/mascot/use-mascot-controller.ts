import { useEffect, useState } from 'react';
import type { RefObject } from 'react';
import { contactPoint } from '../puppet/puppet-rig';
import type { Point } from '../puppet/puppet-rig';
import { HOST_TIMING } from '../puppet/host-timing';

const CARD = '.dish[data-dish-id]';
export type HostPhase = 'IDLE' | 'OBSERVING' | 'ANTICIPATING' | 'REACHING' | 'PRESENTING' | 'RETURNING';
export type DishCue = { phase: HostPhase; id: string | null; target: Point | null };
const idle: DishCue = { phase: 'IDLE', id: null, target: null };

export function useMascotController(root: RefObject<HTMLElement>, view: string, category: string, enabled: boolean, dwellMs: number = HOST_TIMING.dwell) {
  const [cue, setCue] = useState<DishCue>(idle);
  useEffect(() => {
    setCue(idle);
    const section = root.current;
    if (!section || !enabled || !window.IntersectionObserver) return;
    const cards = Array.from(section.querySelectorAll<HTMLElement>(CARD))
      .filter(card => category === 'All' || card.dataset.dishCategory === category);
    const visible = new Set<HTMLElement>();
    const presented = new WeakSet<HTMLElement>();
    let current: HTMLElement | null = null;
    let pinned: HTMLElement | null = null;
    let phaseTimer = 0;
    let settleTimer = 0;
    let settling = false;

    function cancel() {
      window.clearTimeout(phaseTimer);
      current = null;
      setCue(idle);
    }

    function choose(card: HTMLElement | null) {
      if (current === card) return;
      cancel();
      if (!card || presented.has(card) || document.hidden || document.querySelector('dialog[open]')) return;
      const id = card.dataset.dishId;
      if (!id) return;
      current = card;
      // Sample the live DOM before each phase. This also follows layout animations.
      function publish(phase: HostPhase) {
        if (!card?.isConnected || current !== card || document.hidden || document.querySelector('dialog[open]')) {
          cancel();
          return false;
        }
        setCue({ phase, id: id!, target: contactPoint(card.getBoundingClientRect()) });
        return true;
      }
      const dwell = Number.isFinite(dwellMs) ? Math.max(0, dwellMs) : HOST_TIMING.dwell;
      const observation = Math.min(HOST_TIMING.observe, dwell);
      const sequence: [HostPhase, number][] = [
        ['OBSERVING', observation], ['ANTICIPATING', dwell - observation],
        ['REACHING', HOST_TIMING.reach], ['PRESENTING', HOST_TIMING.present], ['RETURNING', HOST_TIMING.return],
      ];
      function advance(index: number) {
        const step = sequence[index];
        if (!step) { cancel(); return; }
        const [phase, duration] = step;
        if (!publish(phase)) return;
        if (phase === 'PRESENTING') presented.add(card!);
        phaseTimer = window.setTimeout(() => advance(index + 1), duration);
      }
      advance(0);
    }

    function fromViewport() {
      if (settling || document.hidden) return;
      if (pinned && visible.has(pinned)) { choose(pinned); return; }
      const center = window.innerHeight * .53;
      let nearest: HTMLElement | null = null;
      let closest = Infinity;
      for (const card of visible) {
        const rect = card.getBoundingClientRect();
        const distance = Math.abs(rect.top + rect.height / 2 - center);
        if (distance < closest) { nearest = card; closest = distance; }
      }
      choose(nearest);
    }

    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        const card = entry.target as HTMLElement;
        if (entry.intersectionRatio >= .4) visible.add(card);
        else visible.delete(card);
        if (!entry.isIntersecting) presented.delete(card);
      }
      fromViewport();
    }, { rootMargin: '-64px 0px 0px', threshold: [0, .4] });
    cards.forEach(card => observer.observe(card));

    function target(node: EventTarget | null) {
      return node instanceof Element ? node.closest<HTMLElement>(CARD) : null;
    }
    function enter(event: PointerEvent | FocusEvent) {
      if ('pointerType' in event && event.pointerType !== 'mouse') return;
      const card = target(event.target);
      if (!card || !cards.includes(card) || target(event.relatedTarget) === card) return;
      pinned = card;
      presented.delete(card);
      if (!settling) choose(card);
    }
    function leave(event: PointerEvent | FocusEvent) {
      const card = target(event.target);
      if (!card || pinned !== card || target(event.relatedTarget) === card) return;
      pinned = null;
      cancel();
    }
    function settle() {
      if (!visible.size && !current && !settling) return;
      if (!settling) cancel();
      settling = true;
      pinned = target(document.activeElement);
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => { settling = false; fromViewport(); }, HOST_TIMING.scrollSettle);
    }
    function onVisibility() { if (document.hidden) cancel(); else fromViewport(); }
    section.addEventListener('pointerover', enter);
    section.addEventListener('pointerout', leave);
    section.addEventListener('focusin', enter);
    section.addEventListener('focusout', leave);
    section.addEventListener('click', cancel);
    window.addEventListener('scroll', settle, { passive: true });
    window.addEventListener('resize', settle);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      observer.disconnect();
      window.clearTimeout(phaseTimer);
      window.clearTimeout(settleTimer);
      section.removeEventListener('pointerover', enter);
      section.removeEventListener('pointerout', leave);
      section.removeEventListener('focusin', enter);
      section.removeEventListener('focusout', leave);
      section.removeEventListener('click', cancel);
      window.removeEventListener('scroll', settle);
      window.removeEventListener('resize', settle);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [root, view, category, enabled, dwellMs]);
  return cue;
}
