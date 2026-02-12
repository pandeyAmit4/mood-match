"use client"
import SensoryTuner from '../components/SensoryTuner'
import MediaFeed from '../components/MediaFeed'
import Playlist from '../components/Playlist'
import PlaylistPanel from '../components/PlaylistPanel'
import PlaylistOpenButton from '../components/PlaylistOpenButton'
import DarkModeToggle from '../components/DarkModeToggle'
import SafeModeToggle from '../components/SafeModeToggle'
import BackgroundGradient from '../components/BackgroundGradient'
import { motion } from 'framer-motion'
import { Settings } from 'lucide-react'
import { Sheet, SheetContent, SheetTrigger, SheetHeader, SheetTitle, SheetDescription } from '../components/ui/sheet'
import { Button } from '../components/ui/button'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-200 via-blue-200 to-indigo-200 dark:from-purple-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="flex h-screen flex-col lg:flex-row">
        {/* Desktop Sidebar */}
        <motion.aside
          initial={{ x: -300 }}
          animate={{ x: 0 }}
          transition={{ duration: 0.5 }}
          className="hidden lg:flex lg:w-80 flex-col bg-white/20 dark:bg-black/20 backdrop-blur-md border-r border-white/20 p-6 overflow-y-auto"
        >
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">MoodMatch</h1>
            <p className="text-foreground/70">Find your perfect vibe</p>
          </div>
          <div className="space-y-6">
            <SensoryTuner />
            <div className="flex items-center justify-between">
              <DarkModeToggle />
              <SafeModeToggle />
            </div>
          </div>
        </motion.aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-h-0">
          {/* Header/Navbar */}
          <motion.header
            initial={{ y: -50 }}
            animate={{ y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white/10 dark:bg-white/5 backdrop-blur-sm border-b border-white/10 px-4 py-3 flex items-center justify-between shrink-0"
          >
            {/* Mobile Settings Drawer */}
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="lg:hidden text-foreground hover:bg-white/10">
                  <Settings className="w-4 h-4 mr-2" />
                  Settings
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[350px] bg-white/95 dark:bg-black/95 backdrop-blur-lg border-white/20 p-6 overflow-y-auto">
                <SheetHeader>
                  <SheetTitle>MoodMatch</SheetTitle>
                  <SheetDescription>Find your perfect vibe</SheetDescription>
                </SheetHeader>
                <div className="space-y-6">
                  <SensoryTuner />
                  <div className="flex items-center justify-between pt-4">
                    <DarkModeToggle />
                    <SafeModeToggle />
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            {/* Desktop Title */}
            <div className="hidden lg:flex items-center">
              <h2 className="text-xl font-semibold text-foreground">Discover Your Vibe</h2>
            </div>

            {/* Playlist Button */}
            <PlaylistOpenButton />
          </motion.header>

          {/* Content Area with proper scroll */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="flex-1 overflow-y-auto p-4 sm:p-6"
          >
            <MediaFeed />
          </motion.div>
        </div>
      </div>

      <PlaylistPanel />
    </main>
  )
}
