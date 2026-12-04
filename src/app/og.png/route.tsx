import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { profile } from '@/content/site'

// Share card, 1200×630: colour avatar, name, bio. Flat #0E0E0E, solid colours only.
// Rendered once at build time and served as a static PNG at /og.png.
// After changing it, bump OG_VERSION in src/app/layout.tsx so platforms re-fetch it.
export const dynamic = 'force-static'

const OG_SIZE = { width: 1200, height: 630 }

export async function GET() {
  const root = process.cwd()
  const [medium, regular, avatar] = await Promise.all([
    readFile(path.join(root, 'assets/fonts/Geist-Medium.ttf')),
    readFile(path.join(root, 'assets/fonts/Geist-Regular.ttf')),
    readFile(path.join(root, 'public/photos', `${profile.avatar}.jpg`)),
  ])
  const avatarSrc = `data:image/jpeg;base64,${avatar.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          padding: 80, paddingBottom: 112,          // 80px safe area; group sits slightly above centre
          backgroundColor: '#0E0E0E',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={avatarSrc} width={200} height={200} alt="" style={{ borderRadius: 100, objectFit: 'cover' }} />
        <div style={{ marginTop: 36, fontFamily: 'Geist', fontWeight: 500, fontSize: 56, letterSpacing: -1.4, lineHeight: 1, color: '#F2F2F0' }}>
          {profile.name}
        </div>
        <div style={{ marginTop: 14, fontFamily: 'Geist', fontWeight: 400, fontSize: 28, lineHeight: 1, color: '#8A8A8A' }}>
          {profile.bio}
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: 'Geist', data: medium,  weight: 500, style: 'normal' },
        { name: 'Geist', data: regular, weight: 400, style: 'normal' },
      ],
    },
  )
}
