"use client"
import { useEffect, useState, useMemo } from 'react'
import Fuse from 'fuse.js'
import { useTunerStore } from './SensoryTuner'
import MediaCard from './MediaCard'
import { UnifiedMediaItem } from '../types'
import { Input } from './ui/input'
import { Checkbox } from './ui/checkbox'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select'
import { motion } from 'framer-motion'

export default function MediaFeed() {
  const { stimulation, mood, brainPower, safeMode, genres, setGenres } = useTunerStore()
  const [query, setQuery] = useState('')
  const [type, setType] = useState<'song' | 'movie' | 'anime' | 'book' | ''>('')
  const [items, setItems] = useState<UnifiedMediaItem[]>([])
  const [loading, setLoading] = useState(false)

  const filteredItems = useMemo(() => {
    if (!query) return items
    const fuse = new Fuse(items, {
      keys: ['title', 'artist', 'author'],
      threshold: 0.3, // Adjust for fuzziness
      includeScore: true
    })
    const results = fuse.search(query)
    return results.map(r => r.item)
  }, [items, query])

  const commonGenres = ['action', 'adventure', 'comedy', 'drama', 'horror', 'romance', 'sci-fi', 'fantasy', 'thriller', 'mystery', 'slice of life', 'psychological', 'lofi', 'chill']

  const toggleGenre = (genre: string) => {
    if (genres.includes(genre)) {
      setGenres(genres.filter(g => g !== genre))
    } else {
      setGenres([...genres, genre])
    }
  }

  useEffect(() => {
    const q = async () => {
      setLoading(true)
      try {
        const res = await fetch('/api/recommendations', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ stimulation, mood, brainPower, safeMode, q: query || undefined, type: type || undefined, genres: genres.length > 0 ? genres : undefined })
        })
        const json = await res.json()
        setItems(json.items || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    q()
  }, [stimulation, mood, brainPower, query, type, safeMode, genres])

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="space-y-4 sm:space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <motion.h2
          initial={{ x: -20 }}
          animate={{ x: 0 }}
          className="text-2xl font-bold text-foreground"
        >
          Discover Your Vibe
        </motion.h2>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <Input
            placeholder="Search..."
            value={query}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            className="w-full sm:w-64 bg-white/10 border-white/20 text-foreground placeholder:text-foreground/50 text-sm"
          />
          <Select value={type || "any"} onValueChange={(value: string) => setType(value === "any" ? "" : value as any)}>
            <SelectTrigger className="w-full sm:w-32 h-12 lg:h-10 bg-white/10 border-white/20 text-foreground">
              <SelectValue placeholder="Type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">Any</SelectItem>
              <SelectItem value="song">Song</SelectItem>
              <SelectItem value="movie">Movie</SelectItem>
              <SelectItem value="anime">Anime</SelectItem>
              <SelectItem value="book">Book</SelectItem>
            </SelectContent>
          </Select>
          <div className="text-sm text-foreground/70">
            {loading ? 'Loading…' : `${filteredItems.length} results`}
          </div>
        </div>
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="bg-white/20 dark:bg-black/20 backdrop-blur-sm rounded-xl p-4 border border-white/20"
      >
        <h3 className="text-lg font-semibold mb-3 text-foreground">Genres</h3>
        <div className="flex gap-3 overflow-x-auto pb-2">
          {commonGenres.map((genre) => (
            <label key={genre} className="flex items-center gap-2 text-sm text-foreground/90 cursor-pointer">
              <Checkbox
                checked={genres.includes(genre)}
                onCheckedChange={() => toggleGenre(genre)}
                className="border-white/50 data-[state=checked]:bg-white data-[state=checked]:border-white"
              />
              <span className="capitalize">{genre}</span>
            </label>
          ))}
        </div>
      </motion.div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {filteredItems.map((it, index) => (
          <motion.div
            key={it.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <MediaCard item={it} />
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  )
}
