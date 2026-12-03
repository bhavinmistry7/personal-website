// Turns brand-deal source videos into small web versions + posters.
//
//   npm run videos            # sync public/videos with creator.brandWork in site.ts
//   npm run videos -- --force # re-encode even if an output already exists
//
// Input:  originals/videos/<name>.(mp4|mov|m4v)   (gitignored, never deployed)
// Output: public/videos/<slug>.mp4   H.264 (High, yuv420p, faststart), max 1080px tall,
//                                    no audio unless the site.ts entry has `audio: true`,
//                                    target < 4 MB (re-encodes at a computed bitrate if over)
//         public/videos/<slug>.jpg   poster frame (also used for the dominant colour)
//         src/content/videos.generated.json   { [slug]: { src, poster, width, height, color, duration, bytes, audio } }
//
// Only videos referenced by `file` in site.ts → creator.brandWork are built;
// everything else in public/videos is deleted (same rule as photos).
// ffmpeg: $FFMPEG_PATH, else `ffmpeg` on PATH, else the bundled @ffmpeg-installer binary.

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readdir, mkdir, readFile, writeFile, unlink, stat } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'

const run = promisify(execFile)
const ROOT     = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC_DIR  = process.env.VIDEOS_SRC      ?? path.join(ROOT, 'originals', 'videos')
const OUT_DIR  = process.env.VIDEOS_OUT      ?? path.join(ROOT, 'public', 'videos')
const MANIFEST = process.env.VIDEOS_MANIFEST ?? path.join(ROOT, 'src', 'content', 'videos.generated.json')
const MAX_H    = 1080
const MAX_BYTES = 4 * 1024 * 1024
const force    = process.argv.includes('--force')

const slugify = (file) => path.parse(file).name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

async function findFfmpeg() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH
  try { await run('ffmpeg', ['-version']); return 'ffmpeg' } catch {}
  try { return (await import('@ffmpeg-installer/ffmpeg')).default.path } catch {}
  throw new Error('ffmpeg not found. Install it (brew install ffmpeg) or run npm install.')
}

// Which videos are used, and which keep audio: read straight from site.ts.
// VIDEOS_ONLY="slug,slug:audio" overrides this (used for testing the pipeline).
async function usedVideos() {
  if (process.env.VIDEOS_ONLY) {
    return new Map(process.env.VIDEOS_ONLY.split(',').map((s) => { const [slug, a] = s.split(':'); return [slug, a === 'audio'] }))
  }
  const site = await import(pathToFileURL(path.join(ROOT, 'src', 'content', 'site.ts')).href)
  return new Map(site.creator.brandWork.filter((v) => v.file).map((v) => [v.file, !!v.audio]))
}

const ffmpeg = await findFfmpeg()
const used = await usedVideos()
await mkdir(OUT_DIR, { recursive: true })
let manifest = {}
try { manifest = JSON.parse(await readFile(MANIFEST, 'utf8')) } catch {}

let sources = []
try { sources = (await readdir(SRC_DIR)).filter((f) => /\.(mp4|mov|m4v|webm)$/i.test(f)) } catch {}
const bySlug = new Map(sources.map((f) => [slugify(f), f]))

async function encode(src, out, audio, bitrateK) {
  const rate = bitrateK
    ? ['-b:v', `${bitrateK}k`, '-maxrate', `${Math.round(bitrateK * 1.5)}k`, '-bufsize', `${bitrateK * 2}k`]
    : ['-crf', '26']
  const { stderr } = await run(ffmpeg, [
    '-y', '-hide_banner', '-i', src,
    '-vf', `scale=-2:'min(${MAX_H},ih)'`,          // max 1080 tall, keep aspect, even width
    '-c:v', 'libx264', '-preset', 'slow', ...rate, '-profile:v', 'high', '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',                     // playable before fully downloaded
    ...(audio ? ['-c:a', 'aac', '-b:a', '128k'] : ['-an']),
    out,
  ], { maxBuffer: 64 * 1024 * 1024 })
  const d = stderr.match(/Duration: (\d+):(\d+):([\d.]+)/)
  return d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0
}

for (const [slug, audio] of used) {
  const file = bySlug.get(slug)
  const out = path.join(OUT_DIR, `${slug}.mp4`)
  if (!file) { console.warn(`WARNING: site.ts uses "${slug}" but originals/videos has no matching file`); continue }
  const have = manifest[slug] && manifest[slug].audio === audio && (await stat(out).catch(() => null))
  if (have && !force) continue

  const src = path.join(SRC_DIR, file)
  let duration = await encode(src, out, audio)
  let bytes = (await stat(out)).size
  if (bytes > MAX_BYTES && duration > 0) {
    // Over budget: re-encode at the bitrate that lands at ~3.8 MB
    const totalK = Math.floor((3.8 * 1024 * 1024 * 8) / duration / 1000)
    const videoK = Math.max(300, totalK - (audio ? 128 : 0))
    await encode(src, out, audio, videoK)
    bytes = (await stat(out)).size
  }

  // Poster: a frame ~10% in (max 0.5s), same size as the video
  const tmp = path.join(OUT_DIR, `${slug}.poster-tmp.jpg`)
  await run(ffmpeg, ['-y', '-hide_banner', '-ss', String(Math.min(0.5, duration * 0.1)), '-i', out, '-frames:v', '1', '-q:v', '2', tmp])
  const { data: poster, info } = await sharp(tmp).jpeg({ quality: 80, mozjpeg: true }).toBuffer({ resolveWithObject: true })
  await writeFile(path.join(OUT_DIR, `${slug}.jpg`), poster)
  await unlink(tmp)
  const { dominant: { r, g, b } } = await sharp(poster).stats()

  manifest[slug] = {
    src: `/videos/${slug}.mp4`, poster: `/videos/${slug}.jpg`,
    width: info.width, height: info.height,
    color: '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join(''),
    duration: +duration.toFixed(2), bytes, audio,
  }
  console.log(`${file} → ${slug}.mp4  ${info.width}×${info.height}  ${duration.toFixed(1)}s  ${(bytes / 1024 / 1024).toFixed(2)} MB${audio ? '  +audio' : ''}${bytes > MAX_BYTES ? '  (still over 4 MB)' : ''}`)
}

// Prune: only videos site.ts uses stay public
let removed = 0
for (const slug of Object.keys(manifest)) if (!used.has(slug)) delete manifest[slug]
for (const f of await readdir(OUT_DIR)) {
  if (!used.has(path.parse(f).name)) { await unlink(path.join(OUT_DIR, f)); removed++ }
}

const sorted = Object.fromEntries(Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)))
await writeFile(MANIFEST, JSON.stringify(sorted, null, 2) + '\n')
console.log(`${Object.keys(sorted).length} video(s) in manifest · pruned ${removed} file(s) from ${path.relative(ROOT, OUT_DIR) || OUT_DIR}`)
