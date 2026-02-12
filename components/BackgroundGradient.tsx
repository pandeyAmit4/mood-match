"use client"
import { useEffect } from 'react'
import { useTunerStore } from './SensoryTuner'

export default function BackgroundGradient() {
  const { stimulation, mood } = useTunerStore()

  useEffect(() => {
    const hype = stimulation / 100
    const hue = Math.round((1 - hype) * 210 + hype * 20) // blue -> orange
    const sat = Math.round(40 + stimulation / 100 * 40)
    const light = Math.round(92 - stimulation / 100 * 30)
    const overlay = `linear-gradient(180deg, hsl(${hue} ${sat}% ${light}% / 0.55), hsl(${(hue + 30) % 360} ${Math.max(30, sat - 10)}% ${Math.max(35, light - 40)}% / 0.85))`
    document.body.style.background = overlay
  }, [stimulation, mood])

  return null
}
