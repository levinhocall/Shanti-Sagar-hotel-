import { Component, lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import type { gsap as Gsap } from 'gsap'
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'
import { ArrowCounterClockwise, ArrowClockwise, Cube, Minus, Plus } from '@phosphor-icons/react'
import type { Panel } from '../hooks/use-explorer'
import { useCinematicScroll } from '../hooks/use-cinematic-scroll'
import { FOOD_HOTSPOTS, LIGHTS } from '../data/table'
import type { LightMode, Hotspot } from '../data/table'
import { FoodImage } from './FoodImage'
import '../styles/dining-table.css'

const Scene = lazy(() => import('./ThreeCanvas'))
const dishes = [
  { id: 'royal-thali', name: 'Sharing thali', image: '/images/v5/dining-table', alt: 'Concept table setting with dal, rice and paneer in hammered copper bowls', concept: true },
  { id: 'idli-sambar', name: 'Idli', image: '/images/dosa', alt: 'Illustrative photo of idli and sambar' },
  { id: 'paneer-curry', name: 'Paneer', image: '/images/paneer', alt: 'Illustrative photo of paneer curry' },
  { id: 'vegetable-biryani', name: 'Biryani', image: '/images/biryani', alt: 'Illustrative photo of biryani' },
]

class SceneBoundary extends Component<{ onFailure: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { this.props.onFailure() }
  render() { return this.state.failed ? null : this.props.children }
}

function tableCamera(gsap: typeof Gsap, ScrollTrigger: typeof ScrollTriggerType, root: HTMLElement) {
  const camera = gsap.fromTo('.table-camera', { scale: 1.075, yPercent: -1.7 }, {
    scale: 1.015, yPercent: .2, ease: 'none', paused: true,
  })
  const trigger = ScrollTrigger.create({
    trigger: root, start: 'top bottom', end: 'bottom top', onUpdate: self => camera.progress(self.progress),
  })
  camera.progress(trigger.progress)
}

export function TableExperience({ open }: { open: (panel: Panel, trigger: HTMLElement) => void }) {
  const section = useRef<HTMLElement>(null)
  const [mode, setMode] = useState<'photo' | 'loading' | 'ready' | 'failed'>('photo')
  const [dish, setDish] = useState(0)
  const [angle, setAngle] = useState(0)
  const [zoom, setZoom] = useState(1)
  const [light, setLight] = useState<LightMode>('golden')
  const [hotspot, setHotspot] = useState<Hotspot>('rim')
  const reduced = useReducedMotion()
  const live = mode === 'loading' || mode === 'ready'
  const fail = useCallback(() => setMode('failed'), [])
  const ready = useCallback(() => setMode('ready'), [])
  const selected = dishes[dish]
  const sizes = selected.concept ? [600, 960, 1440] : [480, 900]
  useCinematicScroll(section, !live && !reduced, tableCamera)

  useEffect(() => {
    if (mode !== 'loading') return
    const timeout = window.setTimeout(fail, 12000)
    return () => clearTimeout(timeout)
  }, [mode, fail])

  function start() {
    // Probe on explicit request, including on reduced-motion devices. The
    // renderer in this mode only redraws when a visitor changes a control.
    try {
      const context = document.createElement('canvas').getContext('webgl2', { powerPreference: 'low-power' })
      if (!context) { fail(); return }
      context.getExtension('WEBGL_lose_context')?.loseContext()
      setAngle(0)
      setZoom(1)
      setHotspot('rim')
      setMode('loading')
    } catch { fail() }
  }

  return (
    <section id="experience" ref={section} className="section table-section" tabIndex={-1} aria-labelledby="table-heading">
      <div className="shell">
        <header className="tablescape-heading">
          <div><p className="eyebrow">The dining room</p><h2 id="table-heading">A seat at the <em>table.</em></h2></div>
          <p>Warm light on hammered copper. A little dal, some rice, and a place for one more.</p>
        </header>
        <div className="table-grid">
          <figure className="table-figure">
            <div className="sculpture-stage" data-render-ready={mode === 'ready'}>
              {mode !== 'ready' && <motion.div className="table-photo-motion"
                onPanEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 55 && Math.abs(info.offset.x) > Math.abs(info.offset.y) * 1.4) {
                    setDish(next => (next + (info.offset.x < 0 ? 1 : -1) + dishes.length) % dishes.length)
                  }
                }}>
                <div className="table-camera">
                  <motion.div key={selected.id} className="table-photo-layer" initial={reduced ? false : { opacity: .65 }}
                    animate={{ opacity: 1 }} transition={{ duration: .36 }}>
                    <FoodImage className={`table-still light-${light}`} src={`${selected.image}-${sizes[0]}.webp`}
                      srcSet={sizes.map(width => `${selected.image}-${width}.webp ${width}w`).join(', ')}
                      sizes="(max-width: 800px) 95vw, 64vw" alt={selected.alt} loading="lazy" decoding="async" />
                  </motion.div>
                </div>
              </motion.div>}
              {mode === 'loading' && <div className="scene-loading" role="status">Loading the 3D brassware…</div>}
              {live && <div className="scene-host"><SceneBoundary onFailure={fail}>
                <Suspense fallback={null}><Scene angle={angle} zoom={zoom} light={light} hotspot={hotspot} onSelect={setHotspot} onFailure={fail} onReady={ready} /></Suspense>
              </SceneBoundary></div>}
            </div>
            <figcaption><span>{live ? '3D brassware study' : selected.concept ? 'Concept table setting' : 'Illustrative photograph'}</span>
              <span>{live ? 'Drag to rotate' : 'Swipe to change dishes'}</span></figcaption>
          </figure>
          <div className="table-copy">
            <h3>{live ? 'The brassware' : 'The still life'}</h3>
            <p className="section-description">{live ? 'Turn the platter to inspect the rolled lip, raised foot and copper serving bowls.'
              : 'Explore the dishes in photographs, then turn the brass setting in three dimensions.'}</p>
            <label className="table-light-select">Lighting
              <select value={light} onChange={event => setLight(event.currentTarget.value as LightMode)}>
                {Object.entries(LIGHTS).map(([key, item]) => <option key={key} value={key}>{item.name}</option>)}
              </select>
            </label>
            {live ? <>
              <div className="table-controls">
                <div role="group" aria-label="Rotate the table" className="rotation-controls">
                  <button className="icon-button" aria-label="Rotate left" onClick={() => setAngle(value => value - Math.PI / 4)}><ArrowCounterClockwise size={18} aria-hidden /></button>
                  <button className="icon-button" aria-label="Rotate right" onClick={() => setAngle(value => value + Math.PI / 4)}><ArrowClockwise size={18} aria-hidden /></button>
                </div>
                <div role="group" aria-label="Brassware zoom" className="rotation-controls">
                  <button className="icon-button" aria-label="Zoom out" disabled={zoom <= 1} onClick={() => setZoom(value => Math.max(1, value - .25))}><Minus size={18} aria-hidden /></button>
                  <button className="icon-button" aria-label="Zoom in" disabled={zoom >= 1.5} onClick={() => setZoom(value => Math.min(1.5, value + .25))}><Plus size={18} aria-hidden /></button>
                </div>
              </div>
              <div className="hotspot-summary">
                <div className="table-picks" aria-label="Brassware details" role="group">
                  {Object.entries(FOOD_HOTSPOTS).map(([key, item]) => <button key={key} aria-pressed={hotspot === key}
                    onFocus={() => setHotspot(key as Hotspot)} onClick={() => setHotspot(key as Hotspot)}>{item.name}</button>)}
                </div>
                <p aria-live="polite">{FOOD_HOTSPOTS[hotspot].description}</p>
              </div>
            </> : <>
              <div className="table-picks" aria-label="Still life dishes" role="group">
                {dishes.map((item, index) => <button key={item.name} aria-pressed={dish === index} onClick={() => setDish(index)}>{item.name}</button>)}
              </div>
              <button type="button" className="text-link table-dish-detail" onClick={event => open({ kind: 'dish', id: selected.id }, event.currentTarget)}>View dish details</button>
            </>}
            <button type="button" className="button table-render-toggle" onClick={() => live ? setMode('photo') : start()}>
              {live ? 'Return to still life' : <><Cube size={20} aria-hidden /> Explore in 3D</>}
            </button>
            {mode === 'failed' && <p role="status" className="table-message">3D is unavailable on this browser. You can still explore the food photographs.</p>}
          </div>
        </div>
      </div>
    </section>
  )
}
