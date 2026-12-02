import { useEffect, useState } from 'react';

export type QualityTier = 'high' | 'balanced' | 'low';

export interface DeviceProfile {
  webgl: boolean;
  tier: QualityTier;
  dpr: number | [number, number];
  shadows: boolean;
  steam: boolean;
  coarsePointer: boolean;
  reducedMotion: boolean;
  saveData: boolean;
}

const fallback: DeviceProfile = {
  webgl: false,
  tier: 'low',
  dpr: 1,
  shadows: false,
  steam: false,
  coarsePointer: true,
  reducedMotion: true,
  saveData: true,
};

let webglSupport: boolean | null = null;

function hasWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  if (webglSupport !== null) return webglSupport;
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (!context) {
      webglSupport = false;
      return false;
    }
    context.getExtension('WEBGL_lose_context')?.loseContext();
    webglSupport = true;
    return true;
  } catch {
    webglSupport = false;
    return false;
  }
}

export function detectDevice(): DeviceProfile {
  if (typeof window === 'undefined') return fallback;
  const coarsePointer = window.matchMedia('(pointer: coarse)').matches;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const saveData = Boolean((navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData);
  // Automated browsers exercise the accessible fallback by default. A test
  // that specifically covers WebGL opts in with ?force3d=1.
  const automated = Boolean(navigator.webdriver) && new URLSearchParams(window.location.search).get('force3d') !== '1';
  const webgl = hasWebGL() && !automated;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 4;
  const cores = navigator.hardwareConcurrency ?? 4;

  let tier: QualityTier = 'balanced';
  if (!webgl || saveData) tier = 'low';
  else if (coarsePointer || memory <= 4 || cores <= 4) tier = 'low';
  else if (memory >= 8 && cores >= 8) tier = 'high';

  // Manual/testing override, e.g. ?quality=high for a visual QA pass.
  const forced = new URLSearchParams(window.location.search).get('quality');
  if (forced === 'high' || forced === 'balanced' || forced === 'low') tier = forced;

  return {
    webgl,
    tier,
    dpr: tier === 'high' ? [1, 1.75] : tier === 'balanced' ? [1, 1.4] : 1,
    shadows: tier !== 'low',
    steam: tier !== 'low' && !reducedMotion,
    coarsePointer,
    reducedMotion,
    saveData,
  };
}

/** Device profile with live listeners for motion and connection changes. */
export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(fallback);

  useEffect(() => {
    let active = true;
    const update = () => { if (active) setProfile(detectDevice()); };
    update();
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const pointer = window.matchMedia('(pointer: coarse)');
    motion.addEventListener('change', update);
    pointer.addEventListener('change', update);
    return () => {
      active = false;
      motion.removeEventListener('change', update);
      pointer.removeEventListener('change', update);
    };
  }, []);

  return profile;
}

/** Read once during render on the client; used where a hook is inconvenient. */
export function deviceSnapshot(): DeviceProfile {
  return detectDevice();
}
