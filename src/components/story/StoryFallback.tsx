import { workWithMe, profile, socials, visible } from '@/content/site'
import type { StoryData } from './types'

/**
 * Static, server-rendered version of the story: same chapters, ids, headings,
 * copy and links, no motion and no photos/videos. It is what no-JS visitors
 * and crawlers get, and what sits below the fold for the moment before the
 * animated <Story> loads.
 */
export function StoryFallback({ data }: { data: StoryData }) {
  const ch = (id: string) => data.chapters.find((c) => c.id === id)

  const Head = ({ id }: { id: string }) => {
    const c = ch(id)!
    return (
      <header className="px-4 pb-[8svh] pt-[24svh] md:px-6 md:pt-[28svh]">
        <p className="label text-mute">{c.n}</p>
        <h2 className="mt-2 text-[clamp(2.75rem,12vw,13rem)] font-medium uppercase leading-[0.9] tracking-[-0.045em]">{c.label}</h2>
        {c.intro && <p className="mt-6 max-w-[34ch] text-[15px] leading-snug text-ink/65 md:text-[17px]">{c.intro}</p>}
      </header>
    )
  }

  return (
    <div className="bg-paper text-ink">
      {data.creator && (
        <section id="creator">
          <Head id="creator" />
          <ul className="space-y-3 px-4 pb-[20svh] md:px-6">
            {data.creator.items.map((v) => (
              <li key={v.id}>
                <p className="label">{v.brand}{v.year ? `, ${v.year}` : ''}</p>
                <p className="text-[14px] text-ink/70">
                  {v.link ? <a href={v.link}>{v.title}</a> : v.title}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.photography && (
        <section id="photography">
          <Head id="photography" />
          <ul className="label space-y-2 px-4 pb-[20svh] text-mute md:px-6">
            {data.photography.sets.map((s) => <li key={s.id}>{s.title}, {s.year} · {s.photos.length} frames</li>)}
          </ul>
        </section>
      )}

      {data.work.length > 0 && (
        <section id="work">
          <Head id="work" />
          <ol className="px-4 pb-[20svh] md:px-6">
            {data.work.map((p) => (
              <li key={p.id} className="border-t border-ink/15 py-8">
                <a href={p.href} className="text-[clamp(2rem,7vw,5.5rem)] font-medium uppercase leading-[0.9] tracking-[-0.04em]">{p.title}</a>
                <p className="mt-4 max-w-[38ch] text-[14px] leading-snug text-ink/65">{p.description}</p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {data.videos.length > 0 && (
        <section id="videos">
          <Head id="videos" />
          <ul className="label space-y-2 px-4 pb-[20svh] md:px-6">
            {data.videos.map(({ video }) => (
              <li key={video.id}>
                <a href={video.platform === 'youtube' ? `https://www.youtube.com/watch?v=${video.videoId}` : video.href || undefined}>
                  {video.title}, {video.year}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {data.favorites && (
        <section id="favorites">
          <Head id="favorites" />
          <ul className="space-y-2 px-4 md:px-6">
            {data.favorites.items.map((f) => (
              <li key={f.id}><a href={f.href || undefined} rel="sponsored noopener noreferrer">{f.name}{f.brand ? `, ${f.brand}` : ''}</a></li>
            ))}
            {data.favorites.storefront && (
              <li><a href={data.favorites.storefront.href || undefined} rel="sponsored noopener noreferrer">Shop everything on ShopMy</a></li>
            )}
          </ul>
          <p className="label px-4 pb-[20svh] pt-6 text-mute md:px-6">{data.favorites.disclosure}</p>
        </section>
      )}

      <section id="work-with-me" className="relative bg-ink px-4 pb-12 pt-[24svh] text-paper md:px-6">
        <span id="book" aria-hidden className="absolute top-0" />
        <h2 className="text-[clamp(2.75rem,12vw,13rem)] font-medium uppercase leading-[0.9] tracking-[-0.045em]">Work with me</h2>
        <p className="mt-6 max-w-[36ch] text-[15px] leading-snug text-white/70">{workWithMe.pitch}</p>
        <ol className="mt-10 space-y-6">
          {workWithMe.offers.map((o) => (
            <li key={o.title}>
              <h3 className="text-2xl font-medium uppercase">{o.title}</h3>
              <p className="mt-2 max-w-[40ch] text-[14px] text-white/70">{o.description}</p>
            </li>
          ))}
        </ol>
        <a href={`mailto:${profile.email}?subject=${encodeURIComponent(workWithMe.subject)}`} className="mt-10 inline-block underline">
          {workWithMe.cta}: {profile.email}
        </a>
        <ul className="label mt-12 flex flex-wrap gap-4 text-white/60">
          {visible(socials).filter((l) => l.href).map((l) => <li key={l.id}><a href={l.href}>{l.label}</a></li>)}
        </ul>
      </section>
    </div>
  )
}
