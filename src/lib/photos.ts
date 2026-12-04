import manifest from '@/content/photos.generated.json'

export type Photo = {
  src:         string
  width:       number
  height:      number
  color:       string   // dominant colour, shown while the image loads
  focus?:      string   // object-position when cropped (site.ts → photography.focus)
}

const photos = manifest as Record<string, Photo>

/** Look up an optimized photo by slug (filename in /public/photos without .jpg). */
export function photo(slug: string): Photo {
  const p = photos[slug]
  if (!p) throw new Error(`Unknown photo "${slug}". Run: node scripts/optimize-photos.mjs`)
  return p
}

export const isPortrait = (p: Photo) => p.height > p.width
