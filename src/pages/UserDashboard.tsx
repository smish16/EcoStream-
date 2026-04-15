import React, { useState } from 'react'
import { ArrowLeft, LayoutDashboard, Upload, CalendarClock, Trophy, LineChart, Leaf } from "lucide-react"
import { Button } from "@/components/ui/button"

import { EcoCreditOverview } from "@/components/dashboard/EcoCreditOverview"
import { AIImageUploader } from "@/components/dashboard/AIImageUploader"
import { PickupScheduler } from "@/components/dashboard/PickupScheduler"
import { GamifiedLeaderboard } from "@/components/dashboard/GamifiedLeaderboard"
import { CarbonImpactCalculator } from "@/components/dashboard/CarbonImpactCalculator"

type DashboardTab = 'dashboard' | 'upload' | 'schedule' | 'leaderboard' | 'impact'

export function UserDashboard({ onNavigate }: { onNavigate: (view: any) => void }) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('dashboard')

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'upload', label: 'Upload Packaging', icon: Upload },
    { id: 'schedule', label: 'Schedule Pickup', icon: CalendarClock },
    { id: 'leaderboard', label: 'Leaderboard', icon: Trophy },
    { id: 'impact', label: 'My Impact', icon: LineChart },
  ] as const

  return (
    <div className="flex h-screen bg-background overflow-hidden relative">
      {/* Sidebar Navigation */}
      <aside className="w-64 border-r border-border bg-card/50 backdrop-blur flex flex-col pt-6 hidden md:flex">
        <div className="px-6 mb-8 flex flex-col items-center">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 flex items-center justify-center mb-4">
             <Leaf className="w-6 h-6 text-emerald-600" />
          </div>
          <h2 className="text-xl font-bold tracking-tight">EcoStream</h2>
          <span className="text-xs text-muted-foreground uppercase tracking-wider font-semibold mt-1 text-emerald-600">Sustainability Module</span>
        </div>

        <nav className="flex-1 px-2 space-y-1 mt-4">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center space-x-3 px-4 py-3 mx-2 rounded-lg transition-colors text-sm font-medium ${
                  isActive 
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-400' 
                    : 'text-muted-foreground hover:bg-emerald-500/5 hover:text-foreground'
                }`}
                style={{ width: 'calc(100% - 16px)' }}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-emerald-600 dark:text-emerald-500' : ''}`} />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </nav>

        <div className="p-4 mt-auto border-t border-border/50">
           <Button variant="ghost" className="w-full justify-start text-muted-foreground" onClick={() => onNavigate('home')}>
             <ArrowLeft className="w-4 h-4 mr-2" />
             Log Out
           </Button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto w-full bg-slate-50/50 dark:bg-slate-900/20">
         <div className="p-4 md:p-8 max-w-6xl mx-auto min-h-full">
            <header className="mb-8 block md:hidden">
                <Button variant="ghost" onClick={() => onNavigate('home')} className="mb-4">
                    <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <h1 className="text-2xl font-bold">EcoStream Dashboard</h1>
            </header>
            
            {activeTab === 'dashboard' && <EcoCreditOverview onTabChange={setActiveTab} />}
            {activeTab === 'upload' && <AIImageUploader />}
            {activeTab === 'schedule' && <PickupScheduler />}
            {activeTab === 'leaderboard' && <GamifiedLeaderboard />}
            {activeTab === 'impact' && <CarbonImpactCalculator />}
         </div>
      </main>
    </div>
  )
}
