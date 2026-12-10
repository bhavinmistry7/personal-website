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

  return (
    <div className="w-full">
      {groups.map((g, gi) => {
        const hasSponsored = g.items.some((l) => l.sponsored)
        return (
          <section key={`${g.name ?? 'main'}-${gi}`} aria-label={g.name ?? 'Links'} className={g.name ? 'mt-5' : ''}>   {/* same gap as icons → first hairline */}
            {g.name && (
              <h2 className="mb-2 text-[14px] font-normal leading-none text-mute">{g.name}</h2>
            )}
            <ol>
              {g.items.map((link) => {
                const pending = isPending(link)

                if (link.featured) {
                  return (
                    <li key={link.id} className="my-2">
                      <a
                        href={link.href || undefined}
                        {...trackClick(link.id, 'hero')}
                        target="_blank"
                        rel={rel(link)}
                        className="group flex min-h-[4rem] items-center gap-3 border border-ink/15 px-3 py-2.5 transition-colors duration-200 hover:bg-ink/[0.04] active:bg-ink/[0.07]"
                      >
                        {link.thumbnail && <Thumb src={link.thumbnail} alt="" />}
                        <span className="min-w-0 flex-1">
                          <span className="flex items-baseline gap-2">
                            <span className="truncate text-[16px]">{link.label}</span>
                            {pending && <span className="todo-tag">todo</span>}
                          </span>
                          {link.description && (
                            <span className="mt-0.5 block truncate text-[13px] leading-snug text-mute">{link.description}</span>
                          )}
                        </span>
                        <ArrowUpRight className="h-3 w-3 shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </a>
                    </li>
                  )
                }

                return (
                  <li key={link.id} className="border-t border-ink/[0.14] last:border-b">
                    <a
                      href={link.href || undefined}
                      {...trackClick(link.id, 'hero')}
                      target="_blank"
                      rel={rel(link)}
                      className="group -mx-2 flex h-14 items-center justify-between gap-3 px-2 transition-colors duration-200 hover:bg-ink/[0.04] active:bg-ink/[0.07]"
                    >
                      <span className="flex min-w-0 items-baseline gap-2">
                        <span className="truncate text-[16px]">{link.label}</span>
                        {pending && <span className="todo-tag">todo</span>}
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-[14px] text-mute transition-colors group-hover:text-ink">
                        {link.handle}
                        <ArrowUpRight className="transition-transform duration-300 ease-out group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                      </span>
                    </a>
                  </li>
                )
              })}
            </ol>
            {hasSponsored && <p className="mt-1.5 text-[12px] leading-[1.3] text-mute">{linkDisclosure}</p>}
          </section>
        )
      })}
    </div>
  )
}
