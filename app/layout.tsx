import './globals.css'
import { ReactNode } from 'react'

export const metadata = {
  title: 'MoodMatch',
  description: 'Find entertainment that matches your current brain battery.'
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 text-slate-900 dark:bg-slate-900 dark:text-slate-50">
        {children}
      </body>
    </html>
  )
}
