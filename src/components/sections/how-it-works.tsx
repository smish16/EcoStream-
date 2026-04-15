import React from "react"
import { motion } from "framer-motion"
import { Scan, Link2, Truck } from "lucide-react"

const steps = [
  {
    icon: <Scan className="w-8 h-8"/>,
    title: "1. Identify Your Scrap",
    description: "Use our AI tool or select from a list to easily identify and itemize your recyclable waste."
  },
  {
    icon: <Link2 className="w-8 h-8"/>,
    title: "2. Connect with Partners",
    description: "Our system intelligently connects your pickup request with nearby certified recycling partners or NGOs."
  },
  {
    icon: <Truck className="w-8 h-8"/>,
    title: "3. Responsible Collection",
    description: "Scrap is collected from your doorstep and seamlessly redirected into sustainable recycling channels."
  }
]

export function HowItWorks() {
  return (
    <section className="w-full py-24 bg-muted/30 px-4 overflow-hidden">
      <div className="container md:max-w-6xl mx-auto space-y-16">
        
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
            How EcoStream Works
          </h2>
          <p className="text-muted-foreground md:text-xl">
            A seamless journey from waste identification to sustainable recycling.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 relative">
          
          {/* Connecting Line for MD+ Screens */}
          <div className="hidden md:block absolute top-[40px] left-[15%] right-[15%] h-[2px] bg-border z-0">
             <div className="h-full bg-emerald-500 w-full animate-pulse opacity-50"></div>
          </div>

          {steps.map((step, index) => (
            <motion.div 
              key={index}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ delay: index * 0.2, duration: 0.5 }}
              className="relative z-10 flex flex-col items-center text-center space-y-6"
            >
              <div className="w-20 h-20 rounded-full bg-background border-4 border-emerald-100 dark:border-emerald-900 shadow-xl flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                {step.icon}
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-emerald-600 to-teal-800 dark:from-emerald-400 dark:to-teal-600">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-[280px] mx-auto">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  )
}
