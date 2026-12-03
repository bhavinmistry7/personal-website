// Builds web versions of the creator videos listed in site.ts → creator.videos.
//
//   npm run videos              # build what's missing, prune what's unused
//   npm run videos -- --force   # rebuild everything
//
// Source folder (read in place, never copied into the repo):
//   $VIDEOS_SRC, else ~/Downloads/website videos. Each entry's `file` is relative to it.
//
// Per video `<id>`, written to public/videos/:
//   <id>-preview.mp4  muted, first 8s, 540px wide (vertical) / 720px (horizontal), ≤ 1.5 MB
//   <id>.mp4          H.264 + AAC, max 1080p (short side), CRF 26, +faststart, ≤ 15 MB
//   <id>.jpg          poster (frame ~1s in, preview size) + dominant colour
// and src/content/videos.generated.json with sizes/durations for the page.
//
// HEVC / 4K / PCM-audio sources are all re-encoded to H.264 + AAC. If an output
// is over its cap it is re-encoded once at a bitrate computed to fit.
// Anything in public/videos not belonging to a site.ts entry is deleted.
// ffmpeg: $FFMPEG_PATH, else `ffmpeg` on PATH, else the bundled @ffmpeg-installer binary.

import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { readdir, mkdir, readFile, writeFile, unlink, stat } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'

const run = promisify(execFile)
const ROOT     = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC_DIR  = process.env.VIDEOS_SRC      ?? path.join(os.homedir(), 'Downloads', 'website videos')
const OUT_DIR  = process.env.VIDEOS_OUT      ?? path.join(ROOT, 'public', 'videos')
const MANIFEST = process.env.VIDEOS_MANIFEST ?? path.join(ROOT, 'src', 'content', 'videos.generated.json')
const force    = process.argv.includes('--force')

const MB = 1024 * 1024
const PREVIEW = { seconds: 8, widthV: 540, widthH: 720, crf: 28, cap: 1.5 * MB }
const FULL    = { shortSide: 1080, crf: 26, audioK: 128, cap: 15 * MB }

async function findFfmpeg() {
  if (process.env.FFMPEG_PATH) return process.env.FFMPEG_PATH
  try { await run('ffmpeg', ['-version']); return 'ffmpeg' } catch {}
  try { return (await import('@ffmpeg-installer/ffmpeg')).default.path } catch {}
  throw new Error('ffmpeg not found. Install it (brew install ffmpeg) or run npm install.')
}
const ffmpeg = await findFfmpeg()

/** Duration (s), display size (rotation applied), audio presence. */
async function probe(file) {
  const { stderr } = await run(ffmpeg, ['-hide_banner', '-i', file]).catch((e) => e)   // ffmpeg -i exits 1 without an output
  const d = stderr.match(/Duration: (\d+):(\d+):([\d.]+)/)
  const v = stderr.match(/Video: [^\n]*?, (\d{2,5})x(\d{2,5})/)
  const rot = stderr.match(/rotation of (-?[\d.]+)|rotate\s*:\s*(-?\d+)/)
  let [w, h] = v ? [+v[1], +v[2]] : [0, 0]
  if (rot && Math.abs(Math.round(Number(rot[1] ?? rot[2]))) % 180 === 90) [w, h] = [h, w]
  return { duration: d ? +d[1] * 3600 + +d[2] * 60 + +d[3] : 0, width: w, height: h, audio: /Audio: /.test(stderr) }
}

const size = async (f) => (await stat(f)).size

async function encodeFull(src, out, meta, bitrateK) {
  const vertical = meta.height > meta.width
  const scale = vertical ? `scale='min(${FULL.shortSide},iw)':-2` : `scale=-2:'min(${FULL.shortSide},ih)'`
  const rate = bitrateK
    ? ['-b:v', `${bitrateK}k`, '-maxrate', `${Math.round(bitrateK * 1.5)}k`, '-bufsize', `${bitrateK * 2}k`]
    : ['-crf', String(FULL.crf)]
  await run(ffmpeg, [
    '-y', '-hide_banner', '-loglevel', 'error', '-i', src,
    '-vf', scale, '-c:v', 'libx264', '-preset', 'medium', ...rate,
    '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    ...(meta.audio ? ['-c:a', 'aac', '-b:a', `${FULL.audioK}k`, '-ac', '2'] : ['-an']),
    out,
  ], { maxBuffer: 64 * MB })
}

async function encodePreview(src, out, meta, bitrateK) {
  const width = meta.height > meta.width ? PREVIEW.widthV : PREVIEW.widthH
  const rate = bitrateK
    ? ['-b:v', `${bitrateK}k`, '-maxrate', `${Math.round(bitrateK * 1.3)}k`, '-bufsize', `${bitrateK * 2}k`]
    : ['-crf', String(PREVIEW.crf)]
  await run(ffmpeg, [
    '-y', '-hide_banner', '-loglevel', 'error', '-ss', '0', '-t', String(PREVIEW.seconds), '-i', src,
    '-vf', `scale=${width}:-2`, '-c:v', 'libx264', '-preset', 'medium', ...rate,
    '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', '-an',
    out,
  ], { maxBuffer: 64 * MB })
}

// Which videos the site uses: straight from site.ts
const site = await import(pathToFileURL(path.join(ROOT, 'src', 'content', 'site.ts')).href)
const entries = site.creator.videos.filter((v) => v.file && !v.draft)

await mkdir(OUT_DIR, { recursive: true })
let manifest = {}
try { manifest = JSON.parse(await readFile(MANIFEST, 'utf8')) } catch {}

for (const v of entries) {
  const src = path.join(SRC_DIR, v.file)
  const full = path.join(OUT_DIR, `${v.id}.mp4`)
  const prev = path.join(OUT_DIR, `${v.id}-preview.mp4`)
  const post = path.join(OUT_DIR, `${v.id}.jpg`)
  const done = manifest[v.id]?.file === v.file && (await stat(full).catch(() => null)) && (await stat(prev).catch(() => null)) && (await stat(post).catch(() => null))
  if (done && !force) continue
  if (!(await stat(src).catch(() => null))) { console.warn(`WARNING: "${v.id}": source not found: ${src}`); continue }

  const t0 = Date.now()
  const meta = await probe(src)
  const vertical = meta.height > meta.width

  // Full version (≤ 15 MB)
  await encodeFull(src, full, meta)
  if ((await size(full)) > FULL.cap && meta.duration > 0) {
    const totalK = Math.floor((FULL.cap * 0.95 * 8) / meta.duration / 1000)
    await encodeFull(src, full, meta, Math.max(400, totalK - (meta.audio ? FULL.audioK : 0)))
  }

  // Preview (first 8s, muted, ≤ 1.5 MB)
  await encodePreview(src, prev, meta)
  if ((await size(prev)) > PREVIEW.cap) {
    const k = Math.floor((PREVIEW.cap * 0.92 * 8) / Math.min(PREVIEW.seconds, meta.duration || PREVIEW.seconds) / 1000)
    await encodePreview(src, prev, meta, Math.max(250, k))
  }

  // Poster: frame ~1s in, preview-sized, plus dominant colour
  const tmp = path.join(OUT_DIR, `${v.id}.poster-tmp.jpg`)
  await run(ffmpeg, ['-y', '-hide_banner', '-loglevel', 'error', '-ss', String(Math.min(1, meta.duration * 0.1)), '-i', prev, '-frames:v', '1', '-q:v', '2', tmp])
  const { data: poster } = await sharp(tmp).jpeg({ quality: 78, mozjpeg: true }).toBuffer({ resolveWithObject: true })
  await writeFile(post, poster)
  await unlink(tmp)
  const { dominant: { r, g, b } } = await sharp(poster).stats()

  const fm = await probe(full)
  const pm = await probe(prev)
  manifest[v.id] = {
    file: v.file,
    orientation: vertical ? 'vertical' : 'horizontal',
    color: '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join(''),
    poster: `/videos/${v.id}.jpg`,
    preview: { src: `/videos/${v.id}-preview.mp4`, width: pm.width, height: pm.height, bytes: await size(prev) },
    full:    { src: `/videos/${v.id}.mp4`, width: fm.width, height: fm.height, bytes: await size(full), duration: +fm.duration.toFixed(1), audio: fm.audio },
  }
  const m = manifest[v.id]
  console.log(`${v.id.padEnd(15)} ${meta.width}×${meta.height}→${m.full.width}×${m.full.height}  ${m.full.duration}s  full ${(m.full.bytes / MB).toFixed(1)} MB  preview ${(m.preview.bytes / MB).toFixed(2)} MB  ${((Date.now() - t0) / 1000).toFixed(0)}s`)
  await writeFile(MANIFEST, JSON.stringify(manifest, null, 2) + '\n')   // checkpoint after each video
}

// Prune: only files belonging to site.ts entries stay public
const keep = new Set(entries.flatMap((v) => [`${v.id}.mp4`, `${v.id}-preview.mp4`, `${v.id}.jpg`]))
let removed = 0
for (const f of await readdir(OUT_DIR)) if (!keep.has(f)) { await unlink(path.join(OUT_DIR, f)); removed++ }
for (const id of Object.keys(manifest)) if (!entries.some((v) => v.id === id)) delete manifest[id]

const ordered = Object.fromEntries(entries.filter((v) => manifest[v.id]).map((v) => [v.id, manifest[v.id]]))
await writeFile(MANIFEST, JSON.stringify(ordered, null, 2) + '\n')
const total = Object.values(ordered).reduce((n, m) => n + m.full.bytes + m.preview.bytes, 0)
console.log(`${Object.keys(ordered).length} video(s) · pruned ${removed} file(s) · public/videos ≈ ${(total / MB).toFixed(1)} MB (+ posters)`)
