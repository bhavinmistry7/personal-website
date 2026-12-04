import type { Favorite, LinkItem, Project } from '@/content/site'
import type { Photo } from '@/lib/photos'
import type { CreatorItem } from '../CreatorVideos'

/** Everything the story needs, resolved on the server (plain, serialisable data). */
export type StoryData = {
  chapters: { id: string; n: string; label: string; intro: string }[]
  creator:  { brand: CreatorItem[]; selected: CreatorItem[] } | null
  photography: {
    sets:    { id: string; title: string; year: string; photos: (Photo & { slug: string })[] }[]
    opener:  Photo
    caption: string
    specs:   [string, string, string]
  } | null
  projects:  Project[]
  favorites: {
    items:      (Favorite & { photo: Photo | null })[]
    storefront: LinkItem | null
    disclosure: string
  } | null
}

/**
 * Where the visitor was in the static fallback at the moment the animated
 * Story replaces it, so the swap can put them back in the same place.
 */
export type SwapState = {
  anchor: { id: string; offset: number; line: number; headerH: number; sectionH: number } | null  // section under the reading line; offset = line's distance into it
  seen:   string[]                                                                   // sections already on screen (titles stay revealed)
  hash:   string | null                                                              // arrived on /#id and hasn't scrolled yet → land on that id after the swap
}
