import { UnifiedMediaItem } from '../types'

// Provide mapping / heuristics for converting raw API data into 0-100 metrics

export function fromSpotifyTrack(track: any): UnifiedMediaItem {
  // Audio features are returned from the audio-features endpoint and attached as `track.features`.
  const features = (track.features || {})
  const energy = Math.round(((features.energy ?? track.energy) ?? 0) * 100)
  const valence = Math.round(((features.valence ?? track.valence) ?? 0) * 100)
  const tempo = features.tempo ?? track.tempo ?? 120
  const danceability = features.danceability ?? track.danceability ?? 0
  const complexity = Math.min(100, Math.round(danceability * 100 * 0.6 + (tempo / 200) * 40))
  
  // artist_genres is attached in spotifySearch
  const artistGenres = track.artist_genres || (track?.artists || []).flatMap((a: any) => a?.genres || []).filter(Boolean)

  return {
    id: track.id,
    title: track.name,
    type: 'song',
    source: 'spotify',
    url: track.external_urls ? track.external_urls.spotify : undefined,
    image: track.album?.images?.[0]?.url,
    energy_score: energy,
    valence_score: valence,
    complexity_score: complexity,
    genres: artistGenres,
    safety_flags: computeSafetyFlags(artistGenres, track?.name),
    artist: track.artists?.[0]?.name
    , short_description: track.album?.name ? `Album: ${track.album.name}` : undefined
    , description: undefined
  }
}

// Simple heuristic for TMDB movie genre mapping
export function fromTMDBMovie(movie: any): UnifiedMediaItem {
  // genres: [{ id, name }]
  const genreNames = (movie.genres || []).map((g: any) => g.name.toLowerCase())
  let energy = 50
  let valence = 50
  let complexity = 50

  if (genreNames.includes('action') || genreNames.includes('adventure') || genreNames.includes('thriller')) energy += 25
  if (genreNames.includes('horror') || genreNames.includes('war')) valence -= 30
  if (movie.vote_average && movie.vote_average >= 7.5) complexity += 10
  if ((movie.overview || '').toLowerCase().includes('psychological')) complexity += 15

  energy = clamp(energy)
  valence = clamp(valence)
  complexity = clamp(complexity)

  return {
    id: `tmdb-${movie.id}`,
    title: movie.title,
    type: 'movie',
    source: 'tmdb',
    url: `https://www.themoviedb.org/movie/${movie.id}`,
    image: movie.poster_path ? `https://image.tmdb.org/t/p/w300${movie.poster_path}` : undefined,
    energy_score: energy,
    valence_score: valence,
    complexity_score: complexity,
    genres: genreNames,
    safety_flags: computeSafetyFlags(genreNames, movie.overview)
    , short_description: (movie.overview || '').slice(0, 160)
    , description: movie.overview
  }
}

// Example for Jikan (anime)
export function fromJikanAnime(anime: any): UnifiedMediaItem {
  const genres = (anime.genres || []).map((g: any) => g.name.toLowerCase())
  let energy = 50
  let valence = 50
  let complexity = 50

  if (genres.includes('shonen') || genres.includes('action')) energy += 18
  if (genres.includes('slice of life') || genres.includes('iyashikei')) energy -= 15
  if (genres.includes('psychological') || anime.synopsis?.toLowerCase().includes('psychological')) complexity += 18

  energy = clamp(energy)
  valence = clamp(valence)
  complexity = clamp(complexity)

  return {
    id: `jikan-${anime.mal_id}`,
    title: anime.title,
    type: 'anime',
    source: 'jikan',
    url: anime.url,
    image: anime.images?.jpg?.image_url,
    energy_score: energy,
    valence_score: valence,
    complexity_score: complexity,
    genres,
    safety_flags: computeSafetyFlags(genres, anime.synopsis),
    artist: anime.studios?.[0]?.name
    , short_description: (anime.synopsis || '').slice(0, 150)
    , description: anime.synopsis
  }
}

export function clamp(v: number) {
  return Math.max(0, Math.min(100, Math.round(v)))
}

export function normalizeFromMultiple(raw: any, kind: string): UnifiedMediaItem {
  switch (kind) {
    case 'spotify':
      return fromSpotifyTrack(raw)
    case 'tmdb':
      return fromTMDBMovie(raw)
    case 'jikan':
      return fromJikanAnime(raw)
    default:
      return {
        id: `raw-${Math.random().toString(36).slice(2, 9)}`,
        title: raw.title || raw.name || 'Unknown',
        type: 'movie',
        source: kind,
        energy_score: 50,
        valence_score: 50,
        complexity_score: 50
      }
  }
}

export function fromOpenLibraryBook(book: any): UnifiedMediaItem {
  // Work or doc
  const title = book.title || book.name || 'Unknown'
  const pageCount = book.number_of_pages || book.pagination || 0
  let energy = 30
  let valence = 50
  let complexity = 40
  if (pageCount > 400) complexity += 20
  if ((book.subjects || []).some((s: string) => /thriller|horror|crime/i.test(s))) energy += 10
  if ((book.subjects || []).some((s: string) => /romance|comfort|nostalgia|cozy/i.test(s))) valence += 20
  const subjects = (book.subjects || []).map((s: any) => (typeof s === 'string' ? s.toLowerCase() : (s.name || '').toLowerCase()))
  return {
    id: book.key || `book-${Math.random().toString(36).slice(2, 9)}`,
    title,
    type: 'book',
    source: 'openlibrary',
    url: book.url || (book.key ? `https://openlibrary.org${book.key}` : undefined),
    image: book.cover_i ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg` : undefined,
    energy_score: clamp(energy),
    valence_score: clamp(valence),
    complexity_score: clamp(complexity),
    genres: subjects,
    safety_flags: computeSafetyFlags(subjects, book.description || book.summary),
    author: book.authors?.[0]?.name || (book.author_name && book.author_name[0]),
    short_description: (book.description && typeof book.description === 'string') ? (book.description || '').slice(0,160) : (book.summary && typeof book.summary === 'string' ? (book.summary || '').slice(0,160) : undefined),
    description: typeof book.description === 'string' ? book.description : (book.description?.value || (typeof book.description === 'object' ? book.description?.value : undefined) || book.description || book.subtitle || undefined)
  }
}

function computeSafetyFlags(genres: string[] = [], text?: string) {
  const flags: string[] = []
  const normalized = (genres || []).map((g) => (typeof g === 'string' ? g.toLowerCase() : '')).filter(Boolean)
  // Basic rules: horror/thriller/war/violence indicate violence/gore
  if (normalized.some((g) => /horror|thriller|gore|war|zombie|slasher|giallo/.test(g))) flags.push('violence')
  if (normalized.some((g) => /erotic|romance|adult|nsfw|sexual/.test(g))) flags.push('sexual_content')
  if (normalized.some((g) => /drug|drugs|substance|alcohol/.test(g))) flags.push('drugs')
  if (normalized.some((g) => /crime|gangster|mafia|murder|serial killer/.test(g))) flags.push('crime')
  if ((text || '').toLowerCase().match(/gore|brutal|rape|sexual assault|explicit|porn|blood|graphic/)) {
    flags.push('violence')
  }
  // dedupe
  return Array.from(new Set(flags))
}
