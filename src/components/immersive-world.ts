import {
  ACESFilmicToneMapping, AmbientLight, DataTexture, DirectionalLight, EquirectangularReflectionMapping, FloatType, Group, HemisphereLight,
  MathUtils, Mesh, PerspectiveCamera, PlaneGeometry, PMREMGenerator, Scene,
  RGBAFormat, ShadowMaterial, WebGLRenderer,
} from 'three';
import type { RenderQuality } from '../hooks/use-render-quality';
import { createImmersiveObjects } from './ImmersiveObjects';

const presets = {
  ultra: { dpr: 1.8, fps: 48, shadow: 1024 },
  high: { dpr: 1.5, fps: 40, shadow: 768 },
  balanced: { dpr: 1.15, fps: 30, shadow: 512 },
  low: { dpr: .85, fps: 20, shadow: 0 },
};

type RenderTier = keyof typeof presets;
type Stage = { element: HTMLElement; rect: DOMRect; clip: { x: number; y: number; w: number; h: number } };

// Two photographic strip lights and a warm broad key reflected in dark wood.
function studioReflection() {
  const width = 128, height = 64;
  const pixels = new Float32Array(width * height * 4);
  for (let i = 0; i < width * height; i++) {
    const u = (i % width + .5) / width;
    const v = (Math.floor(i/width) + .5) / height;
    const strip = (x: number, y: number, w: number, h: number) =>
      Math.exp(-Math.pow((u-x)/w, 4)-Math.pow((v-y)/h, 4));
    const key = strip(.28,.72,.09,.1);
    const rim = strip(.72,.6,.021,.16);
    const fill = strip(.94,.67,.047,.06);
    const ambient = .025 + .08 * Math.max(0, v);
    pixels.set([
      ambient + key*4.5 + rim*3.7 + fill*1.75,
      ambient*.79 + key*3.5 + rim*2.1 + fill*1.7,
      ambient*.67 + key*2.55 + rim*1.09 + fill*1.5, 1,
    ], i*4);
  }
  const texture = new DataTexture(pixels,width,height,RGBAFormat,FloatType);
  texture.mapping = EquirectangularReflectionMapping;
  texture.needsUpdate = true;
  return texture;
}

export function mountImmersiveWorld(host: HTMLDivElement, quality: Exclude<RenderQuality, 'fallback'>) {
  const canvas = document.createElement('canvas');
  const options: WebGLContextAttributes = { alpha: true, antialias: quality === 'ultra' || quality === 'high',
    depth: true, stencil: false, premultipliedAlpha: true, powerPreference: quality === 'ultra' ? 'high-performance' : 'low-power' };
  const context = canvas.getContext('webgl2', options);
  if (!context) { host.dataset.state = 'fallback'; return () => {}; }
  const debug = context.getExtension('WEBGL_debug_renderer_info');
  const device = debug ? String(context.getParameter(debug.UNMASKED_RENDERER_WEBGL)) : '';
  const software = /swiftshader|llvmpipe|software rasterizer/i.test(device);
  const tier: RenderTier = software ? 'low' : quality;
  const preset = presets[tier];
  const renderer = new WebGLRenderer({ ...options, canvas, context });
  renderer.setClearColor(0,0);
  renderer.autoClear = false;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  renderer.shadowMap.enabled = preset.shadow > 0;
  host.appendChild(canvas);
  const scene = new Scene();
  const camera = new PerspectiveCamera(43,1,.1,35);
  const light = new DirectionalLight('#ffdfba',2.28);
  light.position.set(-2.4,4.4,-.7);
  light.castShadow = preset.shadow > 0;
  if (preset.shadow) light.shadow.mapSize.set(preset.shadow,preset.shadow);
  light.shadow.bias = -.001;
  light.shadow.camera.left = -2.6;
  light.shadow.camera.right = 2.6;
  light.shadow.camera.top = 2.6;
  light.shadow.camera.bottom = -2.6;
  const rim = new DirectionalLight('#ffd8a4',.72);
  rim.position.set(2.8,2,-3);
  scene.add(light,rim,new AmbientLight('#f5dfc9',.23),new HemisphereLight('#ffecd8','#7e5035',.72));
  const studio = studioReflection();
  const environment = () => {
    const pmrem = new PMREMGenerator(renderer);
    try { return pmrem.fromEquirectangular(studio); } finally { pmrem.dispose(); }
  };
  let env = environment();
  scene.environment = env.texture;
  scene.environmentIntensity = .86;

  const shadowFloor = new Mesh(new PlaneGeometry(16,16),new ShadowMaterial({ opacity: .33 }));
  shadowFloor.rotation.x = -Math.PI/2;
  shadowFloor.position.y = -.023;
  shadowFloor.receiveShadow = true;
  const base = new Group();
  const objects = createImmersiveObjects(renderer.capabilities.getMaxAnisotropy(), schedule);
  base.add(objects.group);
  scene.add(base,shadowFloor);
  let dpr = Math.min(devicePixelRatio,preset.dpr);
  let width = 0, height = 0, frame = 0, lastFrame = 0, animatedTime = 0;
  let disposed = false, lost = false, dirty = true, needsScan = true;
  let slow = 0, pointerX = 0, pointerY = 0, currentX = 0, currentY = 0, restoreTimer = 0;
  let stages: HTMLElement[] = [], visible: Stage[] = [];
  let previousTime = 0;
  const resizeObserver = new ResizeObserver(() => invalidate());
  const visibility = new IntersectionObserver(() => invalidate());
  const mark = (el: HTMLElement, ready: boolean) => {
    if (ready) { if (el.dataset.immersiveReady !== 'true') el.dataset.immersiveReady = 'true'; }
    else delete el.dataset.immersiveReady;
  };
  function scan() {
    const next = Array.from(document.querySelectorAll<HTMLElement>('[data-immersive]')).filter(e => e.dataset.immersive);
    for (const el of stages) if (!next.includes(el)) { resizeObserver.unobserve(el); visibility.unobserve(el); mark(el,false); }
    for (const el of next) if (!stages.includes(el)) { resizeObserver.observe(el); visibility.observe(el); }
    stages = next;
    needsScan = false;
  }
  function layout() {
    if (needsScan) scan();
    const box = host.getBoundingClientRect();
    if (box.width !== width || box.height !== height || renderer.getPixelRatio() !== dpr) {
      width = box.width; height = box.height;
      renderer.setPixelRatio(dpr);
      renderer.setSize(Math.max(1,width),Math.max(1,height),false);
    }
    const headerEdge = Math.max(0,document.querySelector('.cover-masthead')?.getBoundingClientRect().bottom ?? 0);
    visible = stages.flatMap(element => {
      const rect = element.getBoundingClientRect();
      const x = Math.max(0,rect.left), right = Math.min(width,rect.right);
      const top = Math.max(headerEdge,rect.top), bottom = Math.min(height,rect.bottom);
      return right>x && bottom>top ? [{element,rect,clip:{x,y:height-bottom,w:right-x,h:bottom-top}}] : [];
    });
    dirty = false;
  }
  function clearFrame() {
    renderer.setScissorTest(false);
    renderer.setViewport(0,0,width,height);
    renderer.clear(true,true,true);
  }
  function schedule() {
    if (!disposed && !lost && !document.hidden && !frame) frame = requestAnimationFrame(draw);
  }
  function invalidate() { dirty = true; schedule(); }
  function draw(now: number) {
    frame = 0;
    if (disposed || lost || document.hidden) return;
    const elapsed = Math.min(now-(previousTime || now),100);
    if (!dirty && now-lastFrame < 1000/preset.fps-1) { schedule(); return; }
    if (dirty) layout();
    if (document.querySelector("dialog[open]")) { previousTime = 0; return; }
    clearFrame();
    if (!visible.length) { host.dataset.state = 'offscreen'; previousTime=0; return; }
    animatedTime += elapsed/1000;
    previousTime = lastFrame = now;
    currentX = tier === 'low' ? pointerX : MathUtils.damp(currentX,pointerX,4,elapsed/1000);
    currentY = tier === 'low' ? pointerY : MathUtils.damp(currentY,pointerY,4,elapsed/1000);
    renderer.setScissorTest(true);
    let dominant = visible[0], triangles=0, calls=0;
    try {
      for (const view of visible) {
        const { element, rect, clip } = view;
        if (clip.w*clip.h>dominant.clip.w*dominant.clip.h) dominant=view;
        const kind = element.dataset.immersive!;
        const sweep = MathUtils.clamp((height-rect.top)/(height+rect.height),0,1);
        const custom = Number.parseFloat(element.dataset.progress ?? '');
        const isHero = kind==='hero';
        const cover = isHero ? element.closest<HTMLElement>('.dining-cover') : null;
        const coverTop = cover?.getBoundingClientRect().top ?? rect.top;
        const heroProgress = MathUtils.clamp((76-coverTop)/Math.max(220,height*.48),0,1);
        const progress = isHero ? heroProgress : Number.isFinite(custom) ? MathUtils.clamp(custom,0,1) : sweep;
        const dish = element.dataset.dish || element.closest<HTMLElement>('[data-selected-dish]')?.dataset.selectedDish || 'royal-thali';
        objects.update(kind,progress,animatedTime,dish);
        const ratio = rect.width/rect.height;
        const distance = Math.max(1.07, 1.35/ratio) * (isHero ? .80 : 1.04);
        const travel = MathUtils.smoothstep(heroProgress,0,1);
        camera.aspect=ratio;
        if (isHero) {
          // Macro angle -> tracking sweep -> wide overhead turn. The pose is
          // a pure function of scroll, so reversing scroll retraces the shot.
          const yaw = MathUtils.lerp(.64,-.54,travel) + currentX*.09;
          const radius = MathUtils.lerp(2.82,4.06,travel)*distance;
          camera.position.set(Math.sin(yaw)*radius,
            (MathUtils.lerp(2.25,4.25,travel)+currentY*.12)*distance,Math.cos(yaw)*radius);
          camera.lookAt(MathUtils.lerp(.42,0,travel),.14,MathUtils.lerp(.28,0,travel));
          base.rotation.y = MathUtils.lerp(.16,-.23,travel);
        } else {
          camera.position.set((currentX*.16+(sweep-.5)*.25)*distance,
            (3.03+currentY*.12)*distance,(3.45-(sweep-.5)*.18)*distance);
          camera.lookAt(0,.16,0);
          const orbit = Number(element.dataset.orbitAngle ?? '0');
          base.rotation.y = -.10+(sweep-.5)*.26+currentX*.06
            + (kind === 'dining' && Number.isFinite(orbit) ? MathUtils.degToRad(orbit) : 0);
        }
        camera.updateProjectionMatrix();
        base.position.y = Math.sin(animatedTime*.72)*.009;
        renderer.setViewport(rect.left,height-rect.bottom,rect.width,rect.height);
        renderer.setScissor(clip.x,clip.y,clip.w,clip.h);
        renderer.clearDepth();
        renderer.render(scene,camera);
        triangles+=renderer.info.render.triangles;
        calls+=renderer.info.render.calls;
        mark(element,renderer.info.render.triangles>0);
      }
    } catch { stages.forEach(el=>mark(el,false)); host.dataset.state='fallback'; canvas.hidden=true; return; }
    host.dataset.state='ready';
    host.dataset.scene=dominant.element.dataset.immersive;
    host.dataset.triangles=String(triangles);
    if (host.dataset.scene === 'hero') {
      const coverTop = dominant.element.closest('.dining-cover')?.getBoundingClientRect().top ?? dominant.rect.top;
      host.dataset.heroProgress = MathUtils.clamp((76-coverTop)/Math.max(220,height*.48),0,1).toFixed(3);
    }
    host.dataset.renderCalls=String(calls);
    host.dataset.textures=String(renderer.info.memory.textures);
    host.dataset.effectiveDpr=dpr.toFixed(2);
    const duration = performance.now()-now;
    slow = duration > 1000/preset.fps*.94 ? slow+1 : Math.max(0,slow-1);
    if (slow>=12 && dpr>.75) { dpr=Math.max(.75,dpr-.2); dirty=true; slow=0; }
    if (tier !== 'low') schedule();
  }

  function track(event: PointerEvent) {
    if (!width || !height) return;
    pointerX = MathUtils.clamp((event.clientX/width-.5)*2,-1,1);
    pointerY = MathUtils.clamp((event.clientY/height-.5)*2,-1,1);
    schedule();
  }
  function release() { pointerX=pointerY=0; schedule(); }
  function pageVisibility() {
    if (document.hidden) { cancelAnimationFrame(frame); frame=0; previousTime=0; }
    else invalidate();
  }
  function contextLost(e: Event) {
    e.preventDefault(); lost=true;
    clearTimeout(restoreTimer);
    cancelAnimationFrame(frame); frame=0;
    stages.forEach(el=>mark(el,false));
    host.dataset.state='lost';
    // A deliberately lost context requires WEBGL_lose_context.restoreContext().
    // GPU-initiated losses can also restore through the browser's native event.
    const extension=context?.getExtension('WEBGL_lose_context');
    restoreTimer=window.setTimeout(()=>{ if (!disposed && lost) extension?.restoreContext(); },900);
  }
  function contextRestored() {
    if (disposed) return;
    clearTimeout(restoreTimer);
    lost=false; env.dispose(); env=environment(); scene.environment=env.texture;
    host.dataset.state='loading'; invalidate();
  }
  canvas.addEventListener('webglcontextlost',contextLost);
  canvas.addEventListener('webglcontextrestored',contextRestored);
  window.addEventListener('scroll',invalidate,{passive:true});
  window.addEventListener('resize',invalidate,{passive:true});
  window.addEventListener('pointermove',track,{passive:true});
  window.addEventListener('pointerdown',track,{passive:true});
  window.addEventListener('pointerup',release,{passive:true});
  window.addEventListener('pointercancel',release,{passive:true});
  document.addEventListener('visibilitychange',pageVisibility);
  const mutations = new MutationObserver(records=>{
    if (records.some(record=>record.type==='childList')) needsScan=true;
    invalidate();
  });
  mutations.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['open','data-immersive','data-progress','data-selected-dish','data-dish','data-orbit-angle']});
  host.dataset.quality=tier;
  invalidate();
  return () => {
    disposed=true; cancelAnimationFrame(frame); clearTimeout(restoreTimer);
    mutations.disconnect(); visibility.disconnect(); resizeObserver.disconnect();
    window.removeEventListener('scroll',invalidate); window.removeEventListener('resize',invalidate);
    window.removeEventListener('pointermove',track); window.removeEventListener('pointerdown',track);
    window.removeEventListener('pointerup',release); window.removeEventListener('pointercancel',release);
    document.removeEventListener('visibilitychange',pageVisibility);
    canvas.removeEventListener('webglcontextlost',contextLost);
    canvas.removeEventListener('webglcontextrestored',contextRestored);
    stages.forEach(el=>mark(el,false));
    objects.dispose(); shadowFloor.geometry.dispose(); shadowFloor.material.dispose();
    light.shadow.dispose(); env.dispose(); studio.dispose(); renderer.dispose();
    if (!context.isContextLost()) renderer.forceContextLoss();
    canvas.remove();
  };
}
