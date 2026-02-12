"use client"
import React from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog'

export default function Modal({ open, onClose, children, title }: { open: boolean, onClose: () => void, children: React.ReactNode, title?: string }) {
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-white/95 dark:bg-black/95 backdrop-blur-lg border-white/20 max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-foreground">{title || 'Details'}</DialogTitle>
        </DialogHeader>
        {/* Add description for accessibility if provided by uses */}
        <div className="text-foreground">
          {children}
        </div>
      </DialogContent>
    </Dialog>
  )
}
