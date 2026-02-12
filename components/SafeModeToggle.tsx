"use client"
import { useTunerStore } from './SensoryTuner'
import { Switch } from './ui/switch'

export default function SafeModeToggle() {
  const { safeMode, setSafeMode } = useTunerStore()
  return (
    <div className="flex items-center gap-2 text-white">
      <span className="text-sm">Safe Mode</span>
      <Switch checked={safeMode} onCheckedChange={setSafeMode} />
    </div>
  )
}
