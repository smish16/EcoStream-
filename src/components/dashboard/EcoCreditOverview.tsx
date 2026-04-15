import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Leaf, Recycle, Clock, ArrowRight, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface DashboardStats {
  totalCredits: number
  totalMaterials: number
  monthlyRecycled: number
  recentHistory: Array<{
    Detected_Material: string
    Recyclability_Status: string
    Credits_Awarded: number
    Upload_Date: string
  }>
}

export function EcoCreditOverview({ onTabChange }: { onTabChange: (tab: any) => void }) {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch stats from backend
    fetch('http://localhost:5000/api/user/dashboard')
      .then((res) => res.json())
      .then((data) => {
        if (!data.error) {
           setStats(data)
        }
      })
      .catch((err) => console.error("Failed to fetch dashboard stats", err))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center p-8">Loading your eco stats...</div>

  // Fallback defaults if API fails or empty
  const s = stats || {
      totalCredits: 0,
       totalMaterials: 0,
       monthlyRecycled: 0,
       recentHistory: []
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center justify-between">
         <div>
            <h2 className="text-3xl font-bold tracking-tight">Welcome Back!</h2>
            <p className="text-muted-foreground mt-1">Here is your personal sustainability progress.</p>
         </div>
         <Button 
            className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
            onClick={() => onTabChange('upload')}
         >
            <Zap className="w-4 h-4" />
            Upload Packaging
         </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {/* Total Credits */}
        <Card className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border-emerald-500/20 shadow-sm relative overflow-hidden">
          <div className="absolute -right-6 -top-6 text-emerald-500/10 rotate-12">
            <Leaf size={120} />
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="text-sm font-medium">Total Eco Credits</CardTitle>
            <Leaf className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="text-4xl font-bold text-emerald-700 dark:text-emerald-400">{s.totalCredits}</div>
            <p className="text-xs text-muted-foreground mt-1 text-emerald-600/70">
              Lifetime earned points
            </p>
          </CardContent>
        </Card>

        {/* Total Materials Recycled */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Materials Recycled</CardTitle>
            <Recycle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{s.totalMaterials}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Items successfully processed
            </p>
          </CardContent>
        </Card>

        {/* Monthly Activity */}
        <Card className="shadow-sm">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Activity</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{s.monthlyRecycled}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Items scanned this month
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Upload History */}
      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Recent History</CardTitle>
          <CardDescription>Your latest sustainability actions and credits earned.</CardDescription>
        </CardHeader>
        <CardContent>
          {s.recentHistory.length === 0 ? (
             <div className="text-center py-12 bg-muted/20 border border-dashed rounded-lg">
                <Recycle className="w-12 h-12 mx-auto text-muted-foreground/30 mb-3" />
                <h3 className="text-lg font-medium text-muted-foreground">No recent uploads</h3>
                <p className="text-sm text-muted-foreground">Upload your first packaging image to start earning credits!</p>
                <Button variant="outline" className="mt-4" onClick={() => onTabChange('upload')}>
                   Get Started <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
             </div>
          ) : (
            <div className="space-y-4">
              {s.recentHistory.map((item, i) => (
                <div key={i} className="flex items-center justify-between p-4 border rounded-lg bg-card hover:bg-accent/50 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
                       <Leaf className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    </div>
                    <div>
                      <h4 className="font-semibold">{item.Detected_Material}</h4>
                      <p className="text-sm text-muted-foreground">
                         {item.Recyclability_Status} • {new Date(item.Upload_Date).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                     <span className="inline-flex items-center font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-full text-sm">
                        +{item.Credits_Awarded} pts
                     </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
