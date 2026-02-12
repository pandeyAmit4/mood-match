"use client"
import { create } from 'zustand'
import { Slider } from './ui/slider'
import { motion } from 'framer-motion'

interface TunerState {
  stimulation: number
  mood: number
  brainPower: number
  safeMode: boolean
  genres: string[]
  setStimulation: (v: number) => void
  setMood: (v: number) => void
  setBrainPower: (v: number) => void
  setSafeMode: (b: boolean) => void
  setGenres: (g: string[]) => void
}

export const useTunerStore = create<TunerState>((set) => ({
  stimulation: 50,
  mood: 50,
  brainPower: 50,
  safeMode: false,
  genres: [],
  setStimulation: (v) => set({ stimulation: v }),
  setMood: (v) => set({ mood: v }),
  setBrainPower: (v) => set({ brainPower: v })
  , setSafeMode: (b) => set({ safeMode: b }),
  setGenres: (g) => set({ genres: g })
}))

export default function SensoryTuner() {
  const { stimulation, mood, brainPower, setStimulation, setMood, setBrainPower } = useTunerStore()

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white/20 dark:bg-black/30 backdrop-blur-lg p-6 rounded-2xl shadow-2xl border border-white/30 dark:border-white/10"
    >
      <h2 className="text-2xl font-bold mb-6 text-foreground flex items-center gap-2">
        <span className="text-3xl">🎛️</span> Sensory Tuner
      </h2>
      <div className="space-y-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1 }}
        >
          <label className="block text-sm font-semibold mb-3 text-foreground/90">
            ⚡ Stimulation
          </label>
          <div className="space-y-2">
            <Slider
              value={[stimulation]}
              onValueChange={(value: number[]) => setStimulation(value[0])}
              max={100}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-foreground/70">
              <span>Calm</span>
              <span className="font-medium">{stimulation}%</span>
              <span>Hype</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
        >
          <label className="block text-sm font-semibold mb-3 text-foreground/90">
            😊 Mood
          </label>
          <div className="space-y-2">
            <Slider
              value={[mood]}
              onValueChange={(value: number[]) => setMood(value[0])}
              max={100}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-foreground/70">
              <span>Melancholy</span>
              <span className="font-medium">{mood}%</span>
              <span>Cheerful</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
        >
          <label className="block text-sm font-semibold mb-3 text-foreground/90">
            🧠 Brain Power
          </label>
          <div className="space-y-2">
            <Slider
              value={[brainPower]}
              onValueChange={(value: number[]) => setBrainPower(value[0])}
              max={100}
              step={1}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-foreground/70">
              <span>No Thoughts</span>
              <span className="font-medium">{brainPower}%</span>
              <span>Deep Dive</span>
            </div>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mt-8 p-4 bg-white/10 dark:bg-white/5 rounded-xl border border-white/20"
      >
        <div className="text-sm font-semibold text-foreground mb-2 flex items-center gap-2">
          <span>🎯</span> Current Vibe
        </div>
        <div className="text-sm text-foreground/80">
          <div className="flex flex-wrap gap-2">
            <span className="px-2 py-1 bg-white/20 rounded-full text-xs">
              {stimulation >= 66 ? 'Hype' : stimulation > 33 ? 'Balanced' : 'Calm'}
            </span>
            <span className="px-2 py-1 bg-white/20 rounded-full text-xs">
              {mood >= 66 ? 'Cheerful' : mood > 33 ? 'Neutral' : 'Melancholy'}
            </span>
            <span className="px-2 py-1 bg-white/20 rounded-full text-xs">
              {brainPower >= 66 ? 'Deep Dive' : brainPower > 33 ? 'Casual' : 'No Thoughts'}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}
