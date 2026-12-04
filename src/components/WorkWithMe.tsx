import { trackClick } from '@/lib/track'
import { workWithMe, workedWith, profile, socials, visible, isDev } from '@/content/site'
import { MaskReveal, SeenContext } from './MaskReveal'
import { ArrowUpRight } from './Icons'

/**
 * Dark outro: brand partnerships + creative direction, creator stats, mailto
 * CTA, footer. `#book` (the old anchor) is kept as an alias at the top.
 * The <header> geometry is mirrored exactly by StoryFallback (swap anchoring).
 */
export function WorkWithMe({ n, seen }: { n: string; seen?: boolean }) {
  const mailto = `mailto:${profile.email}?subject=${encodeURIComponent(workWithMe.subject)}`
  const year = new Date().getFullYear()
  // Stats with no value yet: shown as TODO in dev, hidden in production
  const stats = workWithMe.stats.filter((s) => isDev || s.value)

  return (
    <SeenContext.Provider value={!!seen}>
    <section id="work-with-me" data-tone="dark" aria-labelledby="work-with-me-title" className="relative bg-ink text-paper">
      <span id="book" aria-hidden className="absolute top-0" />
      <header className="px-4 pt-[22svh] md:px-6 md:pt-[26svh]">
        <div className="label flex justify-between border-t border-white/20 pt-2 text-white/60">
          <span>{n}</span>
          <span>Partnerships</span>
        </div>
        <MaskReveal as="h2" className="mt-3 text-[clamp(2.75rem,12vw,13rem)] font-medium uppercase leading-[0.9] tracking-[-0.045em]">
          <span id="work-with-me-title">Work with me</span>
        </MaskReveal>
        <MaskReveal as="p" delay={0.12} className="mt-6 max-w-[36ch] text-[15px] leading-snug text-white/70 md:text-[17px]">
          {workWithMe.pitch}
        </MaskReveal>
        {workedWith && <p className="label mt-5 text-white/60">{workedWith}</p>}
      </header>
      <div className="px-4 pb-8 md:px-6">
        {/* What I do */}
        <ol className="mt-[10svh] border-t border-white/20">
          {workWithMe.offers.map((o, i) => (
            <li key={o.title} className="grid grid-cols-[2.5rem_1fr] gap-x-3 border-b border-white/20 py-6 md:grid-cols-[6rem_1fr_1fr] md:items-baseline md:py-8">
              <span className="label text-white/60">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="text-[clamp(1.5rem,5vw,3.25rem)] font-medium uppercase leading-[0.95] tracking-[-0.035em]">{o.title}</h3>
              <p className="col-start-2 mt-3 max-w-[40ch] text-[14px] leading-snug text-white/70 md:col-start-3 md:mt-0">{o.description}</p>
            </li>
          ))}
        </ol>

        {/* Creator stats */}
        {stats.length > 0 && (
          <dl className="mt-[8svh] grid grid-cols-3 border-t border-white/20">
            {stats.map((s, i) => (
              <div key={s.label} className={`py-6 md:py-8 ${i > 0 ? 'border-l border-white/20 pl-3 md:pl-6' : 'pr-3'}`}>
                <dt className="label text-white/60">{s.label}</dt>
                <dd className="mt-2 text-[clamp(1.75rem,6vw,4.5rem)] font-medium leading-none tracking-[-0.04em]">
                  {s.value || <span className="todo-tag align-middle">todo</span>}
                </dd>
              </div>
            ))}
          </dl>
        )}

        {/* CTA */}
        <div className="mt-[10svh] flex flex-col items-center gap-4">
          <a
            href={mailto}
            {...trackClick('work-with-me', 'outro')}
            className="chrome-fill group flex h-14 w-full max-w-[26rem] items-center justify-between rounded-[3px] px-5 text-ink transition-transform duration-300 ease-out active:scale-[0.985]"
          >
            <span className="text-[13px] font-medium uppercase tracking-[0.06em]">{workWithMe.cta}</span>
            <ArrowUpRight className="h-3 w-3 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </a>
          <a href={`mailto:${profile.email}`} className="label text-white/60 transition-colors hover:text-white">
            {profile.email}
          </a>
        </div>

        {/* Footer: socials only */}
        <footer className="pb-safe mt-[18svh] grid gap-4 border-t border-white/20 pt-4 md:grid-cols-[1fr_auto_1fr] md:items-center">
          <p className="label text-white/60">© {year} {profile.name}</p>
          <ul className="flex flex-wrap gap-x-4 gap-y-2">
            {visible(socials).filter((l) => l.href).map((l) => (
              <li key={l.id}>
                <a href={l.href} {...trackClick(l.id, 'footer')} target="_blank" rel="noopener noreferrer" className="label text-white/60 transition-colors hover:text-white">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
          <a href="#top" className="label text-white/60 transition-colors hover:text-white md:justify-self-end">Back to links ↑</a>
        </footer>
      </div>
    </section>
    </SeenContext.Provider>
  )
}
