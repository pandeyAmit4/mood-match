export type MediaType = 'song' | 'movie' | 'anime' | 'book'

export interface UnifiedMediaItem {
  id: string
  title: string
  type: MediaType
  source: string
  url?: string
  image?: string
  energy_score: number
  valence_score: number
  complexity_score: number
  genres?: string[]
  safety_flags?: string[]
  artist?: string
  author?: string
  short_description?: string
  description?: string
  // raw: any // optional
}
