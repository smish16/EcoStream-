import React from 'react'
import { Navbar } from '@/components/sections/navbar'

type ViewState = 'home' | 'auth' | 'scrap-dashboard' | 'user-journey' | 'about' | 'scrap-partner-auth' | 'lightweight-portal' | 'user-dashboard'

interface LayoutProps {
  children: React.ReactNode
  onNavigate: (view: ViewState | 'back') => void
  currentView: ViewState
}

export function Layout({ children, onNavigate, currentView }: LayoutProps) {
  // We can optionally hide Navbar on certain pages (e.g., auth pages or dashboard) if desired.
  // The architecture specifies "Constant Taskbar", so we'll render it everywhere unless explicitly hidden.
  const hideNavbarViews = ['scrap-dashboard'] // Scrap dealer has its own complex header

  return (
    <div className="min-h-screen flex flex-col font-sans text-foreground bg-background">
      {!hideNavbarViews.includes(currentView) && (
         <Navbar onNavigate={onNavigate} />
      )}
      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  )
}
