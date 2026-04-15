import React, { useState } from "react"
import { Navbar } from "@/components/sections/navbar"
import { motion, AnimatePresence } from "framer-motion"
import { Truck, Navigation } from "lucide-react"
import { db } from "@/lib/db"

export function ScrapPartnerAuth({ onNavigate }: { onNavigate: (view: 'home' | 'auth' | 'scrap-dashboard' | 'user-journey' | 'about' | 'scrap-partner-auth' | 'lightweight-portal' | 'back') => void }) {
  const [isLogin, setIsLogin] = useState(false)
  const [usePremium, setUsePremium] = useState(false)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (email === "admin@exam.com" && password === "admin123") {
      db.login(email, 'partner', 'premium')
      onNavigate('scrap-dashboard')
    } else {
      if (usePremium) {
         db.login(email, 'partner', 'premium')
         onNavigate('scrap-dashboard')
      } else {
         db.login(email, 'partner', 'standard')
         onNavigate('lightweight-portal')
      }
    }
  }

  return (
    <>
      <Navbar onNavigate={onNavigate} />
      <main className="flex min-h-screen flex-col items-center justify-center w-full bg-background selection:bg-emerald-500/30">
        <div className="w-full max-w-[1200px] mx-auto px-4 py-16 flex flex-col lg:flex-row items-center justify-center gap-12 lg:gap-20">
          
          {/* Conceptual Side */}
          <div className="flex-1 max-w-lg text-center lg:text-left space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 font-semibold text-sm mb-2">
              <Truck className="w-4 h-4" /> Logistics Network
            </div>
            <h1 className="text-4xl lg:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
              Fuel your recycling operations with <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-green-500">smart routing</span>.
            </h1>
            <p className="text-lg text-muted-foreground leading-relaxed">
              Join EcoStream as an NGO, Local Shop, or Recycling Company. Manage pickups, verify weights, and integrate via our premium navigation service.
            </p>
          </div>

          {/* Form Side */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="w-full max-w-md bg-card border border-border rounded-3xl shadow-xl overflow-hidden relative"
          >
            <div className="p-8">
              <div className="flex bg-muted p-1 rounded-xl mb-8">
                <button 
                  onClick={() => setIsLogin(false)}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${!isLogin ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Register
                </button>
                <button 
                  onClick={() => setIsLogin(true)}
                  className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all ${isLogin ? 'bg-background shadow-sm text-foreground' : 'text-muted-foreground hover:text-foreground'}`}
                >
                  Login
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <AnimatePresence mode="popLayout">
                  {!isLogin && (
                    <motion.div 
                      key="register-fields"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-5"
                    >
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Organization Name</label>
                        <input required type="text" placeholder="Green Earth NGO" className="w-full h-11 px-4 rounded-xl border border-input bg-background focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all" />
                      </div>
                      
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Organization Type</label>
                        <select className="w-full h-11 px-4 rounded-xl border border-input bg-background focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all appearance-none">
                          <option>Registered Company</option>
                          <option>NGO</option>
                          <option>Local Scrap Shop</option>
                        </select>
                      </div>

                      <div className="space-y-3 pt-4 border-t border-border">
                        <h3 className="text-sm font-bold flex items-center gap-2"><Navigation className="w-4 h-4 text-emerald-600"/> Routing Preference</h3>
                        <p className="text-xs text-muted-foreground leading-relaxed">Choose how you want to manage pickups assigned to your organization.</p>
                        
                        <div className="space-y-2">
                          <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${!usePremium ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10' : 'border-border'}`}>
                            <input type="radio" name="routing" checked={!usePremium} onChange={() => setUsePremium(false)} className="mt-1 flex-shrink-0 text-emerald-600 focus:ring-emerald-500" />
                            <div>
                              <span className="block text-sm font-bold">Host on our own portal</span>
                              <span className="block text-xs text-muted-foreground mt-0.5">We will manage our routes. API access provided.</span>
                            </div>
                          </label>

                          <label className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${usePremium ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-900/10' : 'border-border'}`}>
                            <input type="radio" name="routing" checked={usePremium} onChange={() => setUsePremium(true)} className="mt-1 flex-shrink-0 text-emerald-600 focus:ring-emerald-500" />
                            <div>
                              <span className="block text-sm font-bold flex items-center justify-between">
                                Use EcoStream Routing
                                <span className="bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-400 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full">Premium</span>
                              </span>
                              <span className="block text-xs text-muted-foreground mt-0.5">₹19 per delivery. Built-in maps navigation & optimized paths.</span>
                            </div>
                          </label>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="space-y-2 pt-2">
                  <label className="text-sm font-medium">Email Address</label>
                  <input required type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="partner@example.com" className="w-full h-11 px-4 rounded-xl border border-input bg-background focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all" />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-medium">Password</label>
                  <input required type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" className="w-full h-11 px-4 rounded-xl border border-input bg-background focus:ring-2 focus:ring-emerald-500/50 outline-none transition-all" />
                </div>

                <button 
                  type="submit"
                  className="w-full mt-6 h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  {isLogin ? 'Login to Dashboard' : 'Complete Registration'}
                </button>
              </form>
            </div>
            
            <div className="px-8 py-4 bg-muted/40 text-center border-t border-border">
              <p className="text-xs text-muted-foreground">
                By registering, you agree to our Logistics Terms & Service Level Agreement.
              </p>
            </div>
          </motion.div>
        </div>
      </main>
    </>
  )
}
