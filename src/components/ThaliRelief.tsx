import { useEffect, useRef } from 'react';
import type { MotionValue } from 'motion/react';
import {
  AmbientLight, CanvasTexture, Color, DataTexture, DirectionalLight, EquirectangularReflectionMapping, MathUtils,
  Mesh, MeshStandardMaterial, PerspectiveCamera, PlaneGeometry, Scene, SRGBColorSpace,
  WebGLRenderer,
} from 'three';

type Props = {
  photo: HTMLImageElement;
  quality: 'high' | 'balanced';
  horizontal: MotionValue<number>;
  vertical: MotionValue<number>;
  scroll: MotionValue<number>;
  onReady: () => void;
  onFailure: () => void;
};

// The photograph is projected onto a relief mesh. The centres and elliptical
// radii follow the rims in the source image, in normalized photograph coordinates.
const vessels = [
  [.423,.319,.111,.105], [.559,.228,.089,.082], [.724,.269,.105,.113],
  [.867,.383,.074,.096], [.935,.531,.065,.097], [.427,.543,.14,.16],
] as const;

function radial(x: number, y: number, cx: number, cy: number, rx: number, ry: number) {
  return Math.hypot((x - cx) / rx, (y - cy) / ry);
}

function studioEnvironment() {
  const w = 64, h = 32;
  const pixels = new Uint8Array(w * h * 4);
  for (let i = 0; i < w*h; i++) {
    const x = (i % w) / w, y = Math.floor(i / w) / h;
    const softbox = Math.exp(-((x-.18)**2/.014 + (y-.66)**2/.05));
    const rim = Math.exp(-((x-.75)**2/.004 + (y-.46)**2/.13));
    pixels.set([32+208*softbox+55*rim,24+194*softbox+41*rim,20+162*softbox+28*rim,255], i*4);
  }
  const env = new DataTexture(pixels, w, h);
  env.mapping = EquirectangularReflectionMapping;
  env.colorSpace = SRGBColorSpace;
  env.needsUpdate = true;
  return env;
}

function modelSurface(quality: Props['quality'], mobile: boolean, ratio: number) {
  const divisions = quality === 'high' ? 170 : 94;
  const geometry = new PlaneGeometry(ratio * 2, 2, divisions, Math.round(divisions / ratio));
  const { position, uv } = geometry.attributes;
  for (let i = 0; i < position.count; i++) {
    const u = uv.getX(i), v = 1-uv.getY(i);
    const x = mobile ? (225+u*1311)/1536 : u;
    const y = mobile ? (76+v*948)/1024 : v;
    const pan = radial(x,y,.658,.526,.445,.42);
    const platter = MathUtils.smoothstep(1.02-pan,0,.08);
    let serving = 0;
    for (const [cx,cy,rx,ry] of vessels) {
      const d = radial(x,y,cx,cy,rx,ry);
      const body = MathUtils.smoothstep(1-d,0,.3);
      const rim = Math.exp(-((d-.83)**2)/.007);
      serving = Math.max(serving, body*.11 + rim*.013);
    }
    const rice = Math.max(0,1-radial(x,y,.646,.47,.144,.141)**2)*.17;
    const bread = Math.max(0,1-radial(x,y,.683,.72,.3,.155)**2)*.075;
    const tumbler = MathUtils.smoothstep(1-radial(x,y,.952,.139,.104,.205),0,.17)*.135;
    const z = platter*.04 + Math.max(serving,rice,bread,tumbler);
    // Preserve the original projection at the resting camera distance.
    const perspective = (3-z)/3;
    position.setXYZ(i,position.getX(i)*perspective,position.getY(i)*perspective,z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export default function ThaliRelief({ photo, quality, horizontal, vertical, scroll, onReady, onFailure }: Props) {
  const container = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = container.current;
    if (!host) return;
    // A responsive <img> reports density-corrected intrinsic dimensions. WebGL
    // uploads its decoded pixel dimensions, so copying to an explicitly sized
    // canvas avoids allocating texture storage smaller than the uploaded image.
    const backing = document.createElement('canvas');
    const ratio = photo.naturalWidth / photo.naturalHeight;
    backing.width = Math.min(photo.naturalWidth, quality === 'high' ? 1536 : 960);
    backing.height = Math.max(1, Math.round(backing.width / ratio));
    const context = backing.getContext('2d');
    if (!context) { onFailure(); return; }
    context.drawImage(photo, 0, 0, backing.width, backing.height);
    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: quality === 'high', powerPreference: 'low-power' });
    } catch { onFailure(); return; }
    const canvas = renderer.domElement;
    host.appendChild(canvas);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality === 'high' ? 1.5 : 1.15));
    const scene = new Scene();
    const env = studioEnvironment();
    scene.environment = env;
    const map = new CanvasTexture(backing);
    map.colorSpace = SRGBColorSpace;
    map.needsUpdate = true;
    const geometry = modelSurface(quality, photo.currentSrc.includes('thali-mobile'), ratio);
    const material = new MeshStandardMaterial({ map, roughness: .74, metalness: .015, envMapIntensity: .13 });
    const mesh = new Mesh(geometry, material);
    scene.add(mesh, new AmbientLight(new Color('white'), Math.PI*.96));
    const lamp = new DirectionalLight('#ffdfb8', .17);
    lamp.position.set(-1.3,2,2);
    scene.add(lamp);
    const camera = new PerspectiveCamera(36.87,1,.1,12);
    let visible = true, disposed = false, frame = 0, ready = false;
    let yaw = -.1, elevation = .04;
    const draw = () => {
      frame = 0;
      if (disposed || !visible || document.hidden || renderer.getContext().isContextLost()) return;
      const targetX = horizontal.get()*.2;
      const targetY = -vertical.get()*.1 + scroll.get()*.16;
      yaw = MathUtils.lerp(yaw,targetX,.12);
      elevation = MathUtils.lerp(elevation,targetY,.12);
      camera.position.set(yaw, elevation, 3);
      camera.lookAt(0,0,.02);
      try { renderer.render(scene,camera); } catch { onFailure(); return; }
      if (!ready) { ready = true; onReady(); }
      if (Math.abs(yaw-targetX)+Math.abs(elevation-targetY)>.0003) schedule();
    };
    const schedule = () => {
      if (!disposed && !frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
    };
    const resize = () => {
      const w = host.clientWidth, h = host.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w,h,false);
      camera.aspect = w/h;
      camera.fov = MathUtils.radToDeg(2*Math.atan(Math.min(1,ratio/camera.aspect)*.983/3));
      camera.updateProjectionMatrix();
      schedule();
    };
    const resized = new ResizeObserver(resize);
    resized.observe(host);
    const observer = new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; schedule(); });
    observer.observe(host);
    const subscriptions = [horizontal,vertical,scroll].map(value => value.on('change',schedule));
    const lost = (event: Event) => { event.preventDefault(); onFailure(); };
    canvas.addEventListener('webglcontextlost', lost);
    document.addEventListener('visibilitychange', schedule);
    resize();
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      subscriptions.forEach(stop => stop());
      document.removeEventListener('visibilitychange',schedule);
      canvas.removeEventListener('webglcontextlost',lost);
      resized.disconnect(); observer.disconnect();
      geometry.dispose(); material.dispose(); map.dispose(); env.dispose();
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    };
  }, [photo,quality,horizontal,vertical,scroll,onReady,onFailure]);
  return <div className="cover-relief" ref={container} aria-hidden="true" />;
}
