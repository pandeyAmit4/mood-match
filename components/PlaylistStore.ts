import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { UnifiedMediaItem } from '../types'

interface PlaylistState {
  items: UnifiedMediaItem[]
  add: (it: UnifiedMediaItem) => void
  remove: (id: string) => void
  isOpen: boolean
  open: () => void
  close: () => void
  toggle: () => void
}

export const usePlaylistStore = create<PlaylistState>()(persist((set, get) => ({
  items: [],
  add: (it) => set((s) => ({ items: s.items.find((x) => x.id === it.id) ? s.items : [...s.items, it] })),
  remove: (id) => set((s) => ({ items: s.items.filter((x) => x.id !== id) })),
  isOpen: false,
  open: () => set(() => ({ isOpen: true })),
  close: () => set(() => ({ isOpen: false })),
  toggle: () => set((s) => ({ isOpen: !s.isOpen }))
}), { name: 'playlist' }))

export default usePlaylistStore
