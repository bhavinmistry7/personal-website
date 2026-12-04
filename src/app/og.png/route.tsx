import { ImageResponse } from 'next/og'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { profile } from '@/content/site'

// Share card, 1200×630: colour avatar, name, bio. Flat #0E0E0E, solid colours only.
// Rendered once at build time and served as a static PNG at /og.png.
// After changing it, bump OG_VERSION in src/app/layout.tsx so platforms re-fetch it.
export const dynamic = 'force-static'

const OG_SIZE = { width: 1200, height: 630 }
const AV = 200 / 401   // OG avatar zoom: 401px of the 640px avatar → 200px circle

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
        {/* Tighter crop than the site avatar so the face reads at iMessage size (~300px wide):
            the 640px avatar's region (120, 0, 401×401), centred on the face, fills the 200px circle. */}
        <div style={{ display: 'flex', width: 200, height: 200, borderRadius: 100, overflow: 'hidden', position: 'relative' }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={avatarSrc} alt=""
            width={AV * 640} height={AV * 640}
            style={{ position: 'absolute', left: -120 * AV, top: 0 }}
          />
        </div>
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
