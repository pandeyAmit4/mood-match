"use client"
import React from 'react'
import usePlaylistStore from './PlaylistStore'

export default function PlaylistOpenButton() {
  const open = usePlaylistStore((s) => s.open)
  return (
    <button className="px-3 py-2 rounded bg-slate-100 dark:bg-slate-700" onClick={open}>View playlist</button>
  )
}
