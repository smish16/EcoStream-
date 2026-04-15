import React from "react"
import { ModeToggle } from "@/components/mode-toggle"
import { Button } from "@/components/ui/button"
import { Leaf, Truck } from "lucide-react"

export function Navbar({ 
  onNavigate 
}: { 
  onNavigate: (view: 'home' | 'auth' | 'scrap-dashboard' | 'about' | 'scrap-partner-auth' | 'user-journey' | 'lightweight-portal' | 'back') => void 
}) {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container px-4 md:px-6 flex h-16 max-w-7xl mx-auto items-center justify-between">
        
        {/* Logo */}
        <div 
          className="flex items-center gap-2 cursor-pointer group"
          onClick={() => onNavigate('home')}
        >
          <div className="bg-primary/10 p-2 rounded-xl group-hover:bg-primary/20 transition-colors">
            <Leaf className="h-5 w-5 text-emerald-600 dark:text-emerald-500" />
          </div>
          <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-green-500">
            EcoStream
          </span>
        </div>

        {/* Taskbar Options */}
        <nav className="flex items-center gap-3 md:gap-5">
          <Button 
            variant="ghost" 
            className="hidden sm:flex items-center gap-2 font-semibold text-base"
            onClick={() => onNavigate('home')}
          >
            Services
          </Button>
          <Button 
            variant="ghost" 
            className="hidden sm:flex items-center gap-2 font-semibold text-base"
            onClick={() => onNavigate('about')}
          >
            About us
          </Button>

          <Button 
            variant="default" 
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-base shadow-sm hover:shadow px-5"
            onClick={() => onNavigate('auth')}
          >
            Sign In
          </Button>

          <ModeToggle />
          
          <div className="h-6 w-px bg-border mx-1 hidden sm:block"></div>
          
          <Button 
            variant="outline" 
            className="hidden sm:flex items-center gap-2 font-semibold text-base border-emerald-600/20 hover:bg-emerald-600/10 text-emerald-700 dark:text-emerald-400 px-5"
            onClick={() => onNavigate('scrap-partner-auth')}
          >
            <Truck className="h-5 w-5" /> Scrap Partner
          </Button>
        </nav>
      </div>
    </header>
  )
}
