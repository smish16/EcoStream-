import React from "react"
import { motion } from "framer-motion"
import { Building2, Navigation, ArrowRight, ShieldCheck, Download } from "lucide-react"
import { Button } from "@/components/ui/button"

export function PartnerSection({ onNavigate }: { onNavigate: (view: 'scrap-partner-auth') => void }) {
  return (
    <section className="w-full py-24 bg-background px-4">
      <div className="container md:max-w-6xl mx-auto space-y-16">
        
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
            Join the EcoStream Network
          </h2>
          <p className="text-muted-foreground md:text-xl">
            Choose the partnership model that best fits your recycling business operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
          
          {/* Card 1: Standard / Self-Host */}
          <motion.div 
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col bg-card border border-border rounded-3xl p-8 shadow-sm hover:shadow-lg transition-shadow relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
              <Building2 className="w-32 h-32"/>
            </div>
            <div className="space-y-6 relative z-10 flex-1">
              <div className="w-14 h-14 rounded-2xl bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center text-amber-600 dark:text-amber-400">
                <Download className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-2xl font-bold">Host on Your Own Portal</h3>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  Use EcoStream as a lead-generation platform. Receive pickup requests from users but manage your own tracking and logistics offline independently.
                </p>
              </div>
              <ul className="space-y-3 text-sm font-medium">
                <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-500"/> View customer contact & location</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-500"/> Get scrap type and approx weight</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-500"/> Export request data (CSV/API)</li>
                <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-emerald-500"/> Manage logistics independently</li>
              </ul>
            </div>
            <div className="pt-8 relative z-10 mt-auto border-t border-border/50">
              <Button onClick={() => onNavigate('scrap-partner-auth')} variant="outline" className="w-full h-12 rounded-xl text-base group-hover:bg-amber-50 dark:group-hover:bg-amber-950/30 group-hover:text-amber-700 dark:group-hover:text-amber-400">
                Register as Standard Partner
              </Button>
            </div>
          </motion.div>

          {/* Card 2: Premium Routing */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-col bg-gradient-to-br from-emerald-900 to-green-950 rounded-3xl p-8 shadow-xl relative overflow-hidden group border border-emerald-800 text-white"
          >
             <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
              <Navigation className="w-32 h-32"/>
            </div>
            <div className="space-y-6 relative z-10 flex-1">
              <div className="w-14 h-14 rounded-2xl bg-emerald-500 flex items-center justify-center text-white shadow-lg shadow-emerald-500/30">
                <Navigation className="w-7 h-7" />
              </div>
              <div>
                <h3 className="text-2xl font-bold flex items-center gap-3">
                  EcoStream Routing <span className="text-[10px] bg-emerald-500 px-2 py-1 rounded-full uppercase tracking-widest font-bold">Premium</span>
                </h3>
                <p className="text-emerald-100/70 mt-2 text-sm leading-relaxed">
                  Gain access to our smart routing system and full operational dashboard to manage drivers and optimize pickup paths.
                </p>
                <div className="mt-3 font-bold text-xl text-emerald-300">
                  ₹19 <span className="text-sm font-medium text-emerald-100/50">per delivery</span>
                </div>
              </div>
              <ul className="space-y-3 text-sm font-medium text-emerald-50">
                <li className="flex items-center gap-2"><ArrowRight className="w-4 h-4 text-emerald-400"/> Full driver management panel</li>
                <li className="flex items-center gap-2"><ArrowRight className="w-4 h-4 text-emerald-400"/> Order assignment & tracking</li>
                <li className="flex items-center gap-2"><ArrowRight className="w-4 h-4 text-emerald-400"/> Google Maps route optimization</li>
                <li className="flex items-center gap-2"><ArrowRight className="w-4 h-4 text-emerald-400"/> Sustainability impact calculation</li>
              </ul>
            </div>
            <div className="pt-8 relative z-10 mt-auto border-t border-emerald-800/50">
              <Button onClick={() => onNavigate('scrap-partner-auth')} className="w-full h-12 rounded-xl text-base bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold shadow-lg shadow-emerald-500/20">
                Start Premium Trial
              </Button>
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  )
}
