import Image from 'next/image'
import { profile, chapters, links, visible } from '@/content/site'
import { photo } from '@/lib/photos'
import { LinkList } from './LinkList'
import { SocialIcons } from './SocialIcons'
import { ArrowDown } from './Icons'

// Faint film grain (static SVG noise, white at 5% alpha), tiled
const GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .05 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")"

/**
 * First screen = the link page. Pure server component: no client JS, so every
 * link works before (and without) JavaScript.
 *
 * Avatar → name → bio → icon row → link list, centred, on ink.
 * Not sticky in CSS on purpose: with 20+ links the page must scroll normally.
 * Once the Story loads, <HeroMotion> pins it so its last link stays in view
 * while the paper panel slides up over it.
 */
export function Hero() {
  const avatar = photo(profile.avatar)
  const count = visible(links).length

  return (
    <section
      id="top"
      aria-label="Links"
      className="relative min-h-svh bg-ink text-paper"
      style={{ backgroundImage: `radial-gradient(ellipse 80% 45% at 50% 0%, rgba(255,255,255,0.07), transparent 70%), ${GRAIN}` }}
    >
      {/* Corner spec labels */}
      <p className="label absolute left-4 top-[max(0.75rem,env(safe-area-inset-top))] text-white/60 md:left-6">({String(count).padStart(2, '0')}) Links</p>
      <a href={`#${chapters[0].id}`} className="label absolute right-4 top-[max(0.75rem,env(safe-area-inset-top))] text-white/60 transition-colors hover:text-white md:right-6">
        Index ↓
      </a>

      <div id="hero-content" className="relative mx-auto flex w-full max-w-[28rem] flex-col items-center px-4 pb-10 pt-[max(2rem,calc(env(safe-area-inset-top)+1.25rem))] md:pt-[12svh]">
        <span
          className="relative h-24 w-24 overflow-hidden rounded-full ring-1 ring-white/20 md:h-28 md:w-28"
          style={{ backgroundColor: avatar.color }}
        >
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

        <h1 className="mt-3 text-name font-medium uppercase">{profile.name}</h1>
        <p className="mt-1 text-center text-[10.5px] uppercase tracking-[0.08em] text-white/75">{profile.bio}</p>

        <SocialIcons className="mt-1" />

        <div className="mt-2 w-full">
          <LinkList />
        </div>

        <a
          href={`#${chapters[0].id}`}
          className="label mt-8 flex items-center gap-2 text-white/60 transition-colors hover:text-white"
        >
          <ArrowDown /> {chapters.slice(0, 3).map((c) => c.label).join(' · ')} · More
        </a>
      </div>

      {/* Dims the links as the panel slides over (driven by HeroMotion) */}
      <div id="hero-shade" aria-hidden className="pointer-events-none absolute inset-0 bg-ink opacity-0" />
    </section>
  )
}
