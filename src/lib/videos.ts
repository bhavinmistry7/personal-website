import manifest from '@/content/videos.generated.json'

export type VideoMedia = {
  file:        string                        // source path it was built from
  orientation: 'vertical' | 'horizontal'
  color:       string                        // dominant colour of the poster, shown while loading
  poster:      string                        // /videos/<id>.jpg
  preview:     { src: string; width: number; height: number; bytes: number }          // 8s, muted, loops in the grid
  full:        { src: string; width: number; height: number; bytes: number; duration: number; audio: boolean }  // lightbox only
}

const videos = manifest as Record<string, VideoMedia>

/** Encoded media for a creator video id, or null if `npm run videos` hasn't built it. */
export function videoMedia(id: string): VideoMedia | null {
  return videos[id] ?? null
}
