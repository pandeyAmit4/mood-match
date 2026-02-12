import { NextResponse } from 'next/server'

// Jikan helper: top anime or search anime
export async function POST(req: Request) {
  const { q, page = 1 } = await req.json()
  try {
    if (q) {
      const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(q)}&page=${page}`)
      const json = await res.json()
      return NextResponse.json({ json })
    }
    const res = await fetch(`https://api.jikan.moe/v4/top/anime?page=${page}`)
    const json = await res.json()
    return NextResponse.json({ json })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Jikan fetch failed' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  try {
    if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })
    const res = await fetch(`https://api.jikan.moe/v4/anime/${id}/full`)
    const json = await res.json()
    return NextResponse.json({ json })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Jikan fetch failed' }, { status: 500 })
  }
}
