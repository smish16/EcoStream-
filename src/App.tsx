import React, { useState } from 'react'
import { AppContextProvider } from "@/context/AppContext"
import { Layout } from "@/components/Layout"
import { LandingPage } from "@/pages/LandingPage"
import { AuthPage } from "@/pages/AuthPage"
import { ScrapDealerDashboard } from "@/pages/ScrapDealerDashboard"
import { UserJourney } from "@/pages/UserJourney"
import { AboutPage } from "@/pages/AboutPage"
import { ScrapPartnerAuth } from "@/pages/ScrapPartnerAuth"
import { LightweightPortal } from "@/pages/LightweightPortal"
import { UserDashboard } from "@/pages/UserDashboard"

export type ViewState = 'home' | 'auth' | 'scrap-dashboard' | 'user-journey' | 'about' | 'scrap-partner-auth' | 'lightweight-portal' | 'user-dashboard'

function App() {
  const [currentView, setCurrentView] = useState<ViewState>('home')
  const [history, setHistory] = useState<ViewState[]>([])

  const handleNavigate = (view: ViewState | 'back') => {
    if (view === 'back') {
      if (history.length > 0) {
        const prev = history[history.length - 1]
        setHistory(h => h.slice(0, -1))
        setCurrentView(prev)
      } else {
        setCurrentView('home')
      }
    } else {
      if (currentView !== view) {
        setHistory(h => [...h, currentView])
      }
      setCurrentView(view)
    }
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <AppContextProvider defaultTheme="system" storageKey="ecostream-ui-theme">
      <Layout currentView={currentView} onNavigate={handleNavigate}>
        {currentView === 'home' && <LandingPage onNavigate={handleNavigate} />}
        {currentView === 'auth' && <AuthPage onNavigate={handleNavigate} />}
        {currentView === 'scrap-dashboard' && <ScrapDealerDashboard onNavigate={handleNavigate} />}
        {currentView === 'user-journey' && <UserJourney onNavigate={handleNavigate} />}
        {currentView === 'about' && <AboutPage onNavigate={handleNavigate} />}
        {currentView === 'scrap-partner-auth' && <ScrapPartnerAuth onNavigate={handleNavigate} />}
        {currentView === 'lightweight-portal' && <LightweightPortal onNavigate={handleNavigate} />}
        {currentView === 'user-dashboard' && <UserDashboard onNavigate={handleNavigate} />}
      </Layout>
    </AppContextProvider>
  )
}

export default App
