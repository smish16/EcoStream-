import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Navbar } from "@/components/sections/navbar"
import { HeroSection } from "@/components/sections/hero-section"
import { TestimonialsMarquee } from "@/components/sections/testimonials-marquee"
import { PackagingSlider } from "@/components/sections/packaging-slider"
import { AboutEcoStream } from "@/components/sections/about-ecostream"
import { HowItWorks } from "@/components/sections/how-it-works"
import { PartnerSection } from "@/components/sections/partner-section"

export function LandingPage({ onNavigate }: { onNavigate: (view: 'home' | 'auth' | 'scrap-dashboard' | 'about' | 'scrap-partner-auth') => void }) {
  const [flickerIndex, setFlickerIndex] = useState(0)
  const flickerWords = [
    "Scan your Plastic.",
    "Track your Cardboard.",
    "Earn your Credits."
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setFlickerIndex((prev) => (prev + 1) % flickerWords.length)
    }, 2500)
    return () => clearInterval(interval)
  }, [flickerWords.length])

  return (
    <>
      <Navbar onNavigate={onNavigate} />
      <main className="flex min-h-screen flex-col items-center justify-start w-full bg-background overflow-x-hidden">
        <HeroSection onNavigate={onNavigate} />
        <AboutEcoStream />
        <HowItWorks />
        <PackagingSlider />
        <PartnerSection onNavigate={onNavigate} />
        <TestimonialsMarquee />

        {/* Ad Line & Flicker Section */}
        <section className="w-full py-24 bg-emerald-950 text-white flex flex-col items-center justify-center text-center px-4 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[url('https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?q=80&w=2000&auto=format&fit=crop')] bg-cover bg-center mix-blend-overlay"></div>
          <div className="container relative z-10 max-w-4xl mx-auto space-y-8">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight leading-tight drop-shadow-sm">
              Your Packaging box shouldn't outlive you.
              <br />
              <span className="text-emerald-400">Turn MBMC’s packaging waste into your digital wealth.</span>
            </h2>
            
            <div className="h-[2em] flex items-center justify-center overflow-hidden text-2xl md:text-4xl font-bold text-emerald-200 mt-8">
              <AnimatePresence mode="wait">
                <motion.span
                  key={flickerWords[flickerIndex]}
                  initial={{ y: 20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -20, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="block"
                >
                  {flickerWords[flickerIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </section>

      </main>
      <footer className="w-full py-8 border-t border-border flex flex-col items-center justify-center bg-muted/20">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} EcoStream Reverse Logistics. All rights reserved.
        </p>
      </footer>
    </>
  )
}
