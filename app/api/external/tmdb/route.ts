import { NextResponse } from 'next/server'
// TMDB helper route: search or fetch popular movies
export async function POST(req: Request) {
  const { q, type = 'movie', page = 1 } = await req.json()
  const key = process.env.TMDB_API_KEY
  if (!key) return NextResponse.json({ error: 'TMDB_API_KEY not set' }, { status: 501 })
  try {
    if (q) {
      const url = `https://api.themoviedb.org/3/search/${type}?api_key=${key}&query=${encodeURIComponent(q)}&page=${page}`
      const res = await fetch(url)
      const json = await res.json()
      return NextResponse.json({ json })
    }

    // default: popular/discover
    const discoverUrl = `https://api.themoviedb.org/3/discover/${type}?api_key=${key}&sort_by=popularity.desc&page=${page}`
    const discoverRes = await fetch(discoverUrl)
    const json = await discoverRes.json()
    return NextResponse.json({ json })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'TMDB fetch failed' }, { status: 500 })
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  const key = process.env.TMDB_API_KEY
  if (!key) return NextResponse.json({ error: 'TMDB_API_KEY not set' }, { status: 501 })
  if (!id) return NextResponse.json({ error: 'id is required' }, { status: 400 })
  try {
    const res = await fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${key}&append_to_response=keywords`)
    const json = await res.json()
    return NextResponse.json({ json })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'TMDB fetch failed' }, { status: 500 })
  }
}
