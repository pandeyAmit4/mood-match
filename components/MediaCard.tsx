"use client"
import VibeRadar from './VibeRadar'
import { UnifiedMediaItem } from '../types'
import usePlaylistStore from './PlaylistStore'
import { useState, useEffect } from 'react'
import Modal from './Modal'
import { Card, CardContent } from './ui/card'
import { Button } from './ui/button'
import { motion } from 'framer-motion'

export default function MediaCard({ item }: { item: UnifiedMediaItem }) {
  const add = usePlaylistStore((s) => s.add)
  const remove = usePlaylistStore((s) => s.remove)
  const items = usePlaylistStore((s) => s.items)
  const saved = items.some((i) => i.id === item.id)
  const [showModal, setShowModal] = useState(false)
  const [loadingDetails, setLoadingDetails] = useState(false)
  const [details, setDetails] = useState<{ short_description?: string; description?: string } | null>(null)
  useEffect(() => {
    let mounted = true
    async function fetchDetails() {
      if (!showModal) return
      if (item.description || item.short_description) return
      setLoadingDetails(true)
      try {
        const res = await fetch('/api/media/details', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ title: item.title, type: item.type })
        })
        const json = await res.json()
        if (!mounted) return
        if (json.item) {
          setDetails({ short_description: json.item.short_description, description: json.item.description })
        }
      } catch (e) {
        console.error('Failed to fetch details', e)
      } finally {
        if (mounted) setLoadingDetails(false)
      }
    }
    fetchDetails()
    return () => { mounted = false }
  }, [showModal])
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <Card className="bg-white/20 dark:bg-black/20 backdrop-blur-lg border-white/20 dark:border-white/10 shadow-2xl overflow-hidden">
        <CardContent className="p-3 sm:p-4">
          <div className="w-full rounded-lg overflow-hidden bg-white/10 mb-3">
            {item.image ? (
              <img src={item.image} alt={`${item.title} poster`} className="w-full h-40 sm:h-48 object-cover block" />
            ) : (
              <div className="w-full h-40 sm:h-48 flex items-center justify-center text-4xl text-foreground/50">📖</div>
            )}
          </div>
          <div className="flex items-start justify-between gap-2 mb-3">
            <div className="min-w-0 flex-1">
              <h3 className="text-lg font-bold text-foreground truncate">{item.title}</h3>
              <div className="flex items-center gap-2 text-xs text-foreground/70 mt-1">
                <span className="capitalize">{item.type}</span>
                <span>•</span>
                <span className="capitalize">{item.source}</span>
              </div>
              {item.artist && <p className="text-sm text-foreground/80 mt-2">Artist: {item.artist}</p>}
              {item.author && <p className="text-sm text-foreground/80">Author: {item.author}</p>}
              <div className="text-xs text-foreground/60 mt-2">{(item.genres || []).slice(0, 3).join(', ')}</div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <VibeRadar energy={item.energy_score} valence={item.valence_score} complexity={item.complexity_score} compact />
              {(item.safety_flags || []).length > 0 && (
                <div className="text-xs px-2 py-1 rounded-md bg-red-500/20 text-red-300">{(item.safety_flags || []).join(', ')}</div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <div className="flex gap-2">
              <Button
                onClick={() => (saved ? remove(item.id) : add(item))}
                variant="secondary"
                size="sm"
                className="bg-foreground/10 hover:bg-foreground/20 text-foreground border-foreground/20"
              >
                {saved ? 'Remove' : 'Save'}
              </Button>
              {item.url && (
                <Button
                  asChild
                  variant="outline"
                  size="sm"
                  className="bg-foreground/10 hover:bg-foreground/20 text-foreground border-foreground/20"
                >
                  <a href={item.url} target="_blank" rel="noreferrer">Open</a>
                </Button>
              )}
            </div>
            <Button
              onClick={() => { setShowModal(s => !s); if (showModal) setDetails(null) }}
              variant="ghost"
              size="sm"
              className="text-foreground/70 hover:text-foreground hover:bg-foreground/10"
            >
              {showModal ? 'Close' : 'Details'}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Modal open={showModal} onClose={() => setShowModal(false)} title={item.title}>
        <div className="p-4 text-foreground">
          {loadingDetails && <div className="text-sm text-foreground/70">Loading details…</div>}
          {!loadingDetails && (details?.short_description || item.short_description) && (
            <p className="font-medium mb-2">{details?.short_description || item.short_description}</p>
          )}
          {!loadingDetails && (details?.description || item.description) && (
            <p className="text-sm text-foreground/80">{details?.description || item.description}</p>
          )}
          {!loadingDetails && !details?.description && !item.description && !details?.short_description && !item.short_description && (
            <p className="text-sm text-foreground/70">No additional details available.</p>
          )}
        </div>
      </Modal>
    </motion.div>
  )
}
