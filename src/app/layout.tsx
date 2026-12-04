import type { Metadata, Viewport } from 'next'
import { Geist, Geist_Mono, Inter_Tight, Newsreader } from 'next/font/google'
import Script from 'next/script'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'
import { profile } from '@/content/site'
import './globals.css'

// Geist / Geist Mono are only used below the first screen: no preload, so they don't compete with the avatar (LCP)
const sans = Geist({ subsets: ['latin'], variable: '--font-sans', display: 'swap', preload: false })
const mono = Geist_Mono({ subsets: ['latin'], variable: '--font-mono', display: 'swap', preload: false })
// First screen (link page): Inter Tight for everything, Newsreader for the name only
const tight = Inter_Tight({ subsets: ['latin'], weight: ['400'], variable: '--font-tight', display: 'swap' })   // one weight: smallest file (LCP)
const serif = Newsreader({ subsets: ['latin'], weight: ['400'], style: ['normal'], variable: '--font-serif', display: 'swap' })

const title = `${profile.name} · ${profile.title}`

// Umami Cloud (link-click analytics). Off unless a website ID is configured.
// Counts only the production hosts (www + bare domain) unless overridden, so
// previews and localhost are never tracked.
const umamiId   = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID
const host      = new URL(profile.url).host
const umamiDomains = process.env.NEXT_PUBLIC_UMAMI_DOMAINS ?? [host, host.replace(/^www\./, '')].join(',')

// Share image (src/app/og.png/route.tsx). Bump OG_VERSION whenever it changes:
// iMessage, Instagram, X etc. cache by URL, so a new ?v= makes them re-fetch.
const OG_VERSION = '4'
const ogImage = {
  url:    `${profile.url}/og.png?v=${OG_VERSION}`,   // absolute: https://www.bhavinmistry.club/og.png?v=…
  width:  1200,
  height: 630,
  alt:    `${profile.name}: ${profile.bio}`,
  type:   'image/png',
}

export const metadata: Metadata = {
  metadataBase: new URL(profile.url),
  title,
  description:  profile.description,
  alternates:   { canonical: '/' },
  openGraph: {
    type:        'website',
    locale:      'en_US',
    url:         '/',
    siteName:    profile.name,
    title,
    description: profile.description,
    images:      [ogImage],
  },
  twitter: {
    card:        'summary_large_image',
    title,
    description: profile.description,
    images:      [ogImage],
  },
}

export const viewport: Viewport = {
  themeColor:   '#F2F2F0',   // browser chrome matches the paper link page
  colorScheme:  'light',
  viewportFit:  'cover',     // lets the hero run under the notch; safe-area padding keeps text clear
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${mono.variable} ${tight.variable} ${serif.variable}`}>
      <body>
        {children}
        <Analytics />       {/* page views (Vercel, free on Hobby) */}
        <SpeedInsights />   {/* real-user LCP/INP/CLS (Vercel, free on Hobby) */}
        {umamiId && (
          // lazyOnload: injected after the page's load event, so it never touches LCP
          <Script src="https://cloud.umami.is/script.js" data-website-id={umamiId} data-domains={umamiDomains} strategy="lazyOnload" />
        )}
      </body>
    </html>
  )
}
