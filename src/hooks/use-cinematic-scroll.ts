import { useEffect } from 'react'
import type { RefObject } from 'react'
import type { gsap as Gsap } from 'gsap'
import type { ScrollTrigger as ScrollTriggerType } from 'gsap/ScrollTrigger'

type SceneBuilder = (gsap: typeof Gsap, ScrollTrigger: typeof ScrollTriggerType, element: HTMLElement) => void

/** Attach scenes only near the viewport. GSAP owns transforms inside this scope
 * and native scrolling owns the document position throughout. */
export function useCinematicScroll(ref: RefObject<HTMLElement>, enabled: boolean, build: SceneBuilder) {
  useEffect(() => {
    const root = ref.current
    if (!root || !enabled || !('IntersectionObserver' in window)) return
    let active = true
    let context: ReturnType<typeof Gsap.context> | undefined
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      void Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([{ gsap }, { ScrollTrigger }]) => {
        if (!active) return
        gsap.registerPlugin(ScrollTrigger)
        context = gsap.context(() => build(gsap, ScrollTrigger, root), root)
      }).catch(() => { /* Native controls and the still remain usable offline. */ })
    }, { rootMargin: '240px' })
    observer.observe(root)
    return () => {
      active = false
      observer.disconnect()
      context?.revert()
    }
  }, [ref, enabled, build])
}
