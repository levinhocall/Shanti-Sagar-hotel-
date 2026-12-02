import { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MathUtils } from 'three';
import type { Group } from 'three';
import type { QualityTier } from '../../three/quality';

export type ChefState =
  | 'idle'
  | 'observing'
  | 'tracking'
  | 'anticipating'
  | 'reaching'
  | 'presenting'
  | 'returning';

type Props = {
  state: ChefState;
  target: { x: number; y: number } | null;
  quality: QualityTier;
  onFailure?: () => void;
};

const SKIN = '#b97a52';
const SKIN_DARK = '#9c5f3d';
const JACKET = '#f1e9da';
const JACKET_SHADE = '#d9cebb';
const TOQUE = '#fffaf1';
const HAIR = '#2b1a12';
const BRASS = '#c9a15f';

function Eye({ x, target }: { x: number; target: React.MutableRefObject<{ x: number; y: number }> }) {
  const pupil = useRef<Group>(null);
  const eye = useRef<Group>(null);
  useFrame((state, delta) => {
    if (pupil.current) {
      pupil.current.position.x = MathUtils.damp(pupil.current.position.x, target.current.x * .022, 6, delta);
      pupil.current.position.y = MathUtils.damp(pupil.current.position.y, -target.current.y * .016, 6, delta);
    }
    if (eye.current) {
      // A short, offset blink keeps the stylised face alive without a rig.
      const phase = (state.clock.elapsedTime + (x > 0 ? .18 : 0)) % 5.4;
      const blink = phase > 5.1 ? Math.sin(((phase - 5.1) / .3) * Math.PI) : 0;
      eye.current.scale.y = 1 - blink * .9;
    }
  });
  return (
    <group position={[x, .045, .262]}>
      <group ref={eye}>
        <mesh>
          <sphereGeometry args={[.058, 18, 14]} />
          <meshStandardMaterial color="#f7efe2" roughness={.32} />
        </mesh>
        <group ref={pupil} position={[0, 0, .045]}>
          <mesh>
            <sphereGeometry args={[.027, 14, 12]} />
            <meshStandardMaterial color="#241610" roughness={.22} />
          </mesh>
          <mesh position={[.008, .009, .012]}>
            <sphereGeometry args={[.008, 8, 8]} />
            <meshBasicMaterial color="#fff8ea" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Finger({ x, extended, curl }: { x: number; extended: boolean; curl: number }) {
  const joint = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!joint.current) return;
    joint.current.rotation.x = MathUtils.damp(joint.current.rotation.x, extended ? -.06 : curl, 7, delta);
  });
  return (
    <group ref={joint} position={[x, -.052, .012]}>
      <mesh position={[0, -.052, 0]} castShadow>
        <capsuleGeometry args={[.013, .07, 4, 8]} />
        <meshStandardMaterial color={SKIN} roughness={.55} />
      </mesh>
    </group>
  );
}

function Hand({ side, pointing, reach }: { side: -1 | 1; pointing: boolean; reach: number }) {
  const curl = .3 + reach * .32;
  return (
    <group position={[0, -.66, 0]}>
      <mesh scale={[1, .86, .72]} castShadow>
        <sphereGeometry args={[.092, 18, 14]} />
        <meshStandardMaterial color={SKIN} roughness={.55} />
      </mesh>
      {[-1.5, -.5, .5, 1.5].map((slot, index) => (
        <Finger key={slot} x={slot * .039} extended={pointing && side === 1 && index === 0} curl={curl + index * .05} />
      ))}
      <group position={[side * .078, -.018, .022]} rotation={[0, 0, side * -.85]}>
        <mesh position={[0, -.038, 0]} castShadow>
          <capsuleGeometry args={[.014, .045, 4, 8]} />
          <meshStandardMaterial color={SKIN} roughness={.55} />
        </mesh>
      </group>
    </group>
  );
}

function Arm({ side, reach, pointing }: { side: -1 | 1; reach: number; pointing: boolean }) {
  const arm = useRef<Group>(null);
  useFrame((_, delta) => {
    if (!arm.current) return;
    const raise = side === 1 ? reach : reach * .22;
    arm.current.rotation.z = MathUtils.damp(arm.current.rotation.z, side * (0.18 + raise * 1.05), 5, delta);
    arm.current.rotation.x = MathUtils.damp(arm.current.rotation.x, -raise * .28, 5, delta);
  });
  return (
    <group ref={arm} position={[side * .44, .8, 0]}>
      <mesh position={[0, -.22, 0]} castShadow>
        <capsuleGeometry args={[.105, .32, 6, 14]} />
        <meshStandardMaterial color={JACKET} roughness={.72} />
      </mesh>
      <mesh position={[0, -.48, 0]} rotation={[0, 0, side * .1]} castShadow>
        <capsuleGeometry args={[.085, .24, 6, 12]} />
        <meshStandardMaterial color={JACKET_SHADE} roughness={.75} />
      </mesh>
      <Hand side={side} pointing={pointing} reach={reach} />
    </group>
  );
}

function Chef({ state, target }: Pick<Props, 'state' | 'target'>) {
  const head = useRef<Group>(null);
  const body = useRef<Group>(null);
  const gaze = useRef({ x: 0, y: 0 });
  const time = useRef(0);

  useFrame((_, delta) => {
    time.current += delta;
    const focus = target ? { x: (target.x - .5) * 2, y: (target.y - .5) * 2 } : { x: 0, y: 0 };
    gaze.current.x = MathUtils.damp(gaze.current.x, focus.x, 3.5, delta);
    gaze.current.y = MathUtils.damp(gaze.current.y, focus.y, 3.5, delta);
    if (head.current) {
      const nod = state === 'presenting' ? .08 : state === 'observing' ? -.05 : 0;
      head.current.rotation.y = MathUtils.damp(head.current.rotation.y, gaze.current.x * .42, 4, delta);
      head.current.rotation.x = MathUtils.damp(head.current.rotation.x, -gaze.current.y * .2 + nod, 4, delta);
      head.current.rotation.z = MathUtils.damp(head.current.rotation.z, gaze.current.x * -.06, 3, delta);
    }
    if (body.current) {
      body.current.position.y = Math.sin(time.current * 1.15) * .008;
      body.current.rotation.y = MathUtils.damp(body.current.rotation.y, gaze.current.x * .08, 2.4, delta);
    }
  });

  const reach = state === 'presenting' ? 1 : state === 'reaching' ? .68 : state === 'anticipating' ? .2 : state === 'returning' ? .12 : 0;

  return (
    <group position={[0, -1.02, 0]} scale={1.05}>
      <group ref={body}>
        {/* Jacket and shoulders */}
        <mesh position={[0, .62, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[.4, .58, 8, 24]} />
          <meshStandardMaterial color={JACKET} roughness={.78} />
        </mesh>
        <mesh position={[0, .9, .16]} rotation={[.18, 0, 0]}>
          <boxGeometry args={[.5, .34, .06]} />
          <meshStandardMaterial color={JACKET} roughness={.8} />
        </mesh>
        {[0, .16, .32].map(y => (
          <mesh key={y} position={[0, .74 - y, .38]}>
            <sphereGeometry args={[.026, 10, 8]} />
            <meshStandardMaterial color={BRASS} metalness={.65} roughness={.3} />
          </mesh>
        ))}
        {/* Neck */}
        <mesh position={[0, 1.05, 0]}>
          <cylinderGeometry args={[.12, .14, .16, 18]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={.6} />
        </mesh>
        {/* Collar */}
        <mesh position={[0, 1.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[.16, .035, 8, 24]} />
          <meshStandardMaterial color={TOQUE} roughness={.7} />
        </mesh>
      </group>

      <group ref={head} position={[0, 1.28, 0]}>
        {/* Head */}
        <mesh castShadow>
          <sphereGeometry args={[.3, 32, 24]} />
          <meshStandardMaterial color={SKIN} roughness={.52} />
        </mesh>
        {/* Ears */}
        {[-1, 1].map(side => (
          <mesh key={side} position={[side * .295, .01, 0]} scale={[.6, 1, .8]}>
            <sphereGeometry args={[.075, 16, 12]} />
            <meshStandardMaterial color={SKIN_DARK} roughness={.6} />
          </mesh>
        ))}
        {/* Hairline */}
        <mesh position={[0, .1, -.01]} rotation={[.12, 0, 0]}>
          <sphereGeometry args={[.302, 28, 18, 0, Math.PI * 2, 0, Math.PI * .52]} />
          <meshStandardMaterial color={HAIR} roughness={.72} />
        </mesh>
        {/* Eyes */}
        <Eye x={-.105} target={gaze} />
        <Eye x={.105} target={gaze} />
        {/* Brows */}
        {[-1, 1].map(side => (
          <mesh key={side} position={[side * .105, .145, .262]} rotation={[0, 0, side * -.12]}>
            <boxGeometry args={[.095, .018, .02]} />
            <meshStandardMaterial color={HAIR} roughness={.8} />
          </mesh>
        ))}
        {/* Nose */}
        <mesh position={[0, .005, .3]} scale={[.7, 1, .8]}>
          <sphereGeometry args={[.052, 16, 12]} />
          <meshStandardMaterial color={SKIN_DARK} roughness={.58} />
        </mesh>
        {/* Moustache */}
        {[-1, 1].map(side => (
          <mesh key={side} position={[side * .07, -.075, .285]} rotation={[0, side * .28, side * -.22]} scale={[1.25, .55, .5]}>
            <sphereGeometry args={[.075, 16, 10]} />
            <meshStandardMaterial color={HAIR} roughness={.75} />
          </mesh>
        ))}
        {/* Smile */}
        <mesh position={[0, -.13, .268]} rotation={[0, 0, Math.PI]}>
          <torusGeometry args={[.062, .008, 6, 20, Math.PI]} />
          <meshStandardMaterial color="#5b2f24" roughness={.6} />
        </mesh>
        {/* Toque */}
        <group position={[0, .36, 0]}>
          <mesh position={[0, -.04, 0]} castShadow>
            <cylinderGeometry args={[.255, .285, .16, 28]} />
            <meshStandardMaterial color={TOQUE} roughness={.82} />
          </mesh>
          {[[-.12, .1, 0], [.12, .1, 0], [0, .14, .04], [0, .09, -.1]].map(([x, y, z], index) => (
            <mesh key={index} position={[x, y, z]} castShadow>
              <sphereGeometry args={[.15, 20, 16]} />
              <meshStandardMaterial color={TOQUE} roughness={.85} />
            </mesh>
          ))}
        </group>
      </group>

      <Arm side={-1} reach={reach} pointing={false} />
      <Arm side={1} reach={reach} pointing={state === 'presenting'} />
    </group>
  );
}

function Ready({ onFailure }: Pick<Props, 'onFailure'>) {
  const gl = useThree(state => state.gl);
  const sent = useRef(false);
  useFrame(() => {
    if (sent.current) return;
    sent.current = true;
    requestAnimationFrame(() => {
      if (gl.getContext().isContextLost()) onFailure?.();
    });
  });
  return null;
}

export default function ChefStage({ state, target, quality, onFailure }: Props) {
  return (
    <Canvas
      camera={{ position: [0, .55, 3.1], fov: 34 }}
      dpr={quality === 'high' ? [1, 1.6] : [1, 1.25]}
      gl={{ alpha: true, antialias: quality !== 'low', powerPreference: 'low-power' }}
      shadows={quality === 'high'}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener('webglcontextlost', event => { event.preventDefault(); onFailure?.(); });
      }}
    >
      <ambientLight intensity={1.1} />
      <directionalLight position={[2.4, 3.2, 3]} intensity={2.2} color="#ffe6c2" castShadow={quality === 'high'} />
      <directionalLight position={[-2.6, 1.4, -1.8]} intensity={.9} color="#8fb3c9" />
      <pointLight position={[0, 1.2, 2]} intensity={1.1} color="#ffd7a1" />
      <Chef state={state} target={target} />
      <Ready onFailure={onFailure} />
    </Canvas>
  );
}
