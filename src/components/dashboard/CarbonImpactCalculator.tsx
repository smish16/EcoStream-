import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Cloud, TreePine, Trash2, LineChart, Globe } from 'lucide-react'

interface ImpactData {
  co2_saved_kg: number
  waste_diverted_kg: number
  trees_equivalent: number
}

export function CarbonImpactCalculator() {
  const [data, setData] = useState<ImpactData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://localhost:5000/api/user/impact')
      .then(res => res.json())
      .then(res => {
         if (!res.error) {
            setData(res)
         }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center p-8">Calculating your environmental impact...</div>

  const impact = data || {
     co2_saved_kg: 0,
     waste_diverted_kg: 0,
     trees_equivalent: 0
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col md:flex-row gap-6 items-center md:items-start justify-between">
         <div className="text-center md:text-left">
            <h2 className="text-3xl font-bold tracking-tight">Environmental Impact</h2>
            <p className="text-muted-foreground mt-1 max-w-xl">
               Every piece of packaging recycled makes a difference. Here is your personal contribution to a greener planet.
            </p>
         </div>
         <div className="hidden md:flex items-center justify-center p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl border border-emerald-100 dark:border-emerald-800">
            <Globe className="w-12 h-12 text-emerald-600 dark:text-emerald-500 animate-[spin_10s_linear_infinite]" />
         </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
         {/* CO2 Emissions */}
         <Card className="shadow-sm border-transparent hover:border-blue-200 dark:hover:border-blue-800 transition-colors bg-gradient-to-br from-blue-50/50 to-indigo-50/50 dark:from-blue-950/20 dark:to-indigo-950/20 group">
            <CardHeader className="pb-2">
               <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Cloud className="w-5 h-5 text-blue-600 dark:text-blue-400" />
               </div>
               <CardTitle className="text-lg">CO₂ Saved</CardTitle>
               <CardDescription>From reduced manufacturing</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-blue-700 dark:text-blue-400">{impact.co2_saved_kg}</span>
                  <span className="text-sm font-semibold text-blue-600/70 dark:text-blue-400/70">kg</span>
               </div>
            </CardContent>
         </Card>

         {/* Waste Diverted */}
         <Card className="shadow-sm border-transparent hover:border-amber-200 dark:hover:border-amber-800 transition-colors bg-gradient-to-br from-amber-50/50 to-orange-50/50 dark:from-amber-950/20 dark:to-orange-950/20 group">
            <CardHeader className="pb-2">
               <div className="w-10 h-10 rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <Trash2 className="w-5 h-5 text-amber-600 dark:text-amber-400" />
               </div>
               <CardTitle className="text-lg">Waste Diverted</CardTitle>
               <CardDescription>Kept out of landfills</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-amber-700 dark:text-amber-400">{impact.waste_diverted_kg}</span>
                  <span className="text-sm font-semibold text-amber-600/70 dark:text-amber-400/70">kg</span>
               </div>
            </CardContent>
         </Card>

         {/* Trees Equivalent */}
         <Card className="shadow-sm border-transparent hover:border-emerald-200 dark:hover:border-emerald-800 transition-colors bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20 group">
            <CardHeader className="pb-2">
               <div className="w-10 h-10 rounded-lg bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
                  <TreePine className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
               </div>
               <CardTitle className="text-lg">Trees Equivalent</CardTitle>
               <CardDescription>Environmental benefit metric</CardDescription>
            </CardHeader>
            <CardContent>
               <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black text-emerald-700 dark:text-emerald-400">{impact.trees_equivalent}</span>
                  <span className="text-sm font-semibold text-emerald-600/70 dark:text-emerald-400/70">trees</span>
               </div>
            </CardContent>
         </Card>
      </div>

      <Card className="shadow-sm">
         <CardHeader>
            <CardTitle className="flex items-center gap-2">
               <LineChart className="w-5 h-5 text-muted-foreground" />
               Impact Visualization
            </CardTitle>
            <CardDescription>How the calculator works</CardDescription>
         </CardHeader>
         <CardContent>
            <div className="prose dark:prose-invert max-w-none">
               <p className="text-sm mt-0 text-muted-foreground">
                  The Carbon Impact Calculator estimates environmental benefits based on your total earned Eco Credits. As you successfully classify and recycle materials using the AI Scanner, your credits multiply into real-world statistics:
               </p>
               <ul className="text-sm text-muted-foreground mt-4 space-y-2">
                  <li><strong>CO₂ Emissions Saved:</strong> Estimated at 0.5kg of CO₂ prevented per credit due to removing the need for virgin material production.</li>
                  <li><strong>Waste Diverted:</strong> Estimated at 0.2kg of physical waste kept out of local landfills and oceans per credit.</li>
                  <li><strong>Trees Equivalent:</strong> Every 100 credits equates to the carbon-absorption power of 1 mature tree over a year.</li>
               </ul>
            </div>
         </CardContent>
      </Card>
    </div>
  )
}
