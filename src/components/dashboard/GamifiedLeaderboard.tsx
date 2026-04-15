import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Trophy, Medal, Crown, Star } from 'lucide-react'

interface LeaderboardUser {
   User_ID: number
   Name: string
   Total_Eco_Credits: number
}

interface LeaderboardData {
   leaderboard: LeaderboardUser[]
   user_rank: number
}

export function GamifiedLeaderboard() {
  const [data, setData] = useState<LeaderboardData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('http://localhost:5000/api/user/leaderboard')
      .then(res => res.json())
      .then(res => {
         if (!res.error) {
            setData(res)
         }
      })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-center p-8">Loading leaderboard...</div>

  const leaderboard = data?.leaderboard || []
  const userRank = data?.user_rank || 'Unranked'

  const getRankIcon = (index: number) => {
     if (index === 0) return <Crown className="w-5 h-5 text-yellow-500" />
     if (index === 1) return <Medal className="w-5 h-5 text-zinc-400" />
     if (index === 2) return <Medal className="w-5 h-5 text-amber-600" />
     return <span className="text-muted-foreground font-bold text-sm w-5 text-center">{index + 1}</span>
  }

  const getBadgeColor = (index: number) => {
     if (index === 0) return 'bg-yellow-500/10 border-yellow-500/20 text-yellow-700 dark:text-yellow-400 font-bold'
     if (index === 1) return 'bg-zinc-500/10 border-zinc-500/20 font-bold'
     if (index === 2) return 'bg-amber-600/10 border-amber-600/20 text-amber-700 dark:text-amber-500 font-bold'
     return 'bg-card border'
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-8">
         <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-br from-yellow-400 to-amber-600 shadow-xl mb-4 group hover:scale-105 transition-transform cursor-pointer">
            <Trophy className="w-10 h-10 text-white drop-shadow-md group-hover:rotate-12 transition-transform" />
         </div>
         <h2 className="text-3xl font-bold tracking-tight">Eco Champions</h2>
         <p className="text-muted-foreground mt-2 max-w-lg mx-auto">
            See how your sustainability efforts stack up against the community. Climb the ranks by recycling more!
         </p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
         {/* User Status Card */}
         <div className="md:col-span-1 space-y-4">
            <Card className="shadow-sm border-emerald-500/20 bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/20 dark:to-teal-950/20">
               <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                     <Star className="w-5 h-5 text-emerald-500" />
                     Your Standing
                  </CardTitle>
               </CardHeader>
               <CardContent>
                  <div className="flex items-end gap-2 mb-1">
                     <span className="text-4xl font-black text-emerald-700 dark:text-emerald-400">#{userRank}</span>
                     <span className="text-sm font-medium text-muted-foreground mb-1">Overall</span>
                  </div>
                  <p className="text-sm text-emerald-600/80 dark:text-emerald-400/80">Keep uploading packaging to climb!</p>
               </CardContent>
            </Card>

            <Card className="shadow-sm">
               <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Achievement Badges</CardTitle>
                  <CardDescription>Earned by consistent recycling.</CardDescription>
               </CardHeader>
               <CardContent className="flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                     🌟 Eco Starter
                  </span>
                  {userRank !== 'Unranked' && (userRank as number) <= 10 && (
                     <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                        🦸‍♂️ Green Hero
                     </span>
                  )}
                  {userRank === 1 && (
                     <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300">
                        👑 Recycling Champion
                     </span>
                  )}
               </CardContent>
            </Card>
         </div>

         {/* Leaderboard Table */}
         <Card className="md:col-span-2 shadow-sm">
            <CardHeader className="border-b">
               <CardTitle>Top Recyclers</CardTitle>
               <CardDescription>The most sustainable users this month.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
               <div className="divide-y">
                  {leaderboard.length === 0 ? (
                     <div className="p-8 text-center text-muted-foreground">
                        No users ranked yet.
                     </div>
                  ) : (
                     leaderboard.map((user, index) => (
                        <div key={user.User_ID} className={`flex items-center justify-between p-4 transition-colors hover:bg-accent/50 ${index < 3 ? 'bg-muted/30' : ''}`}>
                           <div className="flex items-center gap-4">
                              <div className="w-8 flex justify-center">
                                 {getRankIcon(index)}
                              </div>
                              <div className="flex items-center gap-3">
                                 <div className={`w-10 h-10 rounded-full flex items-center justify-center border-2 ${getBadgeColor(index)}`}>
                                    <span className="text-sm">{user.Name.charAt(0).toUpperCase()}</span>
                                 </div>
                                 <div>
                                    <p className="font-semibold text-sm">{user.Name}</p>
                                    <p className="text-xs text-muted-foreground">User ID: {user.User_ID}</p>
                                 </div>
                              </div>
                           </div>
                           <div className="text-right">
                              <div className="inline-flex items-baseline gap-1 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1 rounded-full border border-emerald-100 dark:border-emerald-800/50">
                                 <span className="font-bold text-emerald-700 dark:text-emerald-400">{user.Total_Eco_Credits}</span>
                                 <span className="text-xs font-medium text-emerald-600/70">pts</span>
                              </div>
                           </div>
                        </div>
                     ))
                  )}
               </div>
            </CardContent>
         </Card>
      </div>
    </div>
  )
}
