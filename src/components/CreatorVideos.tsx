'use client'

import { useEffect, useRef, useState } from 'react'
import type { CreatorVideo } from '@/content/site'
import type { VideoMedia } from '@/lib/videos'
import { Play } from './Icons'
import { VideoLightbox } from './VideoLightbox'

export type CreatorItem = CreatorVideo & { media: VideoMedia }

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s % 60)).padStart(2, '0')}`

/**
 * Grid card: the 8s muted preview loops only while ≥ 50% on screen and pauses
 * offscreen; preload="none" + poster, so nothing downloads until it is in view.
 * Reduced motion → poster only. Tap opens the lightbox (full video, sound on).
 */
function Card({ item, label, onOpen, large }: { item: CreatorItem; label: string; onOpen: () => void; large?: boolean }) {
  const ref = useRef<HTMLVideoElement>(null)
  const { media } = item

  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true                       // property, not just attribute: required for iOS inline autoplay
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const io = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) v.play().catch(() => {}); else v.pause() },
      { threshold: 0.5 },
    )
    io.observe(v)
    return () => { io.disconnect(); v.pause() }
  }, [])

  return (
    <figure className={large ? 'w-[72vw] max-w-[19rem] shrink-0 snap-start md:w-auto md:max-w-none' : ''}>
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Play ${item.brand ? `${item.brand}: ` : ''}${item.title} (${fmt(media.full.duration)}, with sound)`}
        className="group relative block w-full overflow-hidden"
        style={{ aspectRatio: `${media.preview.width} / ${media.preview.height}`, backgroundColor: media.color }}
      >
        <video
          ref={ref}
          src={media.preview.src}
          poster={media.poster}
          muted
          playsInline
          loop
          preload="none"
          aria-hidden
          className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
        />
        <span className="label absolute bottom-2 left-2 flex items-center gap-1.5 rounded-[2px] bg-ink/75 px-1.5 py-1 text-paper">
          <Play className="h-2.5 w-2.5" /> {fmt(media.full.duration)}
        </span>
      </button>
      <figcaption className="mt-2">
        <span className="label flex items-baseline justify-between gap-2 text-ink">
          <span className="truncate">{label}</span>
          {item.year && <span className="text-mute">{item.year}</span>}
        </span>
        <span className="mt-0.5 block text-[13px] leading-snug text-ink/70">{item.title}</span>
      </figcaption>
    </figure>
  )
}

/**
 * Two rows:
 *  A. Brand partnerships: larger cards, labelled "(01) QUINCE"; swipe strip on phones.
 *  B. Selected work: mixed orientations without cropping. Vertical cards take
 *     one column, horizontal ones span two. Order in site.ts keeps verticals
 *     together and horizontals paired, so rows fill and numbering stays in order.
 */
export function CreatorVideos({ brand, selected }: { brand: CreatorItem[]; selected: CreatorItem[] }) {
  const all = [...brand, ...selected]
  const [open, setOpen] = useState<number | null>(null)

  return (
    <div className="pb-[24svh]">
      {brand.length > 0 && (
        <section aria-labelledby="brand-partnerships">
          <h3 id="brand-partnerships" className="label mx-4 flex justify-between border-t border-ink/15 pt-2 text-mute md:mx-auto md:max-w-5xl">
            <span>(A) Brand partnerships</span><span>{brand.length} {brand.length === 1 ? 'brand' : 'brands'}</span>
          </h3>
          <div className="mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] md:mx-auto md:grid md:max-w-3xl md:grid-cols-2 md:gap-8 md:overflow-visible md:px-6 [&::-webkit-scrollbar]:hidden">
            {brand.map((item, i) => (
              <Card key={item.id} item={item} large label={`(${String(i + 1).padStart(2, '0')}) ${item.brand}`} onOpen={() => setOpen(i)} />
            ))}
          </div>
        </section>
      )}

      {selected.length > 0 && (
        <section aria-labelledby="selected-work" className="mt-[14svh]">
          <h3 id="selected-work" className="label mx-4 flex justify-between border-t border-ink/15 pt-2 text-mute md:mx-auto md:max-w-5xl">
            <span>(B) Selected work</span><span>{selected.length} videos</span>
          </h3>
          <div className="mt-5 grid grid-cols-2 items-start gap-x-3 gap-y-8 px-4 md:mx-auto md:max-w-5xl md:grid-cols-4 md:gap-x-6 md:gap-y-12 md:px-6">
            {selected.map((item, i) => (
              <div key={item.id} className={item.media.orientation === 'horizontal' ? 'col-span-2' : ''}>
                <Card item={item} label={String(i + 1).padStart(2, '0')} onOpen={() => setOpen(brand.length + i)} />
              </div>
            ))}
          </div>
        </section>
      )}

      <VideoLightbox items={all} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </div>
  )
}
