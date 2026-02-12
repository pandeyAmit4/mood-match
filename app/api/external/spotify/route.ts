import { NextResponse } from 'next/server'
// Use global fetch available in Next.js runtime

// Very small helper: expects a POST with { q, type }
export async function POST(req: Request) {
  if (!process.env.SPOTIFY_CLIENT_ID || !process.env.SPOTIFY_CLIENT_SECRET) {
    return NextResponse.json({ error: 'Not configured' }, { status: 501 })
  }

  try {
    const { q, type = 'track' } = await req.json()
    // Get token
    const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: 'grant_type=client_credentials'
    })
    const tokenJson = await tokenRes.json()
    if (tokenJson.error) return NextResponse.json({ error: 'Token fetch failed' }, { status: 500 })

    const t = tokenJson.access_token
    const apiRes = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=${type}&limit=10`, {
      headers: { Authorization: `Bearer ${t}` }
    })
    const json = await apiRes.json()
    return NextResponse.json({ json })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to fetch spotify' }, { status: 500 })
  }
}
