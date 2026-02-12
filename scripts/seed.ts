import 'dotenv/config'
import { upsertMediaItem } from '../lib/supabase'
import { normalizeFromMultiple } from '../lib/normalization'
import { fromOpenLibraryBook } from '../lib/normalization'

async function seedFromTMDB(apiKey: string, limit = 200) {
  const perPage = 20
  const pages = Math.ceil(limit / perPage)
  let count = 0
  for (let p = 1; p <= pages; p++) {
    const res = await fetch(`https://api.themoviedb.org/3/discover/movie?api_key=${apiKey}&sort_by=popularity.desc&page=${p}`)
    const json = await res.json()
    for (const m of json.results || []) {
      try {
        const norm = normalizeFromMultiple(m, 'tmdb')
        await upsertMediaItem(norm as any)
      } catch (e) {
        console.warn('TMDB upsert error', e)
      }
      count++
      if (count >= limit) return
    }
  }
}

async function seedFromJikan(limit = 200) {
  const perPage = 25
  const pages = Math.ceil(limit / perPage)
  let count = 0
  for (let p = 1; p <= pages; p++) {
    const res = await fetch(`https://api.jikan.moe/v4/top/anime?page=${p}`)
    const json = await res.json()
    for (const a of json.data || []) {
      try {
        const norm = normalizeFromMultiple(a, 'jikan')
        await upsertMediaItem(norm as any)
      } catch (e) {
        console.warn('Jikan upsert error', e)
      }
      count++
      if (count >= limit) return
    }
  }
}

async function main() {
  const seeds = [
    {
      id: 'seed-1',
      title: 'Lo-fi Study Beats',
      type: 'song',
      source: 'seed',
      energy_score: 25,
      valence_score: 70,
      complexity_score: 20,
      genres: ['lofi', 'study', 'chill'],
      safety_flags: []
    },
    {
      id: 'seed-5',
      title: 'Energetic EDM Mix',
      type: 'song',
      source: 'seed',
      energy_score: 98,
      valence_score: 65,
      complexity_score: 45,
      genres: ['edm', 'dance'],
      safety_flags: []
    },
    {
      id: 'seed-6',
      title: 'Cozy Mystery Novel',
      type: 'book',
      source: 'seed',
      energy_score: 30,
      valence_score: 60,
      complexity_score: 35,
      genres: ['mystery', 'cozy'],
      safety_flags: []
    },
    {
      id: 'seed-7',
      title: 'Graphic Horror',
      type: 'book',
      source: 'seed',
      energy_score: 70,
      valence_score: 10,
      complexity_score: 40,
      genres: ['horror', 'gore'],
      safety_flags: ['violence', 'gore']
    },
    {
      id: 'seed-8',
      title: 'Psychedelic Drama',
      type: 'movie',
      source: 'seed',
      energy_score: 42,
      valence_score: 30,
      complexity_score: 80,
      genres: ['drama', 'psychological'],
      safety_flags: ['drugs']
    },
    {
      id: 'seed-9',
      title: 'Cozy Slice-of-Life Anime',
      type: 'anime',
      source: 'seed',
      energy_score: 25,
      valence_score: 88,
      complexity_score: 28,
      genres: ['slice of life', 'cozy'],
      safety_flags: []
    },
    {
      id: 'seed-2',
      title: 'Die Hard',
      type: 'movie',
      source: 'seed',
      energy_score: 92,
      valence_score: 40,
      complexity_score: 45,
      genres: ['action', 'thriller'],
      safety_flags: ['violence']
    },
    {
      id: 'seed-3',
      title: 'Mushishi',
      type: 'anime',
      source: 'seed',
      energy_score: 18,
      valence_score: 80,
      complexity_score: 38,
      genres: ['slice of life', 'supernatural'],
      safety_flags: []
    },
    {
      id: 'seed-4',
      title: 'Spirited Away',
      type: 'movie',
      source: 'seed',
      energy_score: 48,
      valence_score: 85,
      complexity_score: 55,
      genres: ['fantasy', 'family'],
      safety_flags: []
    }
  ]

  for (const s of seeds) {
    console.log('Upserting', s.title)
    await upsertMediaItem(s as any)
  }

  // Optional: expand seeding using env vars
  const limit = Number(process.env.SEED_LIMIT || 200)
  if (process.env.TMDB_API_KEY || process.env.SEED_TMDB) {
    if (!process.env.TMDB_API_KEY) {
      console.warn('TMDB seeding requested (SEED_TMDB=1) but TMDB_API_KEY is missing — skipping TMDB seeding')
    }
    console.log('Seeding from TMDB...')
    if (process.env.TMDB_API_KEY) await seedFromTMDB(process.env.TMDB_API_KEY, limit)
  }
  if (process.env.JIKAN || process.env.SEED_JIKAN) {
    // Jikan doesn't require API key, but user may set an env flag to enable fetch
    console.log('Seeding from Jikan...')
    await seedFromJikan(limit)
  }
  if (process.env.OPENLIBRARY || process.env.SEED_OPENLIBRARY) {
    // Example: fetch subjects and seed books via openlibrary
    console.log('Seeding from OpenLibrary subject: fantasy (example)')
    try {
      const res = await fetch('https://openlibrary.org/subjects/fantasy.json?limit=100')
      const json = await res.json()
      let count = 0
      for (const work of json.works || []) {
        try {
          const item = fromOpenLibraryBook(work)
          await upsertMediaItem(item as any)
        } catch (e) {
          console.warn('OpenLibrary upsert error', e)
        }
        count++
        if (count >= limit) break
      }
    } catch (e) {
      console.warn('OpenLibrary fetch error', e)
    }
  }
  console.log('Done')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
