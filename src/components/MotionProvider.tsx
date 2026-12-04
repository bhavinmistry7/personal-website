'use client'

import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion'

/**
 * - LazyMotion with features passed synchronously: the whole Story (which is
 *   the only thing that uses motion) is already a lazy chunk, so the animation
 *   features ship inside it as one piece instead of a second request that
 *   would delay the reveals after the swap.
 *   `strict` makes any accidental full `motion.*` import an error.
 * - reducedMotion="user": honours the OS "reduce motion" setting.
 */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  )
}
