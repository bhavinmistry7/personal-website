'use client'

import { useEffect, useRef, useState } from 'react'
import type { BrandVideo } from '@/content/site'
import type { VideoMedia } from '@/lib/videos'
import { trackClick } from '@/lib/track'
import { ArrowUpRight } from './Icons'

export type BrandItem = BrandVideo & { media: VideoMedia | null; posterSrc: string | null; pending: boolean }

/**
 * One brand-deal video. Muted, inline, looping; plays only while at least
 * half of it is on screen and pauses offscreen. preload="none" + poster, so
 * nothing downloads until it is actually in view.
 * Tap: unmute (if the encode kept audio), otherwise go fullscreen.
 * Reduced motion: never autoplays; tap to play.
 */
function BrandVideoCard({ item }: { item: BrandItem }) {
  const ref = useRef<HTMLVideoElement>(null)
  const [muted, setMuted] = useState(true)
  const [reduced, setReduced] = useState(false)
  const { media } = item

  useEffect(() => {
    setReduced(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  }, [])

  useEffect(() => {
    const v = ref.current
    if (!v || !media) return
    v.muted = true                         // iOS needs the property, not just the attribute, for inline autoplay
    if (reduced) return
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() },
      { threshold: 0.5 },
    )
    io.observe(v)
    return () => { io.disconnect(); v.pause() }
  }, [media, reduced])

  const onTap = () => {
    const v = ref.current
    if (!v || !media) return
    if (media.audio) {
      v.muted = !v.muted
      setMuted(v.muted)
      if (v.paused) v.play().catch(() => {})
    } else if (v.requestFullscreen) {
      v.requestFullscreen().catch(() => {})
    } else {
      // iOS Safari
      (v as HTMLVideoElement & { webkitEnterFullscreen?: () => void }).webkitEnterFullscreen?.()
    }
    if (reduced && v.paused) v.play().catch(() => {})
  }

  const ratio = media ? `${media.width} / ${media.height}` : '9 / 16'

  return (
    <figure className="w-[64vw] max-w-[17rem] shrink-0 snap-start md:w-auto md:max-w-none">
      <div className="relative overflow-hidden" style={{ aspectRatio: ratio, backgroundColor: media?.color ?? '#1c1c1c' }}>
        {media ? (
          <>
            <video
              ref={ref}
              src={media.src}
              poster={item.posterSrc ?? media.poster}
              muted
              playsInline
              loop
              preload="none"
              className="absolute inset-0 h-full w-full object-cover"
              aria-label={`${item.brand}: ${item.title}`}
            />
            <button
              type="button"
              onClick={onTap}
              aria-label={media.audio ? (muted ? `Unmute ${item.brand} video` : `Mute ${item.brand} video`) : `Play ${item.brand} video fullscreen`}
              className="absolute inset-0"
            >
              <span className="label absolute bottom-2 left-2 rounded-[2px] bg-ink/70 px-1 py-0.5 text-paper">
                {media.audio ? (muted ? 'Sound off' : 'Sound on') : 'Fullscreen'}
              </span>
            </button>
          </>
        ) : (
          <span className="label absolute inset-0 flex items-center justify-center p-4 text-center text-white/60">Video file not added yet</span>
        )}
      </div>
      <figcaption className="mt-2">
        <span className="label flex items-center justify-between gap-2 text-ink">
          <span className="flex items-center gap-2 truncate">{item.brand} {item.pending && <span className="todo-tag">todo</span>}</span>
          {item.year && <span className="text-mute">{item.year}</span>}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug text-ink/70">{item.title}</span>
        {item.link && (
          <a href={item.link} {...trackClick(item.id, 'brand-work')} target="_blank" rel="noopener noreferrer" className="label mt-1 inline-flex items-center gap-1 text-ink underline-offset-2 hover:underline">
            View campaign <ArrowUpRight />
          </a>
        )}
      </figcaption>
    </figure>
  )
}

/** Swipeable strip on phones, 3-up grid on desktop. */
export function BrandWork({ items }: { items: BrandItem[] }) {
  return (
    <div className="pb-[24svh]">
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-auto md:grid md:max-w-4xl md:grid-cols-3 md:gap-6 md:overflow-visible md:px-6 [&::-webkit-scrollbar]:hidden">
        {items.map((item) => <BrandVideoCard key={item.id} item={item} />)}
      </div>
      <p className="label mt-3 px-4 text-mute md:hidden">Swipe →</p>
    </div>
  )
}
