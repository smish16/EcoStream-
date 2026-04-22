import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Heart, Coins, ArrowRight, BookOpen, ShoppingBag, User as UserIcon, Leaf } from 'lucide-react'
import { AIImageScanner, type ScanResult } from '@/components/AIImageScanner'
import { db } from '@/lib/db'
import { useAppContext } from '@/context/AppContext'

export function UserJourney({ onNavigate }: { onNavigate: (view: 'home' | 'auth' | 'scrap-dashboard' | 'user-journey' | 'about' | 'scrap-partner-auth' | 'lightweight-portal' | 'back') => void }) {
  const [activeTab, setActiveTab] = useState<'scanner' | 'guidelines' | 'marketplace' | 'profile'>('scanner')
  const [lastScanResult, setLastScanResult] = useState<ScanResult | null>(null)
  
  const { currentUser: userContext, ecoCredits, setEcoCredits } = useAppContext()
  const user = userContext || db.getCurrentUser() || { name: 'Eco Gazer', email: 'user@example.com' }
  const totalCredits = ecoCredits
  const carbonSaved = (totalCredits * 0.4).toFixed(1)

  const handleScanComplete = (result: ScanResult) => {
    setLastScanResult(result)
    // The backend /api/scan could also update the DB natively if structured that way.
    // However, as requested, when scan is successful -> AI Identify -> Credit Update -> Dealer View.
    // If backend already incremented credits, we need to refresh context to show latest.
    // We'll increment locally to be snappy, but ideally fetch dashboard stats again.
    setEcoCredits(prev => prev + result.eco_credits)
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' })
  }

  const handleCreatePickup = async () => {
    // 1. Create Pickup Request
    const newReq = {
      material_type: lastScanResult?.detected_material || 'Mixed',
      pickup_location: 'My Home', // user profile location
      pickup_date: new Date().toISOString()
    }
    
    try {
      const resp = await fetch('http://localhost:5000/api/user/pickup_request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newReq)
      });
      if(resp.ok) {
        alert("Pickup requested successfully! A dealer will be assigned soon.");
      }
    } catch(e) {
      console.error(e)
    }
  }

  return (
    <div className="min-h-screen bg-muted/20 flex flex-col pt-4">
      {/* Sub-Navigation for Dashboard */}
      <div className="bg-background border-b border-border sticky top-16 z-40">
        <div className="container mx-auto px-4 overflow-x-auto">
          <div className="flex items-center gap-6 h-14 min-w-max">
            <button 
              onClick={() => setActiveTab('scanner')}
              className={`flex items-center gap-2 font-medium text-sm transition-colors border-b-2 h-full ${activeTab === 'scanner' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <Camera className="w-4 h-4"/> AI Scanner
            </button>
            <button 
              onClick={() => setActiveTab('guidelines')}
              className={`flex items-center gap-2 font-medium text-sm transition-colors border-b-2 h-full ${activeTab === 'guidelines' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <BookOpen className="w-4 h-4"/> Guidelines
            </button>
            <button 
              onClick={() => setActiveTab('marketplace')}
              className={`flex items-center gap-2 font-medium text-sm transition-colors border-b-2 h-full ${activeTab === 'marketplace' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <ShoppingBag className="w-4 h-4"/> Marketplace
            </button>
            <button 
              onClick={() => setActiveTab('profile')}
              className={`flex items-center gap-2 font-medium text-sm transition-colors border-b-2 h-full ${activeTab === 'profile' ? 'border-emerald-600 text-emerald-600' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
            >
              <UserIcon className="w-4 h-4"/> My Profile
            </button>
          </div>
        </div>
      </div>

      <main className="flex-1 container max-w-5xl mx-auto p-4 py-8 space-y-12">
        
        {/* SECTION 1: AI Scanner Top Card */}
        <section id="scanner" className={`${activeTab === 'scanner' ? 'block' : 'hidden'}`}>
          <div className="space-y-6">
            <div className="text-center space-y-2 mb-8">
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight">Detect & Earn</h1>
              <p className="text-muted-foreground md:text-xl max-w-2xl mx-auto">Upload an image of your recyclable waste. Our YOLOv8 AI will instantly detect the material and reward you with Eco-Credits.</p>
            </div>
            
            <AIImageScanner 
              onScanComplete={handleScanComplete}
            />

            <AnimatePresence>
              {lastScanResult && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mt-8">
                  <Card className="border-emerald-200 dark:border-emerald-900/50 shadow-xl overflow-hidden">
                    <div className="bg-gradient-to-r from-emerald-600 to-green-500 p-8 text-white relative">
                      <Leaf className="absolute right-4 top-4 w-32 h-32 opacity-10" />
                      <h2 className="text-3xl font-bold capitalize mb-2">{lastScanResult.detected_material}</h2>
                      <div className="flex gap-4">
                        <span className="bg-white/20 px-3 py-1 rounded-full text-sm font-semibold backdrop-blur-sm">
                          Confidence: {(lastScanResult.confidence * 100).toFixed(1)}%
                        </span>
                        <span className="bg-yellow-400/20 text-yellow-100 px-3 py-1 rounded-full text-sm font-semibold backdrop-blur-sm border border-yellow-400/30">
                          +{lastScanResult.eco_credits} Eco-Credits
                        </span>
                      </div>
                    </div>
                    <CardContent className="p-6">
                      <p className="text-muted-foreground font-medium mb-4">You can now proceed to donate or sell this material on the Marketplace.</p>
                      <Button onClick={() => setActiveTab('marketplace')} className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-full px-8">
                        Explore Marketplace <ArrowRight className="w-4 h-4 ml-2"/>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </section>

        {/* SECTION 2: Guidelines */}
        <section id="guidelines" className={`${activeTab === 'guidelines' ? 'block' : 'hidden'} space-y-6`}>
          <h2 className="text-3xl font-bold">How to Contribute</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-card">
              <CardHeader>
                <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-xl flex items-center justify-center font-bold text-xl mb-4">1</div>
                <CardTitle>Prepare the Item</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Clean out any food or liquid residue. Flatten cardboard boxes to save space. Proper preparation yields higher AI confidence.</p>
              </CardContent>
            </Card>
            <Card className="bg-card">
              <CardHeader>
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-xl flex items-center justify-center font-bold text-xl mb-4">2</div>
                <CardTitle>Scan with EcoLens</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Place the item against a plain background. Ensure good lighting. Snap a photo using the AI Scanner to automatically categorize the waste.</p>
              </CardContent>
            </Card>
            <Card className="bg-card">
              <CardHeader>
                <div className="w-12 h-12 bg-purple-100 text-purple-600 rounded-xl flex items-center justify-center font-bold text-xl mb-4">3</div>
                <CardTitle>Match & Deliver</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">Choose a local NGO to donate to or a Scrap Dealer to trade with. Complete the physical handover to lock in your Eco-Credits.</p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* SECTION 3: Marketplace */}
        <section id="marketplace" className={`${activeTab === 'marketplace' ? 'block' : 'hidden'} space-y-6`}>
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold">Marketplace</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="hover:border-emerald-500 transition-colors group">
              <div className="bg-emerald-600 text-white text-xs font-bold uppercase tracking-widest text-center py-1.5">Donation Partner</div>
              <CardHeader>
                <div className="w-12 h-12 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mb-4 group-hover:scale-110 transition-transform">
                  <Heart className="w-6 h-6"/>
                </div>
                <CardTitle>Green Earth Trust</CardTitle>
                <CardDescription>Local NGO focusing on circular economy and education.</CardDescription>
              </CardHeader>
              <CardFooter>
                <Button className="w-full bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200">Donate for 2x Credits</Button>
              </CardFooter>
            </Card>

            <Card className="hover:border-blue-500 transition-colors group">
              <div className="bg-blue-600 text-white text-xs font-bold uppercase tracking-widest text-center py-1.5">Verified Dealer</div>
              <CardHeader>
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 mb-4 group-hover:scale-110 transition-transform">
                  <Coins className="w-6 h-6"/>
                </div>
                <CardTitle>The Kabadiwala</CardTitle>
                <CardDescription>Professional scrap collector. Fast pickups and direct cash.</CardDescription>
              </CardHeader>
              <CardFooter>
                 <Button onClick={handleCreatePickup} className="w-full bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200">Sell Material</Button>
              </CardFooter>
            </Card>
          </div>
        </section>

        {/* SECTION 4: Profile */}
        <section id="profile" className={`${activeTab === 'profile' ? 'block' : 'hidden'} space-y-6`}>
          <h2 className="text-3xl font-bold">My Impact Dashboard</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <Card className="col-span-1 md:col-span-3 bg-gradient-to-r from-emerald-900 to-emerald-700 text-white border-none shadow-xl">
              <CardContent className="p-8 flex items-center justify-between">
                <div>
                  <h3 className="text-lg opacity-80 font-medium mb-1">Welcome back,</h3>
                  <p className="text-3xl font-bold">{user.name}</p>
                </div>
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
                  <UserIcon className="w-8 h-8" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-yellow-100 text-yellow-600 rounded-xl"><Coins className="w-6 h-6"/></div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Eco-Credits Earned</p>
                    <p className="text-3xl font-bold text-foreground">{totalCredits}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-sky-100 text-sky-600 rounded-xl"><Leaf className="w-6 h-6"/></div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">CO₂ Prevented</p>
                    <p className="text-3xl font-bold text-foreground">{carbonSaved} <span className="text-lg text-muted-foreground">kg</span></p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card shadow-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-purple-100 text-purple-600 rounded-xl"><Heart className="w-6 h-6"/></div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Items Recycled</p>
                    <p className="text-3xl font-bold text-foreground">{lastScanResult ? '1' : '0'}</p>
                  </div>
                </div>
              </CardContent>
            </Card>

          </div>
        </section>

      </main>
    </div>
  )
}

function Camera(props: any) {
  return <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}><path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/></svg>
}
