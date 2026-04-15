import React from "react"
import { Navbar } from "@/components/sections/navbar"
import { motion } from "framer-motion"

export function AboutPage({ onNavigate }: { onNavigate: (view: 'home' | 'auth' | 'scrap-dashboard' | 'about' | 'scrap-partner-auth') => void }) {
  return (
    <>
      <Navbar onNavigate={onNavigate} />
      <main className="flex min-h-screen flex-col items-center justify-start pt-32 w-full bg-background selection:bg-emerald-500/30">
        <div className="container px-4 md:px-6 max-w-5xl mx-auto space-y-8 text-center">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground"
          >
            How <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-green-500">EcoStream</span> Works
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed"
          >
            We connect residents generating packaging waste with verified Scrap Partners through an intelligent, tech-driven platform. Everything is tracked, rewarded, and digitized.
          </motion.p>

          <div className="grid md:grid-cols-3 gap-8 mt-16 pt-8 max-w-4xl mx-auto text-left">
            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl flex items-center justify-center text-xl font-bold mb-4">1</div>
              <h3 className="text-xl font-bold mb-2">Scan & Verify</h3>
              <p className="text-muted-foreground">Scan your cardboard or plastic packaging using our AI tool to determine weight and recyclability.</p>
            </div>
            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl flex items-center justify-center text-xl font-bold mb-4">2</div>
              <h3 className="text-xl font-bold mb-2">Smart Match</h3>
              <p className="text-muted-foreground">Our routing engine matches your pickup request with the nearest available Scrap Partner for zero delays.</p>
            </div>
            <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
              <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-xl flex items-center justify-center text-xl font-bold mb-4">3</div>
              <h3 className="text-xl font-bold mb-2">Earn & Track</h3>
              <p className="text-muted-foreground">Once verified via OTP, you earn Eco-Credits instantly to spend in the marketplace.</p>
            </div>
          </div>
        </div>
      </main>
    </>
  )
}
