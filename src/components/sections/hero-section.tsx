import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowRight, Leaf } from "lucide-react"
import { Button } from "@/components/ui/button"

const words = [
  "Reliable",
  "Simple",
  "Efficient"
]

export function HeroSection({ onNavigate }: { onNavigate: (view: 'auth' | 'about' | 'back') => void }) {
  const [index, setIndex] = useState(0)

  useEffect(() => {
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % words.length)
    }, 2000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className="w-full py-24 md:py-32 lg:py-40 bg-background flex flex-col items-center justify-center text-center px-4 overflow-hidden">
      <div className="container px-4 md:px-6 max-w-5xl mx-auto space-y-8 relative z-10">
        
        {/* Floating Background Elements */}
        <div className="absolute inset-0 z-[-1] pointer-events-none overflow-hidden">
          {/* Floating Leaves/Plastic/Recyclables */}
          <motion.div 
            animate={{ y: [0, -30, 0], x: [0, 20, 0], rotate: [0, 45, 0] }} 
            transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-[10%] left-[15%] opacity-30 text-emerald-600 scale-125"
          >
            <Leaf className="w-12 h-12"/>
          </motion.div>
          
          <motion.div 
            animate={{ y: [0, 40, 0], x: [0, -20, 0], rotate: [0, -60, 0] }} 
            transition={{ duration: 9, repeat: Infinity, ease: "easeInOut", delay: 1 }}
            className="absolute top-[30%] right-[12%] opacity-30 text-emerald-700 scale-150"
          >
            {/* Box Icon representing recyclable cardboard */}
            <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
          </motion.div>

          <motion.div 
            animate={{ y: [0, -25, 0], x: [0, 15, 0], rotate: [0, 30, 0] }} 
            transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute bottom-[20%] left-[20%] opacity-20 text-emerald-500 scale-110"
          >
            {/* Battery/E-waste Icon */}
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="6" y="6" width="12" height="12" rx="2" ry="2"></rect><line x1="2" y1="9" x2="6" y2="9"></line><line x1="2" y1="15" x2="6" y2="15"></line><line x1="22" y1="9" x2="18" y2="9"></line><line x1="22" y1="15" x2="18" y2="15"></line></svg>
          </motion.div>

          {/* Merge into recycling loop effect roughly behind header */}
          <motion.div 
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-15 pointer-events-none flex items-center justify-center w-[500px] h-[500px] rounded-full border-[30px] border-dashed border-emerald-500/40"
            initial={{ rotate: 0, scale: 0.8 }}
            animate={{ 
              rotate: 360,
              scale: [0.8, 1, 0.8]
            }} 
            transition={{ 
              rotate: { duration: 30, repeat: Infinity, ease: "linear" },
              scale: { duration: 10, repeat: Infinity, ease: "easeInOut" }
            }}
          />
        </div>

        {/* Animated Headline */}
        <div className="space-y-4">
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight text-foreground flex flex-col md:flex-row items-center justify-center gap-3">
            <span>Recycling Made</span>
            <div className="relative h-[1.2em] w-[200px] md:w-[280px] overflow-hidden flex items-center justify-center md:justify-start">
              <AnimatePresence mode="popLayout">
                <motion.span
                  key={words[index]}
                  initial={{ y: 50, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -50, opacity: 0 }}
                  transition={{ 
                    type: "spring", 
                    stiffness: 300, 
                    damping: 30,
                    mass: 1
                  }}
                  className="absolute text-primary bg-clip-text text-transparent bg-gradient-to-r from-green-500 to-emerald-700 dark:from-green-400 dark:to-emerald-500"
                >
                  {words[index]}.
                </motion.span>
              </AnimatePresence>
            </div>
          </h1>
          <p className="mx-auto max-w-[700px] text-muted-foreground md:text-xl lg:text-2xl mt-6 leading-relaxed bg-background/50 backdrop-blur-sm rounded-2xl p-4">
            EcoStream is the modern platform connecting communities with streamlined recycling logistics. Turn packaging waste into rewards while tracking your environmental impact.
          </p>
        </div>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
          <Button size="lg" className="h-12 px-8 text-base font-medium rounded-full w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white gap-2" onClick={() => onNavigate('auth')}>
            Start Contributing <ArrowRight className="w-4 h-4" />
          </Button>
          <Button size="lg" variant="outline" className="h-12 px-8 text-base font-medium rounded-full w-full sm:w-auto gap-2" onClick={() => onNavigate('about')}>
            <Leaf className="w-4 h-4 text-green-600" /> Learn How It Works
          </Button>
        </div>

      </div>
    </section>
  )
}
