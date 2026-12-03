'use client'

import { useEffect, useState, type ComponentType } from 'react'
import type { StoryData, SwapState } from './types'

type StoryComponent = ComponentType<{ data: StoryData; swap: SwapState }>

/**
 * Where is the visitor inside the static fallback right now? Called right
 * before the swap.
 *  - anchor: the story section under the reading line (30% down the viewport,
 *    where the eye is, not the top edge), how far into it that line is, and
 *    its header height (for mapping onto the real chapter).
 *  - seen:   every section that has entered the viewport (their titles must
 *    not re-animate after the swap).
 */
function captureSwapState(): SwapState {
  const line = Math.round(window.innerHeight * 0.3)
  const sections = [...document.querySelectorAll<HTMLElement>('#story section[id]')]
  let anchor: SwapState['anchor'] = null
  const seen: string[] = []
  for (const s of sections) {
    const r = s.getBoundingClientRect()
    if (r.top < window.innerHeight) seen.push(s.id)
    if (r.top <= line && r.bottom > line) {
      anchor = { id: s.id, offset: line - r.top, line, headerH: s.querySelector('header')?.offsetHeight ?? 0, sectionH: r.height }
    }
  }
  return { anchor, seen }
}

/**
 * Shows the server-rendered static story (children) first, then swaps in the
 * animated <Story> once its chunk has loaded. The import waits for the page's
 * load event + an idle moment, so framer-motion never competes with the link
 * page. Without JS, the static story simply stays.
 */
export function StoryLoader({ data, children }: { data: StoryData; children: React.ReactNode }) {
  const [story, setStory] = useState<{ Story: StoryComponent; swap: SwapState } | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = () => import('./Story').then((mod) => {
      if (!cancelled) setStory({ Story: mod.default, swap: captureSwapState() })
    })
    // 1.5s timeout caps the idle wait on busy devices
    const idle = () =>
      typeof window.requestIdleCallback === 'function' ? window.requestIdleCallback(load, { timeout: 1500 }) : setTimeout(load, 200)
    if (document.readyState === 'complete') idle()
    else window.addEventListener('load', idle, { once: true })
    return () => {
      cancelled = true
      window.removeEventListener('load', idle)
    }
  }, [])

  return story ? <story.Story data={data} swap={story.swap} /> : <>{children}</>
}
