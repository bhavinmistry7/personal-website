import { socials, visible, isPending } from '@/content/site'
import { trackClick } from '@/lib/track'
import { InstagramIcon, TikTokIcon } from './Icons'

const ICONS: Record<string, (p: { className?: string }) => React.ReactNode> = {
  instagram: InstagramIcon,
  tiktok:    TikTokIcon,
}

/** Icon row under the bio. 44px tap targets; server-rendered anchors. */
export function SocialIcons({ placement = 'hero-icons', className = '' }: { placement?: string; className?: string }) {
  return (
    <ul className={`flex items-center justify-center gap-1 ${className}`}>
      {visible(socials).map((s) => {
        const Icon = ICONS[s.id]
        if (!Icon) return null
        return (
          <li key={s.id} className="relative">
            <a
              href={s.href || undefined}
              {...trackClick(s.id, placement)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.handle ? `${s.label} ${s.handle}` : s.label}
              className="flex h-11 w-11 items-center justify-center text-white/85 transition-colors duration-200 hover:text-white"
            >
              <Icon />
            </a>
            {isPending(s) && <span className="todo-tag absolute -right-1 top-0">todo</span>}
          </li>
        )
      })}
    </ul>
  )
}
