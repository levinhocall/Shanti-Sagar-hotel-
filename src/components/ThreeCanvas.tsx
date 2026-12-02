import { useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { motion } from 'motion/react';
import type { Hotspot, LightMode } from '../data/table';
import { ThaliScene } from '../three/ThaliScene';
import { useDeviceProfile } from '../three/quality';
import type { QualityTier } from '../three/quality';

type Props = {
  angle: number;
  light: LightMode;
  hotspot: Hotspot;
  onSelect?: (value: Hotspot) => void;
  onReady?: () => void;
  onFailure?: () => void;
  /** Decorative hero mode: auto-rotates and hides interactive hotspots. */
  presentation?: boolean;
  quality?: QualityTier;
  reduced?: boolean;
};

export default function ThreeCanvas({
  angle, light, hotspot, onSelect, onReady, onFailure,
  presentation = false, quality, reduced = false,
}: Props) {
  const [rotationOffset, setRotationOffset] = useState(0);
  const dragging = useRef(false);
  const device = useDeviceProfile();
  const tier = quality ?? device.tier;
  const dpr = tier === 'high' ? [1, 1.75] as [number, number] : tier === 'balanced' ? [1, 1.4] as [number, number] : 1;

  return (
    <motion.div
      className="scene-interaction"
      role={presentation ? undefined : 'img'}
      aria-label={presentation ? undefined : 'Illustrative 3D thali model. Drag to rotate or use the rotation buttons.'}
      aria-hidden={presentation || undefined}
      onPanStart={presentation ? undefined : () => { dragging.current = true; }}
      onPan={presentation ? undefined : (_, info) => setRotationOffset(value => value + info.delta.x * .013)}
      onPanEnd={presentation ? undefined : () => { requestAnimationFrame(() => { dragging.current = false; }); }}
    >
      <Canvas
        camera={{ position: [0, 3.7, 3.9], fov: 46 }}
        frameloop={presentation ? 'always' : 'demand'}
        dpr={dpr}
        shadows={tier !== 'low'}
        gl={{ antialias: tier !== 'low', alpha: true, powerPreference: tier === 'low' ? 'low-power' : 'high-performance' }}
        fallback={null}
        aria-hidden="true"
      >
        <ThaliScene
          angle={angle + rotationOffset}
          light={light}
          hotspot={hotspot}
          quality={tier}
          reduced={reduced}
          presentation={presentation}
          onSelect={presentation ? undefined : onSelect}
          onReady={onReady}
          onFailure={onFailure}
          dragging={dragging}
        />
      </Canvas>
    </motion.div>
  );
}
