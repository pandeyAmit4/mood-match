import { NextResponse } from 'next/server'
import { upsertMediaItem, queryRecommendations } from '../../../../lib/supabase'
import { normalizeFromMultiple, fromOpenLibraryBook } from '../../../../lib/normalization'

async function spotifySearch(q: string) {
  if (!process.env.SPOTIFY_CLIENT_ID || !process.env.SPOTIFY_CLIENT_SECRET) return null
  const tokenRes = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: 'grant_type=client_credentials'
  })
  const tokenJson = await tokenRes.json()
  const t = tokenJson.access_token
  const res = await fetch(`https://api.spotify.com/v1/search?q=${encodeURIComponent(q)}&type=track&limit=5`, { headers: { Authorization: `Bearer ${t}` } })
  const json = await res.json()
  const track = json.tracks?.items?.[0] || null
  if (!track) return null
  try {
    const featuresRes = await fetch(`https://api.spotify.com/v1/audio-features/${track.id}`, { headers: { Authorization: `Bearer ${t}` } })
    const featuresJson = await featuresRes.json()
    let artistGenres: any[] = []
    try {
      if (track.artists?.[0]?.id) {
        const artistRes = await fetch(`https://api.spotify.com/v1/artists/${track.artists[0].id}`, { headers: { Authorization: `Bearer ${t}` } })
        const artistJson = await artistRes.json()
        artistGenres = artistJson?.genres || []
      }
    } catch (e) {
      console.warn('Failed to fetch artist genres', e)
    }
    const enriched = { ...track, features: featuresJson, artist_genres: artistGenres }
    return enriched
  } catch (e) {
    console.warn('Spotify features fetch error', e)
    return track
  }
}

async function tmdbSearch(q: string, type = 'movie') {
  if (!process.env.TMDB_API_KEY) return null
  const url = `https://api.themoviedb.org/3/search/${type}?api_key=${process.env.TMDB_API_KEY}&query=${encodeURIComponent(q)}&page=1`
  const res = await fetch(url)
  const json = await res.json()
  return json.results?.[0] || null
}

async function jikanSearch(q: string) {
  const res = await fetch(`https://api.jikan.moe/v4/anime?q=${encodeURIComponent(q)}&limit=1`)
  const json = await res.json()
  return json.data?.[0] || null
}

async function openLibrarySearch(q: string) {
  const res = await fetch(`https://openlibrary.org/search.json?title=${encodeURIComponent(q)}&limit=1`)
  const json = await res.json()
  return json.docs?.[0] || null
}

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const { id, title, type } = body
    // If we have an id, try to load from DB first
    if (id) {
      // This route is a simple proxy — prefer calling /api/recommendations with q to re-fetch externally
      // If client needs a force external, they can pass { force: true }
    }

    if (!title) return NextResponse.json({ error: 'title required' }, { status: 400 })
    let raw: any = null
    if (!type || type === 'song') {
      raw = await spotifySearch(title)
      if (raw) {
        const norm = normalizeFromMultiple(raw, 'spotify')
        try { await upsertMediaItem(norm) } catch(e) { /* ignore db errors */ }
        return NextResponse.json({ item: norm, source: 'spotify' })
      }
    }
    if (!type || type === 'movie') {
      raw = await tmdbSearch(title, 'movie')
      if (raw) {
        const norm = normalizeFromMultiple(raw, 'tmdb')
        try { await upsertMediaItem(norm) } catch(e) { /* ignore db errors */ }
        return NextResponse.json({ item: norm, source: 'tmdb' })
      }
    }
    if (!type || type === 'anime') {
      raw = await jikanSearch(title)
      if (raw) {
        const norm = normalizeFromMultiple(raw, 'jikan')
        try { await upsertMediaItem(norm) } catch(e) { /* ignore db errors */ }
        return NextResponse.json({ item: norm, source: 'jikan' })
      }
    }
    if (!type || type === 'book') {
      raw = await openLibrarySearch(title)
      if (raw) {
        const book = {
          key: raw.key,
          title: raw.title,
          number_of_pages: raw.number_of_pages_median,
          subjects: raw.subject ? raw.subject : raw.subjects,
          cover_i: raw.cover_i,
          author_name: raw.author_name,
          description: raw.first_sentence || raw.subtitle || raw.description
        }
        const normBook = fromOpenLibraryBook(book)
        try { await upsertMediaItem(normBook) } catch (e) { }
        return NextResponse.json({ item: normBook, source: 'openlibrary' })
      }
    }
    return NextResponse.json({ error: 'not found' }, { status: 404 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to fetch media details' }, { status: 500 })
  }
}
