import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useReducedMotion } from 'motion/react';
import type { Pose } from './puppet-rig';
import './puppet.css';

const Stage = lazy(() => import('./PuppetStage'));

class PuppetBoundary extends Component<{ children: ReactNode; onFailure: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFailure(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function PuppetFallback({ reason }: { reason: string }) {
  return <div className="puppet-fallback" data-puppet-mode="fallback">
    <span>{reason}</span>
  </div>;
}

export function PuppetPreview() {
  const reduced = useReducedMotion();
  const diagnostics = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [capable, setCapable] = useState(false);
  const onFailure = useCallback(() => setFailed(true), []);
  const record = useCallback((pose: Pose, contact?: number) => {
    const node = diagnostics.current;
    if (!node) return;
    if (node.dataset.phase !== pose.phase) node.dataset.phase = pose.phase;
    if (node.dataset.target !== pose.targetId) {
      if (pose.targetId) node.dataset.target = pose.targetId;
      else delete node.dataset.target;
      delete node.dataset.contactError;
    }
    if (pose.input) node.dataset.input = pose.input;
    else delete node.dataset.input;
    if (contact !== undefined) node.dataset.contactError = contact.toFixed(2);
  }, []);

  useEffect(() => {
    if (reduced) return;
    if (!window.WebGL2RenderingContext || !window.IntersectionObserver || !window.ResizeObserver) { onFailure(); return; }
    try {
      const context = document.createElement('canvas').getContext('webgl2', { powerPreference: 'low-power' });
      if (!context || context.isContextLost()) { onFailure(); return; }
      context.getExtension('WEBGL_lose_context')?.loseContext();
    } catch { onFailure(); return; }
    setCapable(true);
  }, [onFailure, reduced]);

  if (reduced) return <PuppetFallback reason="Static preview · reduced motion" />;
  if (failed) return <PuppetFallback reason="Static preview · 3D unavailable" />;
  return <div ref={diagnostics} className="puppet-calibration" data-puppet-mode="rig-test">
    <span className="puppet-calibration-label">Development rig · unskinned</span>
    {capable && <div className="puppet-canvas" aria-hidden="true">
      <PuppetBoundary onFailure={onFailure}>
        <Suspense fallback={null}><Stage invalidateStatus={record} onFailure={onFailure} /></Suspense>
      </PuppetBoundary>
    </div>}
  </div>;
}

export function isLocalPuppetRigTest() {
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
  return local && new URLSearchParams(window.location.search).get('puppet') === 'rig-test';
}
