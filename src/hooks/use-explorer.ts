import { useCallback, useEffect, useRef, useState } from 'react'
import { MENU_ITEMS, GALLERY_ITEMS } from '../data/restaurantData'
export type Panel = { kind: 'dish' | 'gallery'; id: string }
function readPanel(): Panel | null {
  const search = new URLSearchParams(location.search)
  const dish = search.get('dish') || location.hash.match(/^#dish-(.+)$/)?.[1]; const gallery = search.get('gallery')
  if (dish && MENU_ITEMS.some(item => item.id === dish)) return { kind: 'dish', id: dish }
  if (gallery && GALLERY_ITEMS.some(item => item.id === gallery)) return { kind: 'gallery', id: gallery }
  return null
}
export function useExplorer() {
  const [panel, setPanel] = useState<Panel | null>(readPanel)
  const trigger = useRef<HTMLElement | null>(null)
  const scroll = useRef(0)
  const restoreFrame = useRef<number | null>(null)
  // history.back() is asynchronous: while it is in flight the panel is still
  // mounted and every close trigger (Escape, backdrop, close buttons, Android
  // back) must be ignored until popstate settles. Without this guard a second
  // close call pops one history entry too many — the stuck-history trap.
  const closing = useRef(false)
  const closeTimer = useRef<number | null>(null)
  useEffect(() => {
    const onPop = () => {
      closing.current = false
      if (closeTimer.current !== null) {
        window.clearTimeout(closeTimer.current)
        closeTimer.current = null
      }
      setPanel(readPanel())
    }
    window.addEventListener('popstate', onPop)
    window.addEventListener('hashchange', onPop)
    return () => {
      window.removeEventListener('popstate', onPop)
      window.removeEventListener('hashchange', onPop)
      if (restoreFrame.current !== null) cancelAnimationFrame(restoreFrame.current)
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
    }
  }, [])
  const open = useCallback((next: Panel, element: HTMLElement) => {
    closing.current = false
    trigger.current = element; scroll.current = window.scrollY
    const url = new URL(location.href)
    url.searchParams.delete('dish'); url.searchParams.delete('gallery'); url.searchParams.set(next.kind, next.id)
    // Only the first open pushes a history entry. Switching panels (or
    // reopening while an entry already exists) replaces it, so Back/Forward
    // and Android back never walk through stacked panel entries.
    if (panel !== null) {
      history.replaceState(history.state, '', url)
    } else if (history.state?.shantiPanel) {
      history.replaceState({ ...history.state, shantiPanel: true }, '', url)
    } else {
      history.pushState({ ...history.state, shantiPanel: true }, '', url)
    }
    setPanel(next)
  }, [panel])
  const close = useCallback(() => {
    if (closing.current) return
    const url = new URL(location.href)
    url.searchParams.delete('dish'); url.searchParams.delete('gallery')
    if (url.hash.startsWith('#dish-')) url.hash = 'menu'
    if (history.state?.shantiPanel) {
      closing.current = true
      history.back()
      // Some WebViews do not deliver popstate for a same-document Back. Without
      // this fallback `closing` would stay true and every later close trigger
      // would be ignored, leaving the dialog open.
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current)
      closeTimer.current = window.setTimeout(() => {
        closing.current = false
        setPanel(readPanel())
        closeTimer.current = null
      }, 350)
      return
    }
    history.replaceState(history.state, '', url); setPanel(null)
  }, [])
  const change = useCallback((next: Panel) => {
    closing.current = false
    const url = new URL(location.href); url.searchParams.delete('dish'); url.searchParams.delete('gallery'); url.searchParams.set(next.kind, next.id)
    history.replaceState(history.state, '', url); setPanel(next)
  }, [])
  const restore = useCallback(() => {
    if (!trigger.current) return
    if (restoreFrame.current !== null) cancelAnimationFrame(restoreFrame.current)
    // Native fragment-history navigation can move focus after popstate. Wait
    // until that work and the native dialog close have settled before restoring.
    restoreFrame.current = requestAnimationFrame(() => {
      restoreFrame.current = requestAnimationFrame(() => {
        window.scrollTo({ top: scroll.current, behavior: 'instant' })
        trigger.current?.focus({ preventScroll: true })
        restoreFrame.current = null
      })
    })
  }, [])
  return { panel, open, close, change, restore }
}
