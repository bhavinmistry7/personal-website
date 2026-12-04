'use client'

import { useEffect, useRef } from 'react'
import type { CreatorItem } from './CreatorVideos'

/**
 * Full video in a native <dialog> (focus trap, Esc, inert page for free).
 * The full file is only requested here, on tap: `src` is set while open and
 * removed on close. Plays with sound (the tap is the user gesture) and native
 * controls. Swipe down / Esc / ✕ closes; swipe left/right or ←/→ moves.
 */
export function VideoLightbox({
  items, index, onIndex, onClose,
}: {
  items: CreatorItem[]
  index: number | null
  onIndex: (i: number) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const start = useRef<{ x: number; y: number } | null>(null)
  const open = index !== null
  const item = open ? items[index] : null

  useEffect(() => {
    const d = dialog.current
    if (!d) return
    if (open && !d.open) d.showModal()
    if (!open && d.open) d.close()
    document.documentElement.style.overflow = open ? 'hidden' : ''
    return () => { document.documentElement.style.overflow = '' }
  }, [open])

  // New item → play it with sound; closing → stop and drop the source
  useEffect(() => {
    const v = video.current
    if (!v) return
    if (item) {
      v.muted = false
      v.play().catch(() => {})            // if the browser blocks sound, native controls let the viewer start it
    }
    return () => { v.pause(); v.removeAttribute('src'); v.load() }
  }, [item])

  const go = (d: number) => { if (index !== null) onIndex((index + d + items.length) % items.length) }

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  return (
    <dialog
      ref={dialog}
      onCancel={(e) => { e.preventDefault(); onClose() }}
      onTouchStart={(e) => { const t = e.touches[0]; start.current = { x: t.clientX, y: t.clientY } }}
      onTouchEnd={(e) => {
        if (!start.current) return
        const t = e.changedTouches[0]
        const dx = t.clientX - start.current.x, dy = t.clientY - start.current.y
        start.current = null
        if (dy > 90 && Math.abs(dy) > Math.abs(dx)) onClose()
        else if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? 1 : -1)
      }}
      className="m-0 h-[100dvh] max-h-none w-screen max-w-none bg-ink/95 p-0 text-paper backdrop:bg-transparent"
      aria-label="Video player"
    >
      {item && (
        <div className="flex h-full w-full flex-col">
          <div className="pt-safe flex items-center justify-between px-4 md:px-6">
            <p className="label text-white/70">
              {String(index! + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </p>
            <button type="button" onClick={onClose} className="label h-11 px-1" autoFocus>Close ✕</button>
          </div>

          <div className="flex min-h-0 flex-1 items-center justify-center px-3 md:px-16">
            <video
              key={item.id}
              ref={video}
              src={item.media.full.src}
              poster={item.media.poster}
              controls
              playsInline
              autoPlay
              preload="auto"
              className="max-h-full max-w-full"
              style={{ aspectRatio: `${item.media.full.width} / ${item.media.full.height}`, backgroundColor: item.media.color }}
            />
          </div>

          <div className="pb-safe flex items-center justify-between gap-3 px-4 md:px-6">
            <button type="button" onClick={() => go(-1)} className="label h-11 shrink-0 whitespace-nowrap px-1">← Prev</button>
            <p className="label truncate text-center text-white/70">
              {item.brand ? `${item.brand} · ` : ''}{item.title}
            </p>
            <button type="button" onClick={() => go(1)} className="label h-11 shrink-0 whitespace-nowrap px-1">Next →</button>
          </div>
        </div>
      )}
    </dialog>
  )
}
