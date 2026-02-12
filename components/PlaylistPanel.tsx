"use client"
import React from 'react'
import usePlaylistStore from './PlaylistStore'
import MediaCard from './MediaCard'

export default function PlaylistPanel() {
  const items = usePlaylistStore((s) => s.items)
  const isOpen = usePlaylistStore((s) => s.isOpen)
  const close = usePlaylistStore((s) => s.close)

  return (
    <div className={`fixed right-0 top-0 h-full w-96 bg-white/90 dark:bg-slate-900 shadow-lg z-50 transform transition-transform ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
      <div className="p-4 flex items-center justify-between border-b border-slate-200 dark:border-slate-800">
        <h3 className="text-lg font-semibold">Playlist</h3>
        <button onClick={close} className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-700">Close</button>
      </div>
      <div className="p-4 overflow-y-auto h-[calc(100%-64px)] grid gap-3">
        {items.length === 0 ? <div className="text-sm text-slate-500">No saved items</div> : items.map((it) => <MediaCard key={it.id} item={it} />)}
      </div>
    </div>
  )
}
