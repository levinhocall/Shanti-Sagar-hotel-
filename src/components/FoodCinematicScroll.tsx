import { useCallback, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight } from '@phosphor-icons/react'
import { useReducedMotion } from 'motion/react'
import type { gsap as Gsap } from 'gsap'
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'
import { PLATE_CHAPTERS } from '../data/foodStories'
import { useCinematicScroll } from '../hooks/use-cinematic-scroll'
import { FoodImage } from './FoodImage'
import '../styles/food-cinema.css'

export function FoodCinematicScroll() {
  const section = useRef<HTMLElement>(null)
  const [chapter, setChapter] = useState(0)
  const stage = useRef<HTMLDivElement>(null)
  const [announcement, setAnnouncement] = useState('')
  const reduced = useReducedMotion()
  const manualAt = useRef<number | null>(null)
  const selected = useRef(0)

  const buildScene = useCallback((_gsap: typeof Gsap, ScrollTrigger: typeof ScrollTriggerType, root: HTMLElement) => {
    const sync = (progress: number) => {
      if (manualAt.current !== null && Math.abs(window.scrollY - manualAt.current) < 100) return
      manualAt.current = null
      if (stage.current) stage.current.dataset.progress = String(progress)
      const index = Math.round(progress * (PLATE_CHAPTERS.length - 1))
      if (selected.current !== index) {
        selected.current = index
        setChapter(index)
      }
    }
    const trigger = ScrollTrigger.create({
      trigger: root.querySelector('.food-study'), start: 'top 80%', end: 'bottom 55%', onUpdate: self => sync(self.progress),
    })
    sync(trigger.progress)
  }, [])
  useCinematicScroll(section, !reduced, buildScene)

  function choose(index: number) {
    manualAt.current = window.scrollY
    selected.current = index
    setChapter(index)
    setAnnouncement(PLATE_CHAPTERS[index].title)
    if (stage.current) stage.current.dataset.progress = String(index / (PLATE_CHAPTERS.length - 1))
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
            <div className="plate-stage" ref={stage} data-immersive="plate" data-progress="0">
              <FoodImage className="plate-poster" src="/images/v4/thali-960.webp"
                srcSet="/images/v4/thali-600.webp 600w, /images/v4/thali-960.webp 960w"
                sizes="(max-width: 700px) 95vw, 56vw" width="960" height="640" loading="lazy" decoding="async"
                alt="Overhead concept thali with rice, dal, vegetables and chutneys on a brass tray"
                />
            </div>
            <figcaption>Thali assembly <span>Concept study</span></figcaption>
          </figure>
          <div className="food-study-copy">
            <nav aria-label="Thali chapters" className="plate-chapters">
              {PLATE_CHAPTERS.map((item, i) => <button type="button" key={item.name}
                onClick={() => choose(i)} aria-controls="plate-chapter" aria-pressed={i === chapter}>{item.name}</button>)}
            </nav>
            <div className="plate-chapter-stack" id="plate-chapter">
              {PLATE_CHAPTERS.map((item, index) => (
                <div key={item.name} className="food-study-chapter" aria-hidden={index !== chapter}>
                  <p className="plate-index">Chapter {String(index + 1).padStart(2, '0')} / 04</p>
                  <h3 className={index === chapter ? 'food-cinema-line' : undefined}>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              ))}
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
