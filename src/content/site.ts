// ─────────────────────────────────────────────────────────────────────────────
// SITE CONTENT: the only file you need to edit.
//
// Drafts: anything with an empty `href` (or `draft: true`) shows up in
// `npm run dev` with a TODO tag, and is hidden automatically in production.
// Photos: refer to them by slug (filename in /public/photos without .jpg).
//   Add originals to /originals, then `npm run photos`.
// Videos: list them in creator.videos (source path in ~/Downloads/website videos),
//   then `npm run videos`.
// ─────────────────────────────────────────────────────────────────────────────

export type LinkItem = {
  id:           string
  label:        string          // "Instagram", "Brand: 15% off"
  href:         string          // '' = not set yet (hidden in production)
  handle?:      string          // small right-hand detail on normal rows ("@bhavinmistryy", "Code BHAVIN")
  group?:       string          // consecutive links with the same group get one label, e.g. 'Shop'
  featured?:    boolean         // larger row: optional thumbnail + one-line description
  thumbnail?:   string          // featured rows: photo slug or absolute image URL
  description?: string          // featured rows: one line
  sponsored?:   boolean         // affiliate / shop link → rel="sponsored"; its group shows the disclosure
  draft?:       boolean
}

export type PhotoSet = {
  id:     string
  title:  string                // "San Francisco, CA"
  year:   string
  photos: string[]              // slugs from photos.generated.json
}

export type Project = {
  id:          string
  title:       string
  kind:        string           // "Data / AI"
  year:        string
  description: string
  stack:       string[]
  href:        string
}

export type CreatorVideo = {
  id:     string                // stable slug: names the files in /public/videos
  file:   string                // source path, relative to the videos folder (see scripts/optimize-videos.mjs)
  title:  string
  brand?: string                // set → shown in the "Brand partnerships" row + listed under Work with me
  year?:  string
  link?:  string                // optional link to the live post / campaign
  draft?: boolean
}

export type Favorite = {
  id:     string
  name:   string
  brand?: string
  price?: string
  image:  string                // photo slug or absolute URL
  href:   string
  draft?: boolean
}

// ── IDENTITY ─────────────────────────────────────────────────────────────────
export const profile = {
  name:        'Bhavin Mistry',
  bio:         'tech & content',   // one line under the name (kept lowercase)
  title:       'tech & content',   // used in page title, share card and OG image
  location:    'NJ / NYC',
  email:       'bhavinmistrymedia@gmail.com',
  url:         'https://www.bhavinmistry.club',   // primary host (bhavinmistry.club redirects here)
  description: 'Bhavin Mistry: tech & content. Links, videos, photography, projects and brand partnerships, NJ/NYC.',
  avatar:      'me-portrait',  // crop is set in scripts/optimize-photos.mjs → TRANSFORMS
}

// ── SOCIALS (icon row under the bio, and the first link rows) ────────────────
export const socials: LinkItem[] = [
  { id: 'instagram', label: 'Instagram', handle: '@bhavinmistryy', href: 'https://www.instagram.com/bhavinmistryy/' },
  { id: 'tiktok',    label: 'TikTok',    handle: '@bhxvinn',       href: 'https://www.tiktok.com/@bhxvinn' },
]

// ── LINKS (first screen, top to bottom) ──────────────────────────────────────
// Add a link = add one object. Examples:
//   normal:    { id: 'x', label: 'Brand: 15% off', handle: 'Code BHAVIN', href: 'https://…', group: 'Shop', sponsored: true }
//   featured:  { id: 'y', label: 'My ShopMy', description: 'Everything I use', thumbnail: '<photo slug or URL>', href: 'https://…', group: 'Shop', featured: true, sponsored: true }
// Keep links of the same group next to each other.
export const links: LinkItem[] = [
  ...socials,
  // Amazon Associates link: keep the URL exactly as Amazon gives it (tag + query params)
  { id: 'amazon-list', label: 'My Amazon favorites', handle: 'Amazon', href: 'https://www.amazon.com/shop/bhavinmistryy/list/3S8YU3ZEFJP7U?linkCode=spc&tag=bhavinmistry-20&domainId=influencer&asc_contentid=amzn1.ideas.3S8YU3ZEFJP7U&ccs_id=b9128b5b-e930-485f-b0f8-47e9fa77a9cb', group: 'Shop', featured: false, sponsored: true },
  // TODO(Bhavin): more shop / affiliate links. Entries without an href only show in `npm run dev`.
  { id: 'shopmy', label: 'ShopMy storefront', description: 'Everything I use and recommend, in one place', href: '', group: 'Shop', featured: true, sponsored: true },
  { id: 'aff-1',  label: 'Brand name: 15% off', handle: 'Code BHAVIN', href: '', group: 'Shop', sponsored: true, draft: true },
  { id: 'aff-2',  label: 'Camera gear',         handle: 'Amazon',      href: '', group: 'Shop', sponsored: true, draft: true },
  { id: 'fav-1',  label: 'Current read',        handle: 'Book',        href: '', group: 'Favorites', draft: true },
]

export const linkDisclosure = 'Affiliate links. As an Amazon Associate I earn from qualifying purchases.'

// ── 01 CONTENT CREATOR ───────────────────────────────────────────────────────
// Videos: put the source in the videos folder, add an entry, run `npm run videos`.
// Entries with `brand` go in the "Brand partnerships" row, the rest in "Selected work".
export const creator = {
  intro: 'documenting my 20s the best way i know',
  videos: [
    { id: 'quince-fall',    brand: 'Quince',    title: 'Fall fits with Quince',      year: '2026', file: 'copy_1BD5CA6B-BA35-4237-8077-81A52EEFFB87 2.MOV' },
    { id: 'old-spice',      brand: 'Old Spice', title: 'Old Spice limited edition',  year: '2026', file: 'copy_E12A76AE-4DAD-4539-8458-42C4437977E0.MOV' },
    { id: 'invest-1000',    title: 'Investing $1,000',              year: '2026', file: 'invest $1000.mp4' },
    { id: 'gpa-journey',    title: 'My GPA journey',                year: '2026', file: 'gpa journey video.mp4' },
    { id: 'bday-cost',      title: 'What a birthday party costs',   year: '2026', file: 'bday party cost video.mp4' },
    { id: 'thanksgiving',   title: 'Thanksgiving, grateful',        year: '2026', file: 'horizontal professional content/thanksgiving 2026 - song b color.mp4' },  // vertical despite the folder name
    // horizontal videos (each spans two grid columns; keep them together so rows fill cleanly)
    { id: 'bday-night',     title: 'Birthday night recap',          year: '2026', file: 'bday videp.mp4' },
    { id: 'summer-therapy', title: 'Summer therapy, a short film',  year: '2026', file: 'C2588.mp4' },
    { id: 'club-sattva',    title: 'Club Sattva, event recap',      year: '2026', file: 'horizontal professional content/sattva recap color.mov' },
  ] as CreatorVideo[],
}

/** Brands I've worked with, from the videos above (shown under Work with me). */
export const brandsWorkedWith = [...new Set(creator.videos.filter((v) => v.brand && !v.draft).map((v) => v.brand!))]
/** "Worked with Quince and Old Spice" (empty when there are no brand videos). */
export const workedWith = brandsWorkedWith.length
  ? `Worked with ${new Intl.ListFormat('en', { style: 'long', type: 'conjunction' }).format(brandsWorkedWith)}`
  : ''

// ── 02 PHOTOGRAPHY ───────────────────────────────────────────────────────────
// TODO(Bhavin): provisional selection. Pick sets + frames from the contact sheet.
export const photography = {
  opener: 'dsc01699',
  sets: [
    {
      id: 'nav-noto', title: 'NAV @ Noto, Philadelphia', year: '2026',
      photos: ['dsc01206', 'dsc01901', 'dsc02142-2', 'dsc01253', 'dsc02039', 'dsc01939'],
    },
    {
      id: 'san-francisco', title: 'San Francisco, CA', year: '2024',
      photos: ['dsc09381', 'dsc09339', 'dsc09748', 'dsc09369', 'dsc09503', 'dsc09180'],
    },
  ] satisfies PhotoSet[],
  // Optional focal point per photo (CSS object-position, "x% y%"), used wherever
  // a photo is cropped to fit, e.g. the opener on a portrait phone screen.
  // Default is the centre. Example: 'dsc01699': '30% 50%' keeps the singer in frame.
  focus: {
    'dsc01699': '30% 50%',
  } as Record<string, string>,
}

// ── 03 PROJECTS ──────────────────────────────────────────────────────────────
export const projects: Project[] = [
  {
    id:          'footy',
    title:       'Footy',
    kind:        'Data / AI',
    year:        '2024',
    description: 'Ask football questions in plain English and get back real shot maps, pass maps and heat maps. Built on 1,200+ shot records from real match data.',
    stack:       ['Python', 'Data viz', 'LLM'],
    href:        'https://github.com/bhavinmistry7/Footy',
  },
  {
    id:          'site',
    title:       'This site',
    kind:        'Web',
    year:        '2026',
    description: 'Designed and built from scratch: Next.js, TypeScript, Tailwind and framer-motion, deployed on Vercel.',
    stack:       ['Next.js', 'TypeScript', 'Motion'],
    href:        'https://github.com/bhavinmistry7/personal-website',
  },
]

// ── 04 FAVORITES / SHOP ──────────────────────────────────────────────────────
// TODO(Bhavin): individual items, or leave empty to show only the storefront link.
export const favorites = {
  storefront: links.find((l) => l.id === 'shopmy')!,
  disclosure: 'Some links are affiliate links. I may earn a small commission at no cost to you.',
  items: [
    { id: 'f-draft-1', name: 'Camera body',   brand: 'Brand', price: '$—', image: 'dsc02142-2', href: '', draft: true },
    { id: 'f-draft-2', name: 'Sunglasses',    brand: 'Brand', price: '$—', image: 'dsc09369',   href: '', draft: true },
    { id: 'f-draft-3', name: 'Everyday item', brand: 'Brand', price: '$—', image: 'dsc09748',   href: '', draft: true },
  ] satisfies Favorite[],
}

// ── 05 WORK WITH ME ──────────────────────────────────────────────────────────
export const workWithMe = {
  pitch: 'I partner with brands that fit how I already live: fashion, technology, finance, lifestyle. I also help businesses with their content, from concept and shoot direction through to the edit.',
  offers: [
    { title: 'Brand partnerships',  description: 'Sponsored short-form content, integrations and launch campaigns for Instagram and TikTok.' },
    { title: 'Creative direction',  description: 'Content strategy, concepts and shoot direction for businesses building their own channels.' },
  ],
  // TODO(Bhavin): fill in values. Empty values are hidden in production.
  stats: [
    { label: 'Followers',  value: '' },
    { label: 'Avg. views', value: '' },
    { label: 'Engagement', value: '' },
  ],
  cta:     'Work with me',
  subject: 'Brand partnership inquiry',
}

// ── CHAPTER INDEX (header + anchors) ─────────────────────────────────────────
// Numbers are assigned automatically from the chapters that are actually shown.
// TODO(Bhavin): Photography, Projects and Favorites intros are draft copy. Rewrite in your voice.
export const chapters = [
  { id: 'creator',      n: '01', label: 'Content Creator', intro: creator.intro },
  { id: 'photography',  n: '02', label: 'Photography',     intro: 'Concerts, cities and portraits, shot on assignment and for myself.' },
  { id: 'projects',     n: '03', label: 'Projects',        intro: 'exploring my passions through technology' },
  { id: 'favorites',    n: '04', label: 'Favorites',       intro: 'Gear and things I actually use.' },
  { id: 'work-with-me', n: '05', label: 'Work with me',    intro: '' },
] as const

export type ChapterId = (typeof chapters)[number]['id']
export const intro = (id: ChapterId) => chapters.find((c) => c.id === id)!.intro

// ── HELPERS ──────────────────────────────────────────────────────────────────
export const isDev = process.env.NODE_ENV !== 'production'

/** Production hides anything unfinished; dev shows it with a TODO tag. */
export function visible<T extends { href?: string; draft?: boolean }>(items: T[]): T[] {
  return isDev ? items : items.filter((i) => !i.draft && (i.href === undefined || i.href !== ''))
}

export const isPending = (i: { href?: string; draft?: boolean }) => !!i.draft || i.href === ''
