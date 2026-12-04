import Image from 'next/image'
import { profile, chapters } from '@/content/site'
import { photo } from '@/lib/photos'
import { LinkList } from './LinkList'
import { SocialIcons } from './SocialIcons'

/**
 * First screen = the link page. Pure server component: no client JS, so every
 * link works before (and without) JavaScript.
 *
 * Paper, flat. Avatar → name (Newsreader) → bio → icon row → link list
 * (Inter Tight), centred, then one quiet ↓ into the chapters, which are the
 * same paper, so the page reads as one piece.
 * Not sticky in CSS on purpose: with 20+ links the page must scroll normally.
 * Once the Story loads, <HeroMotion> pins it so its last link stays in view
 * while the story panel slides up over it.
 */
export function Hero() {
  const avatar = photo(profile.avatar)

  return (
    <section id="top" aria-label="Links" className="relative flex min-h-svh flex-col bg-paper font-tight text-ink">
      <div
        id="hero-content"
        className="relative mx-auto flex w-full max-w-[26rem] flex-1 flex-col items-center px-6 pt-[max(3.5rem,calc(env(safe-area-inset-top)+2rem))] md:pt-[14svh]"
      >
        <span className="relative h-24 w-24 overflow-hidden rounded-full md:h-28 md:w-28" style={{ backgroundColor: avatar.color }}>
          <Image
            src={avatar.src}
            alt={profile.name}
            fill
            priority
            fetchPriority="high"
            loading="eager"
            sizes="112px"
            className="object-cover"
          />
        </span>

        <h1 className="mt-5 text-center font-serif text-[34px] font-normal leading-none tracking-[-0.01em]">{profile.name}</h1>
        <p className="mt-2 text-center text-[15px] leading-snug text-mute">{profile.bio}</p>

        <SocialIcons className="mt-3" />

        <div className="mt-5 w-full">
          <LinkList />
        </div>
      </div>

      {/* One quiet scroll cue into the chapters */}
      <a
        href={`#${chapters[0].id}`}
        aria-label={`Scroll to ${chapters[0].label}`}
        className="mx-auto mb-[max(1rem,env(safe-area-inset-bottom))] mt-8 flex h-11 w-11 items-center justify-center text-[18px] text-mute transition-colors hover:text-ink"
      >
        ↓
      </a>

      {/* Fades the links as the story panel slides over (driven by HeroMotion) */}
      <div id="hero-shade" aria-hidden className="pointer-events-none absolute inset-0 bg-paper opacity-0" />
    </section>
  )
}
