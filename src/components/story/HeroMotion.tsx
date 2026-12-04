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
 *
 * No jump when this loads mid-scroll: pinning (and the depth effect) only
 * switches on while the visitor is in the range where pinned and unpinned look
 * identical (scrollY ≤ hero height − viewport). If they have already scrolled
 * past it, the hero keeps scrolling normally until they come back up.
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

    let pinned = false
    const slack = () => Math.max(0, hero.offsetHeight - window.innerHeight)   // scroll range before the hero's bottom reaches the viewport's
    const setTop = () => { hero.style.top = `${-slack()}px` }
    const tryPin = () => {
      if (pinned || window.scrollY > slack() + 1) return
      pinned = true
      hero.style.position = 'sticky'
      setTop()
    }
    const ro = new ResizeObserver(() => { if (pinned) setTop() })
    ro.observe(hero)
    window.addEventListener('resize', setTop)

    const apply = () => {
      tryPin()
      if (!pinned) return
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
      window.removeEventListener('resize', setTop)
      hero.style.position = hero.style.top = content.style.transform = shade.style.opacity = ''
    }
  }, [reduced, scrollY])

  return null
}
