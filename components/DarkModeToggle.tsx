"use client"
import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'
import { Switch } from './ui/switch'

export default function DarkModeToggle() {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('theme')
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    const initialDark = saved === 'dark' || (!saved && prefersDark)
    setIsDark(initialDark)
    document.documentElement.classList.toggle('dark', initialDark)
  }, [])

  function toggle() {
    const newDark = !isDark
    setIsDark(newDark)
    document.documentElement.classList.toggle('dark', newDark)
    localStorage.setItem('theme', newDark ? 'dark' : 'light')
  }

  return (
    <div className="flex items-center gap-2 text-foreground">
      <Sun size={16} />
      <Switch checked={isDark} onCheckedChange={toggle} />
      <Moon size={16} />
    </div>
  )
}
