import { useSyncExternalStore } from 'react';

export type RenderQuality = 'ultra' | 'high' | 'balanced' | 'low' | 'fallback';

interface Connection extends EventTarget {
  saveData?: boolean;
  effectiveType?: string;
}

function getConnection() {
  return (navigator as Navigator & { connection?: Connection }).connection;
}

// The shared renderer negotiates its single context after the poster is visible.
export function readRenderQuality(): RenderQuality {
  const connection = getConnection();
  if (matchMedia('(prefers-reduced-motion: reduce)').matches ||
      connection?.saveData || /^(slow-)?2g$/.test(connection?.effectiveType ?? '') ||
      typeof WebGL2RenderingContext === 'undefined') return 'fallback';

  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const cores = navigator.hardwareConcurrency;
  if ((memory && memory <= 2) || (cores && cores <= 2) || connection?.effectiveType === '3g') return 'low';
  if (matchMedia('(pointer: coarse), (max-width: 900px)').matches ||
      (memory && memory <= 6) || (cores && cores <= 4)) return 'balanced';
  if (memory && memory >= 8 && cores >= 8 && innerWidth >= 1440) return 'ultra';
  return 'high';
}

function subscribe(listener: () => void) {
  const queries = [matchMedia('(prefers-reduced-motion: reduce)'), matchMedia('(pointer: coarse), (max-width: 900px)')];
  const connection = getConnection();
  queries.forEach(query => query.addEventListener('change', listener));
  connection?.addEventListener('change', listener);
  return () => {
    queries.forEach(query => query.removeEventListener('change', listener));
    connection?.removeEventListener('change', listener);
  };
}

export function useRenderQuality() {
  return useSyncExternalStore(subscribe, readRenderQuality, () => 'fallback' as const);
}
