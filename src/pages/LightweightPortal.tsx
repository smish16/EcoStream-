import React, { useState } from 'react'
import { ArrowLeft, Download, FileText, Search, User, Phone, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { db, type PickupRequest } from '@/lib/db'

export function LightweightPortal({ onNavigate }: { onNavigate: (view: 'home' | 'auth' | 'scrap-dashboard' | 'user-journey' | 'about' | 'scrap-partner-auth' | 'lightweight-portal' | 'back') => void }) {
  const [requests, setRequests] = useState<PickupRequest[]>(() => db.getRequests())
  const [searchTerm, setSearchTerm] = useState('')

  const filtered = requests.filter(r => 
    r.userName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.address.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleExport = () => {
    // Fake CSV export
    const csvContent = "data:text/csv;charset=utf-8," 
      + "ID,Date,Customer,Contact,Location,Scrap Type,Weight,Status\n"
      + requests.map(e => `${e.id},${new Date(e.createdAt).toLocaleDateString()},${e.userName},${e.userPhone},"${e.address}","${e.scrapType}",${e.approxWeight},${e.status}`).join("\n")
    
    const encodedUri = encodeURI(csvContent)
    const link = document.createElement("a")
    link.setAttribute("href", encodedUri)
    link.setAttribute("download", "ecostream_pickups.csv")
    document.body.appendChild(link)
    link.click()
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => onNavigate('back')} className="rounded-full">
            <ArrowLeft className="w-5 h-5"/>
          </Button>
          <div>
            <h1 className="font-bold text-lg leading-tight">EcoStream Provider</h1>
            <p className="text-xs text-muted-foreground font-medium">Standard License Mode</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={handleExport} className="hidden sm:flex items-center gap-2 border-emerald-200 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-400 dark:hover:bg-emerald-950/50">
            <Download className="w-4 h-4"/> Export CSV
          </Button>
          <div className="w-10 h-10 rounded-full bg-emerald-100 dark:bg-emerald-900 border-2 border-emerald-500 overflow-hidden cursor-pointer flex items-center justify-center text-emerald-700 dark:text-emerald-300 font-bold" onClick={() => onNavigate('scrap-partner-auth')} title="Logout">
            VP
          </div>
        </div>
      </header>

      <main className="flex-1 p-4 md:p-8 max-w-6xl mx-auto w-full flex flex-col gap-6 pt-8">
        
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Active Pickup Requests</h2>
            <p className="text-muted-foreground text-sm mt-1">Manage leads generated through the EcoStream platform.</p>
            <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-lg text-sm flex items-start gap-2 max-w-2xl">
              <span className="font-bold shrink-0">Overview:</span> You actively host and manage daily operations on your own internal portal. This dashboard provides secure data insights from EcoStream collections assigned to your facility.
            </div>
          </div>
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <input 
              type="text" 
              placeholder="Search ID, Name, Area..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full md:w-80 pl-9 h-10 rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            />
          </div>
        </div>

        <div className="bg-card border border-border shadow-sm rounded-xl overflow-hidden mt-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/50 border-b border-border">
                <tr>
                  <th className="px-6 py-4 font-semibold">Request Details</th>
                  <th className="px-6 py-4 font-semibold">Customer Info</th>
                  <th className="px-6 py-4 font-semibold hidden md:table-cell">Scrap Profile</th>
                  <th className="px-6 py-4 font-semibold text-right">Status & Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filtered.map((req) => (
                  <tr key={req.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-mono font-medium text-emerald-600 dark:text-emerald-400">{req.id}</div>
                      <div className="text-xs text-muted-foreground mt-1">{new Date(req.createdAt).toLocaleDateString()}</div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2 font-semibold">
                        <User className="w-4 h-4 text-muted-foreground"/> {req.userName}
                      </div>
                      <div className="flex flex-col gap-1 mt-2 text-xs text-muted-foreground">
                        <span className="flex items-center gap-1"><Phone className="w-3 h-3"/> {req.userPhone}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/> {req.address.substring(0, 30)}...</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 hidden md:table-cell">
                      <div className="flex items-center gap-2">
                         <span className="px-2.5 py-1 rounded-md bg-secondary/10 border border-secondary/20 text-secondary-foreground text-xs font-medium">
                            {req.scrapType}
                         </span>
                      </div>
                      <div className="mt-2 text-xs font-medium text-muted-foreground flex items-center gap-1">
                        Approx: <strong className="text-foreground">{req.approxWeight}</strong>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide inline-block ${
                        req.status === 'pending' ? 'bg-amber-100 text-amber-800 border border-amber-200 dark:bg-amber-500/20 dark:border-amber-500/30 dark:text-amber-400' :
                        req.status === 'assigned' ? 'bg-blue-100 text-blue-800 border border-blue-200 dark:bg-blue-500/20 dark:border-blue-500/30 dark:text-blue-400' :
                        'bg-neutral-100 text-neutral-800 border border-neutral-200 dark:bg-neutral-800 dark:text-neutral-300'
                      }`}>
                        {req.status}
                      </span>
                    </td>
                  </tr>
                ))}
                
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                      <FileText className="w-12 h-12 mx-auto mb-3 opacity-20" />
                      No pickup requests found matching your search.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      </main>
      
    </div>
  )
}
