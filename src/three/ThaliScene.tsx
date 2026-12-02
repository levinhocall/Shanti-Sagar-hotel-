import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader, useThree } from '@react-three/fiber';
import {
  AdditiveBlending,
  Color,
  DataTexture,
  LatheGeometry,
  LinearFilter,
  MathUtils,
  Object3D,
  RepeatWrapping,
  SRGBColorSpace,
  TextureLoader,
  Vector2,
} from 'three';
import type { Group, InstancedMesh, Points } from 'three';
import { LIGHTS } from '../data/table';
import type { Hotspot, LightMode } from '../data/table';
import type { QualityTier } from './quality';

const bowl = [[0, 0], [.33, 0], [.38, .06], [.43, .16], [.45, .25], [.44, .27], [.415, .25], [.385, .14], [.32, .06], [0, .06]]
  .map(([x, y]) => new Vector2(x, y));
const brass = '#c9a15f';
const rotation = -Math.PI / 2;
const bowls = [
  { id: 'paneer', position: [-.65, 0, -.57] },
  { id: 'dal', position: [.50, 0, -.63] },
  { id: 'rice', position: [.83, 0, .35] },
] as const;
const textureFiles = ['paneer', 'dal', 'rice', 'naan'].map(name => `/images/v4/table-${name}.webp`);

function surfaceTexture(size: number) {
  const pixels = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const index = (y * size + x) * 4;
      const noise = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
      const waves = Math.sin(x * .62 + Math.cos(y * .35) * 4) * 23;
      const tone = Math.round(190 + waves + ((noise - Math.floor(noise)) - .5) * 75);
      pixels.set([tone, tone, tone, 255], index);
    }
  }
  const texture = new DataTexture(pixels, size, size);
  texture.magFilter = LinearFilter;
  texture.minFilter = LinearFilter;
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(2, 2);
  texture.needsUpdate = true;
  return texture;
}

function servingSurface() {
  const profile = [[.39, .195], [.392, .216], [.33, .232], [.22, .25], [0, .26]]
    .map(([x, y]) => new Vector2(x, y));
  const surface = new LatheGeometry(profile, 40);
  const { position, uv } = surface.attributes;
  for (let vertex = 0; vertex < uv.count; vertex++) {
    uv.setXY(vertex, position.getX(vertex) / .8 + .5, position.getZ(vertex) / .8 + .5);
  }
  return surface;
}

function Grains({ kind }: { kind: Hotspot }) {
  const meshes = useRef<InstancedMesh>(null);
  const invalidate = useThree(state => state.invalidate);
  const count = kind === 'rice' ? 112 : kind === 'dal' ? 24 : 12;

  useEffect(() => {
    const mesh = meshes.current;
    if (!mesh) return;
    const grain = new Object3D();
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996;
      const radius = .34 * Math.sqrt((i + .5) / count);
      const y = kind === 'rice' ? .23 + .135 * (1 - radius / .36) : .235;
      grain.position.set(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      grain.rotation.set(i * 1.17, i * 1.42, i * .77);
      grain.scale.setScalar(.76 + (i % 6) * .065);
      grain.updateMatrix();
      mesh.setMatrixAt(i, grain.matrix);
      mesh.setColorAt(i, new Color(kind === 'rice' ? (i % 9 === 0 ? '#e4ac55' : '#f4e8cc') :
        kind === 'dal' ? (i % 2 ? '#644118' : '#60703b') : (i % 4 ? '#e2a367' : '#f0c891')));
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
    invalidate();
  }, [count, kind, invalidate]);

  return (
    <instancedMesh ref={meshes} args={[undefined, undefined, count]}>
      {kind === 'paneer' ? <boxGeometry args={[.106, .087, .098]} /> :
        <sphereGeometry args={[1, 7, 5]} onUpdate={geometry => geometry.scale(kind === 'rice' ? .019 : .015, .011, kind === 'rice' ? .055 : .024)} />}
      <meshStandardMaterial roughness={.69} />
    </instancedMesh>
  );
}

/** A cheap, warm steam plume. Only mounted on capable devices. */
function Steam({ count = 42 }: { count?: number }) {
  const ref = useRef<Points>(null);
  const seeds = useMemo(() => Array.from({ length: count }, () => ({
    x: (Math.random() - .5) * .95,
    z: (Math.random() - .5) * .95,
    offset: Math.random(),
    speed: .18 + Math.random() * .12,
    drift: Math.random() * Math.PI * 2,
  })), [count]);
  const positions = useMemo(() => new Float32Array(count * 3), [count]);
  const invalidate = useThree(state => state.invalidate);

  useFrame(() => {
    const geometry = ref.current?.geometry;
    if (!geometry) return;
    const attribute = geometry.getAttribute('position');
    const time = performance.now() / 1000;
    for (let index = 0; index < count; index++) {
      const seed = seeds[index];
      const life = (time * seed.speed + seed.offset) % 1;
      positions[index * 3] = seed.x + Math.sin(time * .6 + seed.drift) * .045 * life;
      positions[index * 3 + 1] = .3 + life * .62;
      positions[index * 3 + 2] = seed.z + Math.cos(time * .5 + seed.drift) * .045 * life;
    }
    attribute.needsUpdate = true;
    invalidate();
  });

  return (
    <points ref={ref} frustumCulled={false} raycast={() => null}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={.026} color="#fff1d6" transparent opacity={.17} depthWrite={false} blending={AdditiveBlending} sizeAttenuation />
    </points>
  );
}

type ServingGroupProps = {
  angle: number;
  children: React.ReactNode;
  dragging: React.MutableRefObject<boolean>;
  autoRotate: boolean;
  reduced: boolean;
};

function ServingGroup({ angle, children, dragging, autoRotate, reduced }: ServingGroupProps) {
  const group = useRef<Group>(null);
  const drift = useRef(0);
  useFrame((state, delta) => {
    const model = group.current;
    if (!model) return;
    if (autoRotate && !reduced && !dragging.current) drift.current += delta * .14;
    const target = angle + drift.current;
    const previous = model.rotation.y;
    model.rotation.y = dragging.current || reduced ? target : MathUtils.damp(previous, target, 12, delta);
    if (Math.abs(model.rotation.y - target) > .002) state.invalidate();
  });
  return <group ref={group}>{children}</group>;
}

function Readiness({ onReady, onFailure }: { onReady?: () => void; onFailure?: () => void }) {
  const gl = useThree(state => state.gl);
  const sent = useRef(false);
  const frame = useRef(0);
  useFrame(() => {
    if (sent.current) return;
    sent.current = true;
    frame.current = requestAnimationFrame(() => {
      if (gl.getContext().isContextLost()) onFailure?.();
      else if (gl.info.render.triangles > 0) onReady?.();
      else onFailure?.();
    });
  });
  useEffect(() => {
    const lost = (event: Event) => { event.preventDefault(); onFailure?.(); };
    const restored = () => onFailure?.();
    gl.domElement.addEventListener('webglcontextlost', lost);
    gl.domElement.addEventListener('webglcontextrestored', restored);
    return () => {
      cancelAnimationFrame(frame.current);
      gl.domElement.removeEventListener('webglcontextlost', lost);
      gl.domElement.removeEventListener('webglcontextrestored', restored);
    };
  }, [gl, onFailure]);
  return null;
}

function CameraParallax({ enabled }: { enabled: boolean }) {
  useFrame(({ camera, pointer }, delta) => {
    if (!enabled) return;
    camera.position.x = MathUtils.damp(camera.position.x, pointer.x * .38, 2.4, delta);
    camera.position.y = MathUtils.damp(camera.position.y, 3.7 + pointer.y * .16, 2.4, delta);
    camera.lookAt(0, .05, 0);
  });
  return null;
}

export type ThaliSceneProps = {
  angle: number;
  light: LightMode;
  hotspot: Hotspot;
  quality: QualityTier;
  reduced: boolean;
  presentation?: boolean;
  onSelect?: (value: Hotspot) => void;
  onReady?: () => void;
  onFailure?: () => void;
  dragging?: React.MutableRefObject<boolean>;
};

/** Shared thali content. Must be rendered inside a <Canvas>. */
export function ThaliScene({
  angle, light, hotspot, quality, reduced, presentation = false,
  onSelect, onReady, onFailure, dragging,
}: ThaliSceneProps) {
  const gl = useThree(state => state.gl);
  const texture = useMemo(() => surfaceTexture(96), []);
  const foodMaps = useLoader(TextureLoader, textureFiles);
  const foodSurface = useMemo(servingSurface, []);
  const dragRef = useRef(false);
  const isDragging = dragging ?? dragRef;
  const lightStyle = LIGHTS[light];
  const compact = quality === 'low';

  useEffect(() => {
    const maxAnisotropy = gl.capabilities.getMaxAnisotropy();
    const limit = compact ? 1 : Math.min(4, maxAnisotropy);
    for (const map of foodMaps) {
      map.colorSpace = SRGBColorSpace;
      map.anisotropy = limit;
      map.needsUpdate = true;
    }
  }, [foodMaps, compact, gl]);

  useEffect(() => () => foodSurface.dispose(), [foodSurface]);
  useEffect(() => () => texture.dispose(), [texture]);

  return (
    <>
      <hemisphereLight args={[lightStyle.fill, '#3f2419', 1.15]} />
      <directionalLight position={[2.4, 5.2, 3.2]} color={lightStyle.color} intensity={lightStyle.intensity}
        castShadow={quality !== 'low'} shadow-mapSize={quality === 'high' ? [768, 768] : [384, 384]} shadow-normalBias={.027}
        shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} />
      <directionalLight position={[-3, 1.2, -4]} color="#d3b589" intensity={1.2} />
      <directionalLight position={[0, 2.4, -3]} color="#8fb3c9" intensity={.5} />
      {!presentation && <mesh position={[0, -.225, 0]} rotation={[rotation, 0, 0]} receiveShadow>
        <planeGeometry args={[50, 50]} />
        <meshStandardMaterial color="#2c241d" roughness={.96} bumpMap={texture} bumpScale={.012} />
      </mesh>}
      <ServingGroup angle={angle} dragging={isDragging} autoRotate={presentation} reduced={reduced}>
        <mesh position={[0, -.14, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[1.55, 1.49, .14, 64]} />
          <meshStandardMaterial color={brass} metalness={.62} roughness={.34} roughnessMap={texture} bumpMap={texture} bumpScale={.012} />
        </mesh>
        {[1.49, 1.54].map(radius => <mesh key={radius} rotation={[rotation, 0, 0]} position={[0, -.056, 0]}>
          <torusGeometry args={[radius, .024, 8, 64]} />
          <meshStandardMaterial color="#efc57f" metalness={.62} roughness={.24} />
        </mesh>)}
        {bowls.map(({ id, position }, index) => (
          <group position={[...position]} key={id} onClick={onSelect ? event => { event.stopPropagation(); if (!isDragging.current) onSelect(id); } : undefined}>
            <mesh castShadow>
              <latheGeometry args={[bowl, 40]} />
              <meshStandardMaterial color={brass} metalness={.6} roughness={.34} bumpMap={texture} bumpScale={.01} />
            </mesh>
            <mesh receiveShadow geometry={foodSurface}>
              <meshStandardMaterial map={foodMaps[index]} roughness={.58} roughnessMap={texture} bumpMap={texture} bumpScale={.017} />
            </mesh>
            {id === 'rice' && <Grains kind={id} />}
            {id === 'paneer' && <mesh rotation={[rotation, 0, -.3]} position={[.025, .265, -.015]}>
              <torusGeometry args={[.155, .007, 6, 32, 4.2]} />
              <meshStandardMaterial color="#fee2a9" roughness={.4} />
            </mesh>}
            <mesh rotation={[rotation, 0, 0]} position={[0, .268, 0]}>
              <torusGeometry args={[.446, .015, 7, 40]} />
              <meshStandardMaterial color={hotspot === id ? '#fff0b2' : '#cca264'} emissive={hotspot === id ? '#916519' : '#000000'} emissiveIntensity={.45} metalness={.45} roughness={.28} />
            </mesh>
          </group>
        ))}
        {[0, 1, 2].map(i => <mesh key={i} position={[-.62 + i * .082, i * .032, .55]} rotation={[.04, 0, i * .12]} scale={[.54, .056, .38]} castShadow receiveShadow>
          <sphereGeometry args={[1, 30, 12]} />
          <meshStandardMaterial map={foodMaps[3]} color={i % 2 ? '#cfac82' : '#ffe6bc'} roughness={.88} bumpMap={texture} bumpScale={.04} />
        </mesh>)}
        {Array.from({ length: 14 }, (_, i) => <mesh key={i} position={[-.91 + (i % 5) * .109, .091 + (i % 2) * .012, .38 + Math.floor(i / 5) * .109]}
          rotation={[0, i, 0]} scale={[.03 + (i % 3) * .012, .008, .018]}>
          <sphereGeometry args={[1, 8, 5]} />
          <meshStandardMaterial color={i % 3 === 0 ? '#604224' : '#995d33'} roughness={.9} />
        </mesh>)}
        {Array.from({ length: 7 }, (_, i) => <mesh key={i} position={[.09 + Math.cos(i * 1.7) * .13, .015 + i * .003, .81 + Math.sin(i * 1.7) * .14]}
          rotation={[0, i, 0]} scale={[.13, .024, .052]}>
          <sphereGeometry args={[1, 12, 6]} />
          <meshStandardMaterial color={i % 2 ? '#526132' : '#718545'} />
        </mesh>)}
        {quality !== 'low' && <Steam />}
      </ServingGroup>
      <CameraParallax enabled={presentation && !reduced} />
      <Readiness onReady={onReady} onFailure={onFailure} />
    </>
  );
}
