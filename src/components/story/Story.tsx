'use client'

import { useEffect, useLayoutEffect } from 'react'
import { profile } from '@/content/site'
import { MotionProvider } from '../MotionProvider'
import { CompactHeader } from '../CompactHeader'
import { Chapter } from '../Chapter'
import { PhotoOpener } from '../photography/PhotoOpener'
import { PhotoColumn } from '../photography/PhotoColumn'
import { WorkIndex } from '../WorkIndex'
import { VideoCard } from '../VideoCard'
import { Favorites } from '../Favorites'
import { WorkWithMe } from '../WorkWithMe'
import { CreatorVideos } from '../CreatorVideos'
import { HeroMotion } from './HeroMotion'
import type { StoryData, SwapState } from './types'

/**
 * The animated story. Loaded by <StoryLoader> after the page's load event, so
 * framer-motion and everything below the fold stays out of the first-load
 * bundle. Replaces the server-rendered <StoryFallback> without moving the
 * visitor: see the layout effect below.
 */
export default function Story({ data, swap }: { data: StoryData; swap: SwapState }) {
  const n = (id: string) => data.chapters.find((c) => c.id === id)?.n ?? ''
  const intro = (id: string) => data.chapters.find((c) => c.id === id)?.intro || undefined
  const seen = (id: string) => swap.seen.includes(id)

  // Runs after the swap is committed but before the browser paints it: put the
  // visitor back on the same chapter, at the same place. Chapter headers have
  // identical geometry in both versions, so an offset inside a header maps 1:1.
  // Past the header, keep the same distance into the body: both versions start
  // their body with the same thing, and the fallback body is much shorter, so a
  // proportional mapping would throw the visitor deep into the real chapter.
  useLayoutEffect(() => {
    const a = swap.anchor
    if (!a) return
    const sec = document.getElementById(a.id)
    if (!sec) return
    const headerH  = sec.querySelector('header')?.offsetHeight ?? 0
    const sectionH = sec.offsetHeight
    const offset = a.offset <= a.headerH ? a.offset : headerH + (a.offset - a.headerH)
    const top = sec.getBoundingClientRect().top + window.scrollY
    // put that point of the chapter back on the same reading line
    window.scrollTo({ top: Math.max(0, top + Math.min(offset, sectionH - 1) - a.line), behavior: 'instant' as ScrollBehavior })
  }, [swap])

  useEffect(() => { document.documentElement.dataset.storyReady = 'true' }, [])

  const creatorCount = data.creator ? data.creator.brand.length + data.creator.selected.length : 0

  return (
    <MotionProvider>
      <HeroMotion />
      <CompactHeader name={profile.name} chapters={data.chapters} />

      {data.creator && (
        <Chapter
          id="creator" n={n('creator')} label="Content Creator" intro={intro('creator')} seen={seen('creator')}
          specs={[`${creatorCount} videos`, 'Instagram · TikTok', 'NJ / NYC']}
        >
          <CreatorVideos brand={data.creator.brand} selected={data.creator.selected} />
        </Chapter>
      )}

      {data.photography && (
        <Chapter id="photography" n={n('photography')} label="Photography" intro={intro('photography')} specs={data.photography.specs} seen={seen('photography')}>
          <PhotoOpener photo={data.photography.opener} caption={data.photography.caption} />
          <PhotoColumn sets={data.photography.sets} />
        </Chapter>
      )}

      {data.work.length > 0 && (
        <Chapter id="work" n={n('work')} label="Work" intro={intro('work')} specs={[`${data.work.length} projects`, 'Data · AI · Web', 'GitHub ↗']} seen={seen('work')}>
          <WorkIndex projects={data.work} />
        </Chapter>
      )}

      {data.videos.length > 0 && (
        <Chapter id="videos" n={n('videos')} label="Videos" intro={intro('videos')} specs={[`${data.videos.length} videos`, 'Tap to play', 'Sound on']} seen={seen('videos')}>
          <ul className="mx-auto grid max-w-5xl grid-cols-1 gap-y-16 px-4 pb-[24svh] sm:grid-cols-2 sm:gap-x-6 md:px-6">
            {data.videos.map(({ video, poster, pending }) => (
              <li key={video.id} className={video.platform === 'youtube' ? 'sm:col-span-2' : 'mx-auto w-full max-w-[20rem]'}>
                <VideoCard video={video} poster={poster} pending={pending} />
              </li>
            ))}
          </ul>
        </Chapter>
      )}

      {data.favorites && (
        <Chapter
          id="favorites" n={n('favorites')} label="Favorites" intro={intro('favorites')} seen={seen('favorites')}
          specs={[data.favorites.items.length ? `${data.favorites.items.length} picks` : 'Storefront', 'via ShopMy', 'Affiliate links']}
        >
          <Favorites items={data.favorites.items} storefront={data.favorites.storefront} disclosure={data.favorites.disclosure} />
        </Chapter>
      )}

      <WorkWithMe n={n('work-with-me')} seen={seen('work-with-me')} />
    </MotionProvider>
  )
}
