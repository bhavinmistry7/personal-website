'use client'

import { useEffect } from 'react'
import { useReducedMotion, useScroll } from 'framer-motion'

/**
 * Pins the server-rendered link page and gives it depth as the paper panel
 * slides over it. Lives in the lazy Story chunk, so the hero ships no JS.
 *
 * Pinning: sticky with top = min(0, viewport − hero height). A short hero pins
 * at the top; a tall one (many links) scrolls until its last link is on screen,
 * then pins. Without JS the hero simply scrolls away.
 *
 * Depth: progress 0 → 1 as the story panel rises from the bottom of the viewport
 * to the top; the links dim and recede slightly.
 */
export function HeroMotion() {
  const reduced = useReducedMotion()
  const { scrollY } = useScroll()

  useEffect(() => {
    const hero    = document.getElementById('top')
    const content = document.getElementById('hero-content')
    const shade   = document.getElementById('hero-shade')
    const story   = document.getElementById('story')
    if (!hero || !content || !shade || !story) return

    const pin = () => {
      hero.style.position = 'sticky'
      hero.style.top = `${Math.min(0, window.innerHeight - hero.offsetHeight)}px`
    }
    pin()
    const ro = new ResizeObserver(pin)
    ro.observe(hero)
    window.addEventListener('resize', pin)

    const apply = () => {
      const vh = window.innerHeight || 800
      const p = Math.min(Math.max((vh - story.getBoundingClientRect().top) / vh, 0), 1)
      shade.style.opacity = String(0.7 * p)
      if (!reduced) content.style.transform = `translateY(${-3 * p}%) scale(${1 - 0.04 * p})`
    }
    apply()
    const unsubscribe = scrollY.on('change', apply)

    return () => {
      unsubscribe()
      ro.disconnect()
      window.removeEventListener('resize', pin)
      hero.style.position = hero.style.top = content.style.transform = shade.style.opacity = ''
    }
  }, [reduced, scrollY])

  return null
}
