'use client'

import { useRef } from 'react'
import Image from 'next/image'
import { m, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import type { Photo } from '@/lib/photos'

/**
 * Pinned opener: the frame starts as a window in the paper and opens to
 * full-bleed as you scroll, while the photo settles from 1.3× to 1×.
 *
 * Portrait screens (phones): "full-bleed" is a full-width 4:5 frame centred
 * on the paper, not the whole screen. Filling a 390×844 screen with a 3:2
 * photo would show a blurry ~35% slice of it; 4:5 keeps ~53% of the frame,
 * placed by the photo's focal point (site.ts → photography.focus).
 */
// Portrait: full-width 4:5 frame, centred. Landscape: the whole screen.
const BOX = 'relative aspect-[4/5] max-h-full w-full landscape:absolute landscape:inset-0 landscape:aspect-auto'

export function PhotoOpener({ photo, caption }: { photo: Photo; caption: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduced = useReducedMotion()
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ['start start', 'end end'] })

  const clipPath = useTransform(p, [0, 0.7], ['inset(24% 22% 24% 22%)', 'inset(0% 0% 0% 0%)'])
  const scale    = useTransform(p, [0, 0.7], [1.3, 1])
  const capShow  = useTransform(p, [0.55, 0.75], [0, 1])

  const img = (
    <Image
      src={photo.src}
      alt={caption}
      fill
      // rendered size = the cover-fit photo × the 1.3 start scale (portrait: 4:5 box → 1.875 × 1.3 ≈ 2.45 × width)
      sizes="(orientation: portrait) 245vw, 130vw"
      className="object-cover"
      style={{ objectPosition: photo.focus ?? '50% 50%' }}
    />
  )

  if (reduced) {
    return (
      <div className="relative flex h-svh items-center">
        <div className={BOX} style={{ backgroundColor: photo.color }}>{img}</div>
      </div>
    )
  }

  return (
    <div ref={ref} className="relative h-[220svh]">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden">
        <div className={BOX}>
          <m.div className="absolute inset-0 will-change-[clip-path]" style={{ clipPath, backgroundColor: photo.color }}>
            <m.div className="absolute inset-0" style={{ scale }}>{img}</m.div>
          </m.div>
          <m.p
            className="label absolute bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.6)] landscape:bottom-12"
            style={{ opacity: capShow }}
          >
            {caption}
          </m.p>
        </div>
      </div>
    </div>
  )
}
