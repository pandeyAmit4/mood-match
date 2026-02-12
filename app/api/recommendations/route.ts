import { NextResponse } from 'next/server'
import { queryRecommendations, upsertMediaItem } from '../../../lib/supabase'
import { normalizeFromMultiple, fromOpenLibraryBook } from '../../../lib/normalization'

// Helper functions to search external sources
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
  // fetch audio features
  try {
    const featuresRes = await fetch(`https://api.spotify.com/v1/audio-features/${track.id}`, { headers: { Authorization: `Bearer ${t}` } })
    const featuresJson = await featuresRes.json()
    // fetch first artist details to get genres (if any)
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
    // compose enriched track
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
  // Jikan supports searching anime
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
    const { stimulation = 50, mood = 50, brainPower = 50, safeMode = false, q, type, genres } = body

    // If user asks for a specific title, try to find it in DB or fetch lazily from externals
    if (q) {
      // First query local DB for exact title matches
      const local = await queryRecommendations(Number(stimulation), Number(mood), Number(brainPower), 12, Boolean(safeMode), q, type, genres)
      const found = (local || []).find((it) => it.title.toLowerCase() === String(q).toLowerCase())
      if (found) return NextResponse.json({ items: [found], source: 'local' })

      // Not found — fetch from external API depending on type
      let raw: any = null
      if (!type || type === 'song') {
        raw = await spotifySearch(q)
        if (raw) {
          const norm = normalizeFromMultiple(raw, 'spotify')
          await upsertMediaItem(norm)
          return NextResponse.json({ items: [norm], source: 'spotify' })
        }
      }
      if (!type || type === 'movie') {
        raw = await tmdbSearch(q, 'movie')
        if (raw) {
          const norm = normalizeFromMultiple(raw, 'tmdb')
          await upsertMediaItem(norm)
          return NextResponse.json({ items: [norm], source: 'tmdb' })
        }
      }
      if (!type || type === 'anime') {
        raw = await jikanSearch(q)
        if (raw) {
          const norm = normalizeFromMultiple(raw, 'jikan')
          await upsertMediaItem(norm)
          return NextResponse.json({ items: [norm], source: 'jikan' })
        }
      }
      if (!type || type === 'book') {
        raw = await openLibrarySearch(q)
        if (raw) {
          // transform OpenLibrary doc to our book object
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
          await upsertMediaItem(normBook)
          return NextResponse.json({ items: [normBook], source: 'openlibrary' })
        }
      }
      return NextResponse.json({ items: [], source: 'notfound' })
    }

    // Default: query recommendations from DB using sliders
    const items = await queryRecommendations(Number(stimulation), Number(mood), Number(brainPower), 12, Boolean(safeMode), undefined, type, genres)
    return NextResponse.json({ items })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: 'Failed to fetch recommendations' }, { status: 500 })
  }
}
