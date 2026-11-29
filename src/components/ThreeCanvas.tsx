import { useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { motion, useReducedMotion } from 'motion/react';
import { MathUtils, PMREMGenerator, Vector2 } from 'three';
import type { Group } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { LIGHTS } from '../data/table';
import type { Hotspot, LightMode } from '../data/table';
import { useRenderQuality } from '../hooks/use-render-quality';

type Props = {
  angle: number; zoom?: number; light: LightMode; hotspot: Hotspot;
  onSelect: (value: Hotspot) => void; onReady: () => void; onFailure: () => void;
};

const profile = (pairs: number[][]) => pairs.map(([radius, y]) => new Vector2(radius, y));
const platter = profile([[0,.05],[1.1,.05],[1.34,.08],[1.48,.16],[1.53,.22],[1.535,.25],[1.52,.26],[1.49,.25],[1.48,.22],[1.45,.21],[1.43,.22],[1.40,.19],[1.29,.14],[1.12,.12],[0,.12]]);
const foot = profile([[.88,.062],[.90,.018],[.88,0],[.84,0],[.82,.036],[.80,.06]]);
const katori = profile([[0,0],[.21,0],[.23,.02],[.22,.04],[.26,.06],[.33,.13],[.4,.23],[.44,.34],[.447,.4],[.458,.41],[.45,.425],[.432,.425],[.428,.39],[.419,.34],[.38,.24],[.315,.155],[.24,.094],[.17,.071],[0,.067]]);
const spoon = profile([[0,0],[.22,.018],[.38,.046],[.51,.088],[.52,.097],[.5,.106],[.38,.066],[.22,.038],[0,.025]]);

function Studio({ onReady, onFailure }: Pick<Props, 'onReady' | 'onFailure'>) {
  const { scene, gl, invalidate } = useThree();
  const ready = useRef(false);
  const frame = useRef(0);
  useEffect(() => {
    const studio = new RoomEnvironment();
    const generator = new PMREMGenerator(gl);
    const environment = generator.fromScene(studio, .035);
    scene.environment = environment.texture;
    generator.dispose();
    studio.dispose();
    invalidate();
    const lost = (event: Event) => { event.preventDefault(); onFailure(); };
    gl.domElement.addEventListener('webglcontextlost', lost);
    return () => {
      gl.domElement.removeEventListener('webglcontextlost', lost);
      cancelAnimationFrame(frame.current);
      ready.current = false;
      scene.environment = null;
      environment.dispose();
    };
  }, [scene, gl, invalidate, onFailure]);

  useFrame(() => {
    if (ready.current || !scene.environment) return;
    ready.current = true;
    frame.current = requestAnimationFrame(() => {
      if (gl.getContext().isContextLost() || !gl.info.render.triangles) onFailure();
      else onReady();
    });
  });
  return null;
}

function Brassware({ angle, zoom = 1, hotspot, onSelect, segments }: Pick<Props, 'angle' | 'zoom' | 'hotspot' | 'onSelect'> & {segments: number}) {
  const group = useRef<Group>(null);
  const reduced = useReducedMotion();
  useFrame((state, dt) => {
    const model = group.current;
    if (!model) return;
    const damping = reduced ? 1 : 1 - Math.exp(-14 * Math.min(dt, .08));
    model.rotation.y = MathUtils.lerp(model.rotation.y, angle, damping);
    model.scale.setScalar(MathUtils.lerp(model.scale.x, zoom, damping));
    if (Math.abs(model.rotation.y - angle) > .001 || Math.abs(model.scale.x - zoom) > .001) state.invalidate();
  });
  const finish = (id: Hotspot) => ({ metalness: .92, roughness: hotspot === id ? .20 : .32,
    color: id === 'bowl' ? '#c88155' : '#d5a262', envMapIntensity: hotspot === id ? 1.25 : 1.05 });
  return <group ref={group}>
    <mesh castShadow receiveShadow onClick={event => { if (event.delta < 5) onSelect('rim'); }}>
      <latheGeometry args={[platter, segments]} /><meshStandardMaterial {...finish('rim')} />
    </mesh>
    <mesh castShadow onClick={event => { event.stopPropagation(); if (event.delta < 5) onSelect('foot'); }}>
      <latheGeometry args={[foot, segments]} /><meshStandardMaterial {...finish('foot')} />
    </mesh>
    {[[.20,-.62,.91],[-.72,-.24,1.07]].map(([x,z,scale]) =>
      <group key={x} position={[x,.122,z]} scale={scale}>
        <mesh castShadow receiveShadow onClick={event => { event.stopPropagation(); if (event.delta < 5) onSelect('bowl'); }}>
          <latheGeometry args={[katori, segments]} /><meshStandardMaterial {...finish('bowl')} />
        </mesh>
      </group>)}
    <group position={[.61,.14,.47]} rotation={[0,-.32,0]}>
      <mesh scale={[.38,.48,.59]} castShadow><latheGeometry args={[spoon, segments / 2]} /><meshStandardMaterial color="#edc38b" metalness={.96} roughness={.18} /></mesh>
      <mesh position={[0,.058,-.565]} rotation={[.04,0,0]} scale={[.043,.018,.36]} castShadow>
        <sphereGeometry args={[1,16,8]} /><meshStandardMaterial color="#dcb078" metalness={.9} roughness={.22} />
      </mesh>
    </group>
  </group>;
}

export default function ThreeCanvas({ angle, light, zoom, hotspot, onSelect, onFailure, onReady }: Props) {
  const [dragAngle, setDragAngle] = useState(0);
  const quality = useRenderQuality();
  const style = LIGHTS[light];
  const high = quality === 'high';
  const balanced = quality === 'balanced';
  return <motion.div className="scene-interaction" style={{ height: '100%', touchAction: 'pan-y pinch-zoom', cursor: 'grab' }}
    onPan={(_, info) => { if (Math.abs(info.offset.x) > Math.abs(info.offset.y)) setDragAngle(value => value + info.delta.x * .014); }}>
    <Canvas camera={{ position: [.2,2.9,3.65], fov: 42 }} dpr={high ? [1,1.65] : balanced ? [1,1.25] : 1}
      shadows={high} frameloop="demand" gl={{ alpha: false, antialias: high || balanced, powerPreference: 'low-power' }}
      fallback={null} aria-label="3D brass thali platter, copper bowls and serving spoon. Drag to rotate.">
      <color attach="background" args={['#5e4233']} />
      <hemisphereLight args={[style.fill, '#372218', 1.65]} />
      <directionalLight position={[-2.5,4,2]} color={style.color} intensity={style.intensity} castShadow={high}
        shadow-mapSize={[512,512]} shadow-normalBias={.012} shadow-camera-left={-2} shadow-camera-right={2} shadow-camera-top={2} shadow-camera-bottom={-2} />
      <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.005,0]} receiveShadow>
        <planeGeometry args={[60,60]} /><meshStandardMaterial color="#5b4034" roughness={.94} />
      </mesh>
      <Brassware angle={angle + dragAngle} zoom={zoom} hotspot={hotspot} onSelect={onSelect} segments={high ? 128 : balanced ? 80 : 48} />
      <Studio onReady={onReady} onFailure={onFailure} />
    </Canvas>
  </motion.div>;
}
