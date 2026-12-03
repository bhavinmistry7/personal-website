import manifest from '@/content/videos.generated.json'

export type VideoMedia = {
  src:      string   // /videos/<slug>.mp4
  poster:   string   // /videos/<slug>.jpg
  width:    number
  height:   number
  color:    string   // dominant colour of the poster, shown while loading
  duration: number
  bytes:    number
  audio:    boolean
}

const videos = manifest as Record<string, VideoMedia>

/** Look up an encoded brand video by slug, or null if it hasn't been built yet. */
export function videoMedia(slug: string): VideoMedia | null {
  return videos[slug] ?? null
}
