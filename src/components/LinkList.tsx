import Image from 'next/image'
import { links, linkDisclosure, visible, isPending, type LinkItem } from '@/content/site'
import { photo } from '@/lib/photos'
import { trackClick } from '@/lib/track'
import { ArrowUpRight } from './Icons'

const rel = (l: LinkItem) => (l.sponsored ? 'sponsored noopener noreferrer' : 'noopener noreferrer')
const isUrl = (s: string) => /^https?:\/\//.test(s)

type Group = { name: string | undefined; items: LinkItem[] }

/** Consecutive links with the same `group` become one block with one label. */
function grouped(items: LinkItem[]): Group[] {
  const out: Group[] = []
  for (const l of items) {
    const last = out[out.length - 1]
    if (last && last.name === l.group) last.items.push(l)
    else out.push({ name: l.group, items: [l] })
  }
  return out
}

function Thumb({ src, alt }: { src: string; alt: string }) {
  if (isUrl(src)) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={src} alt={alt} width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 object-cover" />
  }
  const p = photo(src)
  return (
    <span className="relative h-12 w-12 shrink-0 overflow-hidden" style={{ backgroundColor: p.color }}>
      <Image src={p.src} alt={alt} fill sizes="48px" className="object-cover" />
    </span>
  )
}

/**
 * The link stack: plain server-rendered anchors, so every link works before
 * (and without) JS. Built to grow: group labels, featured rows, affiliate
 * disclosure, all driven by `links` in site.ts.
 */
export function LinkList() {
  const groups = grouped(visible(links))
  let n = 0

  return (
    <div className="w-full">
      {groups.map((g, gi) => {
        const hasSponsored = g.items.some((l) => l.sponsored)
        return (
          <section key={`${g.name ?? 'main'}-${gi}`} aria-label={g.name ?? 'Links'} className={g.name ? 'mt-3.5' : ''}>
            {g.name && (
              <h2 className="label mb-1 text-white/60">({g.name})</h2>
            )}
            <ol>
              {g.items.map((link) => {
                n += 1
                const num = String(n).padStart(2, '0')
                const pending = isPending(link)

                if (link.featured) {
                  return (
                    <li key={link.id} className="my-1.5">
                      <a
                        href={link.href || undefined}
                        {...trackClick(link.id, 'hero')}
                        target="_blank"
                        rel={rel(link)}
                        className="group flex min-h-[3.75rem] items-center gap-3 border border-white/20 bg-white/[0.05] px-3 py-2 transition-colors duration-200 hover:bg-white/[0.09] active:bg-white/[0.12]"
                      >
                        {link.thumbnail && <Thumb src={link.thumbnail} alt="" />}
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2.5">
                            <span className="font-mono text-micro text-white/60">{num}</span>
                            <span className="truncate text-[13px] font-medium uppercase tracking-[0.05em]">{link.label}</span>
                            {pending && <span className="todo-tag">todo</span>}
                          </span>
                          {link.description && (
                            <span className="mt-0.5 block truncate pl-[1.85rem] text-[12px] leading-snug text-white/70">{link.description}</span>
                          )}
                        </span>
                        <ArrowUpRight className="h-3 w-3 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    </li>
                  )
                }

                return (
                  <li key={link.id} className="border-t border-white/15 last:border-b">
                    <a
                      href={link.href || undefined}
                      {...trackClick(link.id, 'hero')}
                      target="_blank"
                      rel={rel(link)}
                      className="group -mx-2 flex h-11 items-center justify-between gap-3 px-2 transition-colors duration-200 hover:bg-white/[0.06] active:bg-white/10"
                    >
                      <span className="flex min-w-0 items-baseline gap-2.5">
                        <span className="font-mono text-micro text-white/60">{num}</span>
                        <span className="truncate text-[12px] font-medium uppercase tracking-[0.06em]">{link.label}</span>
                        {pending && <span className="todo-tag">todo</span>}
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-[11px] uppercase tracking-[0.06em] text-white/75 transition-colors group-hover:text-white">
                        {link.handle}
                        <ArrowUpRight className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </a>
                  </li>
                )
              })}
            </ol>
            {hasSponsored && <p className="mt-1.5 text-[11px] leading-snug text-white/60">{linkDisclosure}</p>}
          </section>
        )
      })}
    </div>
  )
}
