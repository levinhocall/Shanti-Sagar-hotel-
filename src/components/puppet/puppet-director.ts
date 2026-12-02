import { contactPoint, distance, ease, mix, restingPose, shoulderOf, solveArm } from './puppet-rig';
import type { HostInput, Point, Pose, Side } from './puppet-rig';
import { HOST_TIMING } from './host-timing';

const targetSelector = '[data-puppet-target="dish"][data-dish-id]';
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));
const targetOf = (node: EventTarget | null) => node instanceof Element ? node.closest<HTMLElement>(targetSelector) : null;
const modal = () => Boolean(document.querySelector('dialog[open]'));

type Target = {
  node: HTMLElement;
  input: HostInput;
  point: Point;
  hand: Side;
  start: Pose;
  elapsed: number;
  measured: boolean;
};

function visiblePoint(node: HTMLElement): Point | null {
  if (!node.isConnected || !node.getClientRects().length) return null;
  const header = document.querySelector('header')?.getBoundingClientRect();
  const rect = node.getBoundingClientRect();
  let left = Math.max(0, rect.left);
  let right = Math.min(innerWidth, rect.right);
  let top = Math.max(0, header?.bottom ?? 0, rect.top);
  let bottom = Math.min(innerHeight, rect.bottom);
  // A horizontally scrolling selector can contain laid-out but clipped dishes.
  for (let parent = node.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
    const css = getComputedStyle(parent);
    const clipsX = css.overflowX !== 'visible';
    const clipsY = css.overflowY !== 'visible';
    if (!clipsX && !clipsY) continue;
    const bounds = parent.getBoundingClientRect();
    if (clipsX) { left = Math.max(left, bounds.left); right = Math.min(right, bounds.right); }
    if (clipsY) { top = Math.max(top, bounds.top); bottom = Math.min(bottom, bounds.bottom); }
  }
  if (right - left < 18 || bottom - top < 15) return null;
  return contactPoint({ left, top, width: right - left, height: bottom - top });
}

export function startPuppetDirector(
  publish: (pose: Pose, contactError?: number) => void,
  verifyTip: (pose: Pose, point: Point) => number | null,
  dwellMs: number = HOST_TIMING.dwell,
) {
  let target: Target | null = null;
  let selected: HTMLElement | null = null;
  let returnFrom: Pose | null = null;
  let returnAge = 0;
  let frame = 0;
  let timer = 0;
  let idleTimer = 0;
  let previousTime = 0;
  let disposed = false;
  const dwell = Math.max(HOST_TIMING.observe + HOST_TIMING.track + 1, dwellMs);
  function scale() { return clamp(Math.min(innerWidth / 650, innerHeight / 540), .48, 1); }
  function basePose(now: number) {
    const s = scale();
    const header = document.querySelector('header')?.getBoundingClientRect();
    return restingPose({ x: innerWidth - 116 * s, y: Math.min(innerHeight - 110 * s,
      Math.max(0, header?.bottom ?? 0) + (68 + 1.4 * Math.sin(now / 750)) * s) }, s);
  }
  let pose = basePose(performance.now());

  function schedule() {
    window.clearTimeout(idleTimer);
    if (!frame && !disposed && !document.hidden) frame = requestAnimationFrame(step);
  }
  function release() {
    if (target) {
      target.node.removeAttribute('data-puppet-contact');
      returnFrom = pose;
      returnAge = 0;
      target = null;
    }
    schedule();
  }
  function begin(node: HTMLElement | null, input: HostInput) {
    if (!node || modal() || document.hidden) return;
    const point = visiblePoint(node);
    if (!point) return;
    if (target?.node === node && target.input === input) {
      target.point = point;
      return;
    }
    target?.node.removeAttribute('data-puppet-contact');
    returnFrom = null;
    target = { node, input, point, hand: point.x < innerWidth / 2 ? -1 : 1,
      start: pose, elapsed: 0, measured: false };
    schedule();
  }
  function pick() {
    if (target || modal() || document.hidden) return;
    const focused = targetOf(document.activeElement);
    if (focused && visiblePoint(focused)) { begin(focused, 'focus'); return; }
    if (selected && visiblePoint(selected)) { begin(selected, 'touch'); return; }
    let nearest: HTMLElement | null = null;
    let best = Infinity;
    for (const node of Array.from(document.querySelectorAll<HTMLElement>(targetSelector))) {
      const point = visiblePoint(node);
      if (!point) continue;
      const gap = Math.abs(point.y - innerHeight * .48);
      if (gap < best) { best = gap; nearest = node; }
    }
    begin(nearest, 'scroll');
  }
  function settle() {
    selected = null;
    release();
    window.clearTimeout(timer);
    timer = window.setTimeout(pick, HOST_TIMING.scrollSettle);
  }

  function targetPose(current: Target, dt: number) {
    const age = current.elapsed += dt;
    const s = scale();
    const { point, hand } = current;
    const activeHand = hand === 1 ? 'right' : 'left';
    const margin = 95 * s;
    const headerBottom = Math.max(0, document.querySelector('header')?.getBoundingClientRect().bottom ?? 0);
    const anchor = {
      x: clamp(point.x - hand * 76 * s, margin, innerWidth - margin),
      y: clamp(point.y - 90 * s, headerBottom + 28 * s, innerHeight - 100 * s),
    };
    const follow = ease((age - HOST_TIMING.observe) / HOST_TIMING.track);
    const next = restingPose(mix(current.start.anchor, anchor, follow), s);
    next.hand = hand;
    next.targetId = current.node.dataset.dishId;
    next.input = current.input;
    next.gaze = mix(current.start.gaze, point, ease(age / HOST_TIMING.observe));
    next.tilt = hand * .045 * follow;
    if (age < HOST_TIMING.observe) next.phase = 'OBSERVING';
    else if (age < HOST_TIMING.observe + HOST_TIMING.track) next.phase = 'TRACKING';
    else if (age < dwell) {
      next.phase = 'ANTICIPATING';
      next[activeHand].y -= 8 * s * ease((age - HOST_TIMING.observe - HOST_TIMING.track) / (dwell - HOST_TIMING.observe - HOST_TIMING.track));
    } else {
      const reaching = ease((age - dwell) / HOST_TIMING.reach);
      next.phase = reaching < 1 ? 'REACHING' : 'PRESENTING';
      const start = { x: next[activeHand].x, y: next[activeHand].y - 8 * s };
      next[activeHand] = mix(start, point, reaching);
      next[activeHand].y -= Math.sin(reaching * Math.PI) * 10 * s;
      next.grip = 'point';
    }
    return next;
  }

  function step(now: number) {
    frame = 0;
    if (disposed || document.hidden) return;
    const dt = clamp(now - previousTime, 0, 66);
    previousTime = now;
    if (modal()) {
      target?.node.removeAttribute('data-puppet-contact');
      target = null;
      returnFrom = null;
      pose = { ...basePose(now), hidden: true };
      publish(pose);
      return;
    }
    if (target) {
      // The moving carousel, responsive layout and focus can shift the live target.
      const point = visiblePoint(target.node);
      if (!point) { release(); return; }
      target.point = point;
      pose = targetPose(target, dt);
      let error: number | undefined;
      if (pose.phase === 'PRESENTING' && !target.measured) {
        const arm = solveArm(shoulderOf(pose, pose.hand), point, pose.hand, pose.scale);
        const projected = arm.reachable && distance(arm.tip, point) < 1 ? verifyTip(pose, point) : null;
        if (projected !== null && projected <= 4) {
          error = projected;
          target.measured = true;
          target.node.dataset.puppetContact = 'true';
        }
      }
      publish(pose, error);
      if (target.elapsed >= dwell + HOST_TIMING.reach + HOST_TIMING.present) release();
      else schedule();
      return;
    }
    const idle = basePose(now);
    if (returnFrom) {
      returnAge += dt;
      const t = ease(returnAge / HOST_TIMING.return);
      pose = { ...idle, phase: 'RETURNING', anchor: mix(returnFrom.anchor, idle.anchor, t),
        gaze: mix(returnFrom.gaze, idle.gaze, t), left: mix(returnFrom.left, idle.left, t),
        right: mix(returnFrom.right, idle.right, t), hand: returnFrom.hand, tilt: returnFrom.tilt * (1 - t) };
      if (t >= 1) returnFrom = null;
      publish(pose);
      schedule();
    } else {
      pose = idle;
      publish(pose);
      idleTimer = window.setTimeout(schedule, 125);
    }
  }
  function onHover(event: PointerEvent) {
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const node = targetOf(event.target);
    if (node !== targetOf(event.relatedTarget)) begin(node, 'pointer');
  }
  function onLeave(event: PointerEvent | FocusEvent) {
    if ('pointerType' in event && event.pointerType === 'touch') return;
    if (target && targetOf(event.target) === target.node && targetOf(event.relatedTarget) !== target.node) release();
  }
  function onFocus(event: FocusEvent) {
    const node = targetOf(event.target);
    if (node && target?.node === node && target.input === 'touch') return;
    begin(node, 'focus');
  }
  function onTouch(event: PointerEvent) {
    if (event.pointerType !== 'touch') return;
    selected = targetOf(event.target);
    begin(selected, 'touch');
  }
  function onVisibility() {
    if (document.hidden) {
      window.clearTimeout(timer);
      window.clearTimeout(idleTimer);
      release();
      cancelAnimationFrame(frame);
      frame = 0;
    } else schedule();
  }
  const dialogObserver = new MutationObserver(schedule);
  dialogObserver.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  const events = new AbortController();
  const options = { signal: events.signal, passive: true };
  window.addEventListener('scroll', settle, { ...options, capture: true });
  window.addEventListener('resize', settle, options);
  document.addEventListener('pointerover', onHover, options);
  document.addEventListener('pointerout', onLeave, options);
  document.addEventListener('pointerdown', onTouch, options);
  document.addEventListener('pointercancel', settle, options);
  document.addEventListener('focusin', onFocus, options);
  document.addEventListener('focusout', onLeave, options);
  document.addEventListener('visibilitychange', onVisibility, options);
  schedule();
  timer = window.setTimeout(pick, HOST_TIMING.scrollSettle);
  return () => {
    disposed = true;
    events.abort();
    dialogObserver.disconnect();
    target?.node.removeAttribute('data-puppet-contact');
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    window.clearTimeout(idleTimer);
  };
}
