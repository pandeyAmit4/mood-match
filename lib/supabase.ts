import { createClient, SupabaseClient } from '@supabase/supabase-js'
import { UnifiedMediaItem } from '../types'

let supabase: SupabaseClient | null = null
let supabaseAdmin: SupabaseClient | null = null

if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_ANON_KEY)
}

// Optional admin client using service role key. Only use this on the server.
if (process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY) {
  // The admin client uses the service role key and should not be exposed to clients.
  supabaseAdmin = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false }
  })
}

// In-memory fallback
const fallback: UnifiedMediaItem[] = [
  {
    id: 'seed-1',
    title: 'Lo-fi Study Beats',
    type: 'song',
    source: 'seed',
    energy_score: 25,
    valence_score: 70,
    complexity_score: 20
    , genres: ['lofi', 'chill'],
    safety_flags: [],
    short_description: 'Relaxing lo-fi playlist perfect for focus and calm studying.',
    description: 'A curated set of mellow, instrumental tracks that help you stay focused and relaxed while studying or working. No distracting vocals or heavy drums.'
  },
  {
    id: 'seed-2',
    title: 'Die Hard',
    type: 'movie',
    source: 'seed',
    energy_score: 92,
    valence_score: 40,
    complexity_score: 45
    , genres: ['action', 'thriller'],
    safety_flags: ['violence'],
    short_description: 'High-energy action film with explosive set pieces.',
    description: 'John McClane, a NYPD officer, faces a group of terrorists who take his wife and others hostage in a Los Angeles skyscraper. Intense action and memorable one-liners.'
  },
  {
    id: 'seed-3',
    title: 'Mushishi',
    type: 'anime',
    source: 'seed',
    energy_score: 18,
    valence_score: 80,
    complexity_score: 38
    , genres: ['slice of life', 'supernatural'],
    safety_flags: [],
    short_description: 'Atmospheric, slow-paced supernatural anthology anime.',
    description: 'Mushishi follows Ginko, a wandering "Mushi" expert who helps people affected by supernatural phenomena in a serene, meditative narrative style.'
  }
]

export async function queryRecommendations(
  stimulation: number,
  mood: number,
  brainPower: number,
  limit = 12,
  safeMode = false,
  q?: string,
  type?: 'song' | 'movie' | 'anime' | 'book' | '' ,
  genres?: string[]
) {
  // For now, fallback to in-memory query when supabase not configured.
  if (!supabase) {
    // Score the items against target
    const userscore = { energy: stimulation, valence: mood, complexity: brainPower }
    const scored = fallback
      .filter((it) => {
          if (type && it.type !== type) return false
          if (q && !(
            String(it.title).toLowerCase().includes(String(q).toLowerCase()) ||
            (it.artist && it.artist.toLowerCase().includes(String(q).toLowerCase())) ||
            (it.author && it.author.toLowerCase().includes(String(q).toLowerCase()))
          )) return false
          if (genres && genres.length > 0 && !genres.some(g => (it.genres || []).includes(g))) return false
          if (!safeMode) return true
        const forbiddenFlags = ['violence', 'gore', 'sexual_content', 'drugs']
        const itemFlags = it.safety_flags || []
        return !itemFlags.some((f) => forbiddenFlags.includes(f))
      })
      .map((it) => ({
        ...it,
        distance: Math.sqrt(
          Math.pow(it.energy_score - userscore.energy, 2) +
            Math.pow(it.valence_score - userscore.valence, 2) +
            Math.pow(it.complexity_score - userscore.complexity, 2)
        )
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit)
    return scored.map(({ distance, ...rest }) => rest)
  }

  // If supabase exists, run a proper query.
  // We assume a table named 'media_items' with columns: id, title, type, source, energy_score, valence_score, complexity_score
  let dbData: any[] | null = null
    try {
    // When a query string is present, prefer fuzzy RPC search using server-side pg_trgm function 'search_media'
    let data: any[] | null = null
    let error: any = null
    if (q) {
      const rpcArgs: any = {
        q: String(q),
        lim: limit,
        type_filter: type || null,
        genres_filter: genres && genres.length ? genres : null,
        safe: safeMode
      }
      const rpcRes = await supabase.rpc('search_media', rpcArgs)
      data = rpcRes.data as any[] | null
      error = rpcRes.error
    } else {
      // Build a fallback Postgrest query and apply safety flag filtering on the server if requested.
      let queryBuilder = supabase.from('media_items').select('*').limit(limit)
      if (type) queryBuilder = queryBuilder.eq('type', String(type))
      if (genres && genres.length > 0) {
        // Overlap with genres array
        queryBuilder = queryBuilder.overlaps('genres', genres)
      }
      if (safeMode) {
        const forbiddenFlags = ['violence', 'gore', 'sexual_content', 'drugs']
        // Exclude any rows where safety_flags overlaps with our forbidden flags.
        queryBuilder = queryBuilder.not('safety_flags', 'ov', `{${forbiddenFlags.join(',')}}`)
      }
      const pgRes = await queryBuilder
      data = pgRes.data as any[] | null
      error = pgRes.error
    }
    if (error) throw error
    dbData = data as any[]

  } catch (err) {
    // If the table or column doesn't exist, fall back to a safe local approach.
    console.warn('Supabase query failed, attempting local fallback:', err)
    // We still try to retrieve the supabase data but if unavailable, convert to fallback behaviour
    // by fetching all data from DB (best-effort) and applying client-side filters.
    try {
      const { data, error } = await supabase!.from('media_items').select('*')
      if (!error && data) {
        const userscore2 = { energy: stimulation, valence: mood, complexity: brainPower }
        const items2 = (data as any[]).map((it) => ({
          ...it,
          energy_score: Number(it.energy_score),
          valence_score: Number(it.valence_score),
          complexity_score: Number(it.complexity_score)
        }))
        const filtered2 = items2.filter((it) => {
          if (type && it.type !== type) return false
          if (q && !(
            String(it.title).toLowerCase().includes(String(q).toLowerCase()) ||
            (it.artist && it.artist.toLowerCase().includes(String(q).toLowerCase())) ||
            (it.author && it.author.toLowerCase().includes(String(q).toLowerCase()))
          )) return false
          if (genres && genres.length > 0 && !genres.some(g => (it.genres || []).includes(g))) return false
          if (!safeMode) return true
          const flags = (it.safety_flags || []) as string[]
          const forbiddenFlags = ['violence', 'gore', 'sexual_content', 'drugs']
          return !flags.some((f: string) => forbiddenFlags.includes(f))
        })

        const scored2 = filtered2
          .map((it) => ({ ...it, distance: Math.sqrt(Math.pow(it.energy_score - userscore2.energy, 2) + Math.pow(it.valence_score - userscore2.valence, 2) + Math.pow(it.complexity_score - userscore2.complexity, 2)) }))
          .sort((a, b) => a.distance - b.distance)
          .slice(0, limit)

        return scored2.map(({ distance, ...rest }) => rest as UnifiedMediaItem)
      }
    } catch (e) {
      console.warn('Fallback supabase fetch also failed:', e)
    }
    // If the above fails, fall back to the in-memory fallback array below
  }
  // compute distance on server or locally
  const userscore = { energy: stimulation, valence: mood, complexity: brainPower }
  if (!dbData) {
    // if we failed to read from DB, fall back to in-memory fallback set
    const scoredFallback = fallback
      .filter((it) => {
        if (type && it.type !== type) return false
        if (q && !(
          it.title.toLowerCase().includes(String(q).toLowerCase()) ||
          (it.artist && it.artist.toLowerCase().includes(String(q).toLowerCase())) ||
          (it.author && it.author.toLowerCase().includes(String(q).toLowerCase()))
        )) return false
        if (genres && genres.length > 0 && !genres.some(g => (it.genres || []).includes(g))) return false
        if (!safeMode) return true
        const forbiddenFlags = ['violence', 'gore', 'sexual_content', 'drugs']
        const itemFlags = it.safety_flags || []
        return !itemFlags.some((f) => forbiddenFlags.includes(f))
      })
      .map((it) => ({
        ...it,
        distance: Math.sqrt(
          Math.pow(it.energy_score - userscore.energy, 2) +
            Math.pow(it.valence_score - userscore.valence, 2) +
            Math.pow(it.complexity_score - userscore.complexity, 2)
        )
      }))
      .sort((a, b) => a.distance - b.distance)
      .slice(0, limit)
    return scoredFallback.map(({ distance, ...rest }) => rest as UnifiedMediaItem)
  }
  const items = (dbData as any[]).map((it) => ({
    ...it,
    energy_score: Number(it.energy_score),
    valence_score: Number(it.valence_score),
    complexity_score: Number(it.complexity_score)
  }))

  const filtered = items.filter((it) => {
    if (type && it.type !== type) return false
    if (genres && genres.length > 0 && !genres.some(g => (it.genres || []).includes(g))) return false
    if (!safeMode) return true
    const flags = (it.safety_flags || []) as string[]
    const forbiddenFlags = ['violence', 'gore', 'sexual_content', 'drugs']
    return !flags.some((f: string) => forbiddenFlags.includes(f))
  })

  const scored = filtered
    .map((it) => ({ ...it, distance: Math.sqrt(Math.pow(it.energy_score - userscore.energy, 2) + Math.pow(it.valence_score - userscore.valence, 2) + Math.pow(it.complexity_score - userscore.complexity, 2)) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, limit)

  return scored.map(({ distance, ...rest }) => rest as UnifiedMediaItem)
}

export async function upsertMediaItem(item: UnifiedMediaItem) {
  // If you have an admin client, prefer it for writes so RLS/service rules don't block upserts.
  const writeClient = supabaseAdmin || supabase
  if (!writeClient) {
    // In-memory upsert
    const idx = fallback.findIndex((s) => s.id === item.id)
    if (idx !== -1) fallback[idx] = item
    else fallback.push(item)
    return item
  }

  try {
    const { data, error } = await writeClient.from('media_items').upsert(item).select()
    if (error) throw error
    return data
  } catch (err: any) {
    // If DB doesn't contain some new columns (artist, author, description), reattempt upsert with a subset
    if (err && err.message && /column .* does not exist/i.test(String(err.message))) {
      const subset = {
        id: item.id,
        title: item.title,
        type: item.type,
        source: item.source,
        url: item.url,
        image: item.image,
        energy_score: item.energy_score,
        valence_score: item.valence_score,
        complexity_score: item.complexity_score,
        genres: item.genres,
        safety_flags: item.safety_flags
      }
      const { data: data2, error: err2 } = await writeClient.from('media_items').upsert(subset).select()
      if (err2) throw err2
      return data2
    }
    throw err
  }
}

export default supabase
export { supabaseAdmin }

export function isSupabaseConfigured() {
  return !!supabase
}
