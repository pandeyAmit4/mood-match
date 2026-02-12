"use client"
import { motion } from 'framer-motion'

interface VibeRadarProps {
  energy: number
  valence: number
  complexity: number
  compact?: boolean
}

export default function VibeRadar({ energy, valence, complexity, compact = false }: VibeRadarProps) {
  const metrics = [
    { label: 'Energy', value: energy },
    { label: 'Valence', value: valence },
    { label: 'Complexity', value: complexity }
  ]

  // Compact: small three-dot bar, else full horizontal bars
  if (compact) {
    return (
      <div className="flex flex-col items-end gap-1 w-24">
        {metrics.map((m) => (
          <div key={m.label} className="w-full flex items-center gap-1 text-xs">
            <div className="flex-1 bg-white/10 rounded-full h-2 overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(8, m.value)}%` }}
                transition={{ duration: 0.4 }}
                className="h-2 bg-foreground/60"
              />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="w-full space-y-2">
      {metrics.map((m) => (
        <div key={m.label} className="flex items-center gap-3">
          <div className="w-20 text-xs text-muted-foreground">{m.label}</div>
          <div className="flex-1 bg-white/10 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${m.value}%` }}
              transition={{ duration: 0.6 }}
              className="h-3 bg-gradient-to-r from-amber-400 to-rose-400"
            />
          </div>
          <div className="w-12 text-right text-xs text-muted-foreground">{m.value}%</div>
        </div>
      ))}
    </div>
  )
}
