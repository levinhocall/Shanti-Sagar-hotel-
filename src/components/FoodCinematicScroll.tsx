import { useCallback, useId, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { useReducedMotion } from 'motion/react'
import type { gsap as Gsap } from 'gsap'
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'
import { PLATE_BOWLS, PLATE_CHAPTERS } from '../data/foodStories'
import { useCinematicScroll } from '../hooks/use-cinematic-scroll'
import { FoodImage } from './FoodImage'
import '../styles/food-cinema.css'

function PlateLayers({ source }: { source: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className="plate-layers" viewBox="110 -22 710 710" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false">
      <defs>
        <image id={id + 'still'} href={source} width="960" height="640" />
        <radialGradient id={id + 'tray'} cx=".42" cy=".3" r=".84">
          <stop stopColor="#9d713b" /><stop offset=".55" stopColor="#68512a" /><stop offset="1" stopColor="#3e2f1c" />
        </radialGradient>
        <mask id={id + 'base'} maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="640">
          <ellipse cx="466" cy="319" rx="279" ry="280" fill="white" />
          {PLATE_BOWLS.map(b => <ellipse key={b.x} cx={b.x} cy={b.y} rx={b.rx - 1} ry={b.ry - 1} fill="black" />)}
        </mask>
        {PLATE_BOWLS.map((b, i) => <clipPath key={b.x} id={id + 'bowl' + i}>
          <ellipse cx={b.x} cy={b.y} rx={b.rx} ry={b.ry} />
        </clipPath>)}
      </defs>
      <g className="plate-camera">
        <ellipse fill={`url(#${id}tray)`} cx="466" cy="319" rx="278" ry="279" />
        <use href={'#' + id + 'still'} mask={`url(#${id}base)`} />
        {PLATE_BOWLS.map((b, i) => <g key={b.x} data-plate-bowl="">
          <use href={'#' + id + 'still'} clipPath={`url(#${id}bowl${i})`} />
        </g>)}
      </g>
    </svg>
  )
}

export function FoodCinematicScroll() {
  const section = useRef<HTMLElement>(null)
  const [chapter, setChapter] = useState(0)
  const [source, setSource] = useState('')
  const [announcement, setAnnouncement] = useState('')
  const reduced = useReducedMotion()
  const timeline = useRef<ReturnType<typeof Gsap.timeline>>()
  const manualAt = useRef<number | null>(null)
  const selected = useRef(0)
  const story = PLATE_CHAPTERS[chapter]

  const buildScene = useCallback((gsap: typeof Gsap, ScrollTrigger: typeof ScrollTriggerType, root: HTMLElement) => {
    const scene = gsap.timeline({ paused: true, defaults: { ease: 'power1.out' } })
    timeline.current = scene
    root.querySelectorAll<SVGGElement>('[data-plate-bowl]').forEach((node, index) => {
      const b = PLATE_BOWLS[index]
      scene.fromTo(node, {
        x: b.dx, y: b.dy, rotation: b.dx * .12, svgOrigin: `${b.x} ${b.y}`, opacity: .6,
      }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1 }, b.chapter - 1)
    })
    scene.fromTo('.plate-camera', { scale: .96, svgOrigin: '466 319' }, { scale: 1.04, duration: 3, ease: 'none' }, 0)
    const sync = (progress: number) => {
      if (manualAt.current !== null && Math.abs(window.scrollY - manualAt.current) < 100) return
      manualAt.current = null
      scene.progress(progress)
      const index = Math.round(progress * (PLATE_CHAPTERS.length - 1))
      if (selected.current !== index) {
        selected.current = index
        setChapter(index)
      }
    }
    const trigger = ScrollTrigger.create({
      trigger: root.querySelector('.food-study'), start: 'top 80%', end: 'bottom 55%', onUpdate: self => sync(self.progress),
    })
    if (manualAt.current !== null) scene.progress(selected.current / (PLATE_CHAPTERS.length - 1))
    sync(trigger.progress)
    return () => { timeline.current = undefined }
  }, [])
  useCinematicScroll(section, !!source && !reduced, buildScene)

  function choose(index: number) {
    manualAt.current = window.scrollY
    selected.current = index
    setChapter(index)
    setAnnouncement(PLATE_CHAPTERS[index].title)
    timeline.current?.progress(index / (PLATE_CHAPTERS.length - 1))
  }

  return (
    <section ref={section} className="food-cinema section" id="food-stories" tabIndex={-1} aria-labelledby="food-cinema-title">
      <div className="shell">
        <header className="plate-heading">
          <div><p className="eyebrow">The dining journal</p><h2 id="food-cinema-title">The art of the <em>plate.</em></h2></div>
          <p>A thali takes shape from the centre out. Follow the rice, the dal and the little bowls arranged around them.</p>
        </header>
        <div className="food-study">
          <figure className="food-study-photo">
            <div className="plate-stage" data-layered={!!source}>
              <FoodImage className="plate-poster" src="/images/v4/thali-960.webp"
                srcSet="/images/v4/thali-600.webp 600w, /images/v4/thali-960.webp 960w"
                sizes="(max-width: 700px) 95vw, 56vw" width="960" height="640" loading="lazy" decoding="async"
                alt="Overhead concept thali with rice, dal, vegetables and chutneys on a brass tray"
                onLoad={event => setSource(event.currentTarget.currentSrc)} />
              {source && <PlateLayers source={source} />}
            </div>
            <figcaption>Overhead thali study <span>Concept imagery</span></figcaption>
          </figure>
          <div className="food-study-copy">
            <nav aria-label="Thali chapters" className="plate-chapters">
              {PLATE_CHAPTERS.map((item, i) => <button type="button" key={item.name}
                onClick={() => choose(i)} aria-controls="plate-chapter" aria-pressed={i === chapter}>{item.name}</button>)}
            </nav>
            <div className="food-study-chapter" id="plate-chapter" key={chapter}>
              <p className="plate-index">Chapter {String(chapter + 1).padStart(2, '0')} / 04</p>
              <h3 className="food-cinema-line">{story.title}</h3><p>{story.detail}</p>
            </div>
            <span className="sr-only" aria-live="polite" aria-atomic="true">{announcement}</span>
            <div className="food-study-actions">
              <div role="group" aria-label="Story chapters">
                <button type="button" aria-label="Previous" disabled={chapter === 0} onClick={() => choose(chapter - 1)}><ArrowLeft size={20} aria-hidden /></button>
                <button type="button" aria-label="Next" disabled={chapter === PLATE_CHAPTERS.length - 1} onClick={() => choose(chapter + 1)}><ArrowRight size={20} aria-hidden /></button>
              </div>
              <a className="text-link" href="#menu">Explore dishes</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
