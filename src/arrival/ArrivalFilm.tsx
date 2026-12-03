import { useEffect, useRef, useState } from 'react'
import '../styles/arrival-film.css'

export type FilmShot = {
  src: string
  srcSet?: string
  width: number
  height: number
  /** Optional crop in source pixels, for review images only. */
  crop?: { top: number; height: number }
}

const SHOTS = [
  { name: 'The detail', x: -19, y: 5, zoom: 2.27, roll: -3.1 },
  { name: 'The threshold', x: 15, y: 3, zoom: 1.66, roll: 2.4 },
  { name: 'The arrival', x: 0, y: 0, zoom: 1, roll: 0 },
] as const
const mark = <svg aria-hidden="true" viewBox="0 0 40 40" fill="none"><path d="M4 34h32M9 31V19c0-6 5-10 11-14 6 4 11 8 11 14v12m-17 0v-9c0-4 3-7 6-9 3 2 6 5 6 9v9" stroke="currentColor" strokeWidth="1.2"/><path d="m20 1 2 2-2 2-2-2 2-2Zm-1 33h2" fill="currentColor"/></svg>
const arrow = <svg aria-hidden="true" viewBox="0 0 16 16" width="14" height="14" fill="none"><path d="M3.5 3.5l9 9m0-6v6h-6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(value, max))
const smooth = (t: number) => { const p = clamp(t); return p * p * (3 - 2 * p) }
const between = (a: number, b: number, p: number) => a + (b - a) * p

export function ArrivalFilm({ shot, brand = 'Shanti Sagar', headline = 'An extraordinary arrival.', closingTarget = '#discover', concept = false, menuTarget = '#delivery-menu' }: {
  shot: FilmShot; brand?: string; headline?: string; closingTarget?: string; concept?: boolean; menuTarget?: string
}) {
  const track = useRef<HTMLElement>(null)
  const image = useRef<HTMLImageElement>(null)
  const [status, setStatus] = useState<'loading' | 'ready' | 'fallback'>('loading')
  const [stage, setStage] = useState(0)
  const [motion, setMotion] = useState(false)
  const [skipped, setSkipped] = useState(false)
  const title = useRef<HTMLHeadingElement>(null)
  const currStage = useRef(-1)

  useEffect(() => {
    const photo = image.current
    const prefers = matchMedia('(prefers-reduced-motion: reduce)')
    const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection
    const updateMotion = () => setMotion(!prefers.matches && !connection?.saveData)
    updateMotion()
    prefers.addEventListener('change', updateMotion)
    if (photo?.complete) setStatus(photo.naturalWidth > 0 ? 'ready' : 'fallback')
    return () => prefers.removeEventListener('change', updateMotion)
  }, [shot.src])

  const animated = motion && !skipped && status === 'ready'
  useEffect(() => {
    const scene = track.current
    if (!scene) return
    let frame = 0
    function paint() {
      frame = 0
      if (!scene) return
      const rect = scene.getBoundingClientRect()
      const travel = Math.max(1, rect.height - (scene.firstElementChild?.getBoundingClientRect().height ?? innerHeight))
      const p = animated ? clamp(-rect.top / travel) : 1
      const shotIndex = p < .44 ? 0 : p < .78 ? 1 : 2
      if (shotIndex !== currStage.current) { currStage.current = shotIndex; setStage(shotIndex) }
      const left = p <= .43 ? SHOTS[0] : SHOTS[1]
      const right = p <= .43 ? SHOTS[1] : SHOTS[2]
      const e = smooth(p <= .43 ? p / .43 : (p - .43) / .57)
      const mobile = innerWidth < 700
      scene.style.setProperty('--cam-x', `${between(left.x, right.x, e) * (mobile ? .55 : 1)}%`)
      scene.style.setProperty('--cam-y', `${between(left.y, right.y, e)}%`)
      scene.style.setProperty('--cam-zoom', String(1 + (between(left.zoom, right.zoom, e) - 1) * (mobile ? .50 : 1)))
      scene.style.setProperty('--cam-roll', `${between(left.roll, right.roll, e)}deg`)
      scene.style.setProperty('--film-t', String(p))
      scene.style.setProperty('--reveal', String(smooth((p - .59) / .24)))
      scene.dataset.filmProgress = p.toFixed(3)
    }
    const enqueue = () => { if (!frame) frame = requestAnimationFrame(paint) }
    paint()
    if (animated) window.addEventListener('scroll', enqueue, { passive: true })
    window.addEventListener('resize', enqueue, { passive: true })
    return () => { if (frame) cancelAnimationFrame(frame); window.removeEventListener('scroll', enqueue); window.removeEventListener('resize', enqueue) }
  }, [animated])

  function skip() {
    setSkipped(true)
    requestAnimationFrame(() => {
      track.current?.scrollIntoView({ block: 'start', behavior: 'instant' })
      title.current?.focus({ preventScroll: true })
    })
  }
  const chapterText = SHOTS[stage].name
  const cropHeight = shot.crop?.height ?? shot.height

  return <section ref={track} id="arrival" className="arrival-film" data-animated={animated} data-status={status} aria-labelledby="arrival-title">
    <div className="arrival-film__viewport">
      <div className="arrival-film__photography" aria-hidden="true">
        <div className="arrival-film__camera">
          <div className="arrival-film__crop" style={{ aspectRatio: shot.width / cropHeight, width: `max(100cqw, ${(100 * shot.width / cropHeight).toFixed(3)}cqh)` }}>
            <img ref={image} src={shot.src} srcSet={shot.srcSet} sizes="(max-width: 700px) 850px, 100vw" width={shot.width} height={shot.height} alt="" fetchPriority="high" decoding="async" style={{ top: `${-(100 * (shot.crop?.top ?? 0) / cropHeight).toFixed(3)}%` }} onLoad={() => setStatus('ready')} onError={() => setStatus('fallback')} />
          </div>
        </div>
      </div>
      <div className="arrival-film__veil" aria-hidden="true" />
      <header className="arrival-film__masthead">
        <a className="arrival-film__index" href={menuTarget}>View Menu</a>
        <a className="arrival-film__brand" href="#arrival" aria-label={brand}>{mark}<span>{brand}</span></a>
        {animated ? <button className="arrival-film__skip" onClick={skip}>Skip intro {arrow}</button> : <a className="arrival-film__skip" href={closingTarget}>Discover {arrow}</a>}
      </header>
      {status === 'loading' && <div className="arrival-film__loading" role="status">Preparing opening image <progress aria-label="Opening image loading" /></div>}
      <div className="arrival-film__copy">
        <p className="arrival-film__overline">Pure Taste. Timeless Hospitality.</p>
        <h1 ref={title} tabIndex={-1} id="arrival-title">{headline}</h1>
        {(!animated || stage === 2) && <a className="arrival-film__cta" href={closingTarget}>Discover the story {arrow}</a>}
      </div>
      <footer className="arrival-film__foot">
        <div className="arrival-film__meter" aria-hidden="true"><span>0{stage + 1} / 03</span><i /><span>{chapterText}</span></div>
        {concept && <span className="arrival-film__note">AI concept artwork · illustrative food</span>}
        {animated && <span className="arrival-film__instruction" aria-hidden="true">Scroll to explore <span>↓</span></span>}
      </footer>
    </div>
  </section>
}
