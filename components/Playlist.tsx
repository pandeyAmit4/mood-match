"use client"
import React from 'react'
import usePlaylistStore from './PlaylistStore'
import MediaCard from './MediaCard'

export default function Playlist() {
  const items = usePlaylistStore((s) => s.items)
  if (items.length === 0) return <div className="text-sm text-slate-600">No saved items</div>
  return (
    <div className="grid gap-3 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
      {items.map((it) => (
        <MediaCard key={it.id} item={it} />
      ))}
    </div>
  )
}
