import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Navigation, Package, CheckCircle2, ArrowLeft,
  LayoutDashboard, Truck, Users, MapPin, BarChart3, 
  LogOut, Plus, Trash2, User, Globe
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { db, type Driver, type User as DBUser, type PickupRequest } from '@/lib/db'
import { useAppContext } from '@/context/AppContext'

type Tab = 'impact' | 'orders' | 'drivers' | 'routing' | 'profile'

export function ScrapDealerDashboard({ onNavigate }: { onNavigate: (view: 'home' | 'auth' | 'scrap-dashboard' | 'user-journey' | 'scrap-partner-auth' | 'lightweight-portal' | 'back') => void }) {
  const [activeTab, setActiveTab] = useState<Tab>('impact')
  const [currentUser, setCurrentUser] = useState<DBUser | null>(null)
  
  const { pickupRequests, fetchPickupRequests } = useAppContext()
  // Data States
  const [drivers, setDrivers] = useState<Driver[]>([])

  const [newDriverName, setNewDriverName] = useState('')
  const [newDriverPhone, setNewDriverPhone] = useState('')

  useEffect(() => {
    const user = db.getCurrentUser()
    setCurrentUser(user)
    
    // Redirect if somehow they bypassed (though handled in Auth)
    if (user?.partnerType !== 'premium' && user?.email !== 'admin@exam.com') {
      onNavigate('lightweight-portal')
      return
    }

    if (user) {
       setDrivers(db.getDrivers(user.id))
    }
  }, [onNavigate])

  const handleAddDriver = (e: React.FormEvent) => {
    e.preventDefault()
    if (!currentUser || !newDriverName || !newDriverPhone) return
    db.addDriver(currentUser.id, newDriverName, newDriverPhone)
    setDrivers(db.getDrivers(currentUser.id))
    setNewDriverName('')
    setNewDriverPhone('')
  }

  const handleRemoveDriver = (driverId: string) => {
    if (!currentUser) return
    const updatedDrivers = drivers.filter(d => d.id !== driverId)
    localStorage.setItem('ecostream_drivers', JSON.stringify(updatedDrivers))
    setDrivers(db.getDrivers(currentUser.id))
  }

  const handleAssignDriver = async (requestId: string, driverId: string) => {
    try {
       const resp = await fetch(`http://localhost:5000/api/dealer/assign`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({ request_id: requestId, driver_id: driverId })
       });
       if(resp.ok) {
          fetchPickupRequests() // Refresh the context list
       }
    } catch(e) {
       console.error("Failed to assign driver", e)
    }
  }

  const handleLogout = () => {
    db.logout()
    onNavigate('scrap-partner-auth')
  }

  if (!currentUser) return null

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-50 flex flex-col font-sans selection:bg-emerald-500/30">
      
      {/* Header */}
      <header className="sticky top-0 z-50 bg-neutral-900 border-b border-neutral-800 px-4 py-3 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => onNavigate('back')} className="text-neutral-400 hover:text-white hover:bg-neutral-800 rounded-full">
            <ArrowLeft className="w-5 h-5"/>
          </Button>
          <div>
            <h1 className="font-bold text-lg leading-tight flex items-center gap-2">
              Smart Logistics <span className="text-[9px] bg-emerald-500 text-emerald-950 px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">Premium</span>
            </h1>
            <p className="text-xs text-emerald-500 font-medium tracking-wide">ECOSTREAM ROUTING SYSTEM</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-bold">{currentUser.organization}</div>
            <div className="text-xs text-neutral-400">{currentUser.name}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-900 border-2 border-emerald-500 flex items-center justify-center text-emerald-400 font-bold">
            {currentUser.name.charAt(0).toUpperCase()}
          </div>
        </div>
      </header>

      {/* Tabs Layout */}
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden max-w-7xl mx-auto w-full">
        
        {/* Sidebar Navigation */}
        <nav className="w-full md:w-64 bg-neutral-900/50 border-r border-neutral-800 flex flex-row md:flex-col overflow-x-auto md:overflow-y-auto shrink-0 hide-scrollbar">
          <div className="p-4 flex flex-row md:flex-col gap-2 min-w-max md:min-w-0 w-full">
            <TabButton active={activeTab === 'impact'} onClick={() => setActiveTab('impact')} icon={<BarChart3 />} label="Sustainability Impact" />
            <TabButton active={activeTab === 'orders'} onClick={() => setActiveTab('orders')} icon={<Package />} label="Order Assignment" />
            <TabButton active={activeTab === 'drivers'} onClick={() => setActiveTab('drivers')} icon={<Users />} label="Driver Management" />
            <TabButton active={activeTab === 'routing'} onClick={() => setActiveTab('routing')} icon={<Navigation />} label="Smart Routing Map" />
            <div className="hidden md:block my-4 h-px bg-neutral-800 w-full"></div>
            <TabButton active={activeTab === 'profile'} onClick={() => setActiveTab('profile')} icon={<User />} label="Account Profile" />
          </div>
        </nav>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-neutral-950">
          <AnimatePresence mode="wait">
            
            {/* 1. Sustainability Impact Tab */}
            {activeTab === 'impact' && (
              <motion.div key="impact" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div>
                  <h2 className="text-2xl font-bold">Sustainability Impact metrics</h2>
                  <p className="text-neutral-400 text-sm mt-1">Real-time analytical aggregation of your fleet's environmental contributions.</p>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <MetricCard title="Eco-Credits Generated" value="14,520" trend="+12% this week" icon={<LeafIcon />} color="text-emerald-400" bg="bg-emerald-500/10" border="border-emerald-500/20" />
                  <MetricCard title="Waste Diverted (kg)" value="4,120" trend="+8% this week" icon={<Package />} color="text-blue-400" bg="bg-blue-500/10" border="border-blue-500/20" />
                  <MetricCard title="CO₂ Emission Reduced (kg)" value="2,340" trend="+15% this week" icon={<Globe />} color="text-teal-400" bg="bg-teal-500/10" border="border-teal-500/20" />
                </div>
                
                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 h-80 flex flex-col items-center justify-center">
                   {/* CSS placeholder chart */}
                   <div className="w-full h-full flex items-end gap-2 px-4 pt-4 border-b border-neutral-800 pb-2">
                      {[40, 70, 45, 90, 65, 85, 120].map((h, i) => (
                         <div key={i} className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/40 border border-emerald-500/30 rounded-t-sm transition-all relative group" style={{ height: `${(h/120)*100}%` }}>
                            <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-neutral-800 text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                              {h} tons
                            </div>
                         </div>
                      ))}
                   </div>
                   <div className="w-full flex justify-between text-xs text-neutral-500 font-medium px-4 pt-2">
                     <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
                   </div>
                </div>
              </motion.div>
            )}

            {/* 2. Order Assignment Tab */}
            {activeTab === 'orders' && (
              <motion.div key="orders" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                 <div>
                  <h2 className="text-2xl font-bold">Order Assignment & Tracking</h2>
                  <p className="text-neutral-400 text-sm mt-1">Assign active requests to your drivers and track their completion status.</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-xl">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-neutral-400 uppercase bg-neutral-800/50 border-b border-neutral-800">
                      <tr>
                        <th className="px-6 py-4">Pickup ID</th>
                        <th className="px-6 py-4">Customer & Location</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Driver Assignment</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-800">
                      {pickupRequests.map((req) => (
                        <tr key={req.id} className="hover:bg-neutral-800/30 transition-colors">
                          <td className="px-6 py-4 font-mono text-emerald-400 font-medium">{req.id}</td>
                          <td className="px-6 py-4">
                            <div className="font-semibold">{req.userName}</div>
                            <div className="text-xs text-neutral-400 mt-1">{req.address.substring(0,30)}...</div>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wide inline-block ${
                              req.status === 'pending' ? 'bg-amber-500/20 border border-amber-500/30 text-amber-400' :
                              req.status === 'assigned' ? 'bg-blue-500/20 border border-blue-500/30 text-blue-400' :
                              'bg-neutral-800 border border-neutral-700 text-neutral-300'
                            }`}>
                              {req.status}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right">
                             {req.status === 'pending' ? (
                                <select 
                                  className="bg-neutral-950 border border-neutral-800 text-sm rounded-lg px-3 py-2 outline-none focus:border-emerald-500"
                                  onChange={(e) => {
                                     if(e.target.value) handleAssignDriver(req.id, e.target.value)
                                  }}
                                  defaultValue=""
                                >
                                  <option value="" disabled>Assign Driver...</option>
                                  {drivers.map(d => (
                                    <option key={d.id} value={d.id}>{d.name}</option>
                                  ))}
                                </select>
                             ) : (
                                <div className="flex items-center justify-end gap-2 text-neutral-300">
                                  <Truck className="w-4 h-4 text-emerald-500"/>
                                  {drivers.find(d => d.id === req.assignedDriverId)?.name || 'Unknown Driver'}
                                </div>
                             )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </motion.div>
            )}

            {/* 3. Driver Management Tab */}
            {activeTab === 'drivers' && (
              <motion.div key="drivers" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h2 className="text-2xl font-bold">Driver Management Panel</h2>
                    <p className="text-neutral-400 text-sm mt-1">Add, edit, or remove dispatch drivers affiliated with your company.</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Driver List */}
                  <div className="lg:col-span-2 space-y-4">
                    {drivers.map(driver => (
                      <div key={driver.id} className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 flex items-center justify-between">
                         <div className="flex items-center gap-4">
                           <div className="w-12 h-12 bg-neutral-800 rounded-full flex items-center justify-center">
                             <User className="w-6 h-6 text-neutral-400"/>
                           </div>
                           <div>
                             <h4 className="font-bold text-lg">{driver.name}</h4>
                             <p className="text-sm text-neutral-400">{driver.phone}</p>
                           </div>
                         </div>
                         <div className="flex items-center gap-4">
                            <div className="text-right hidden sm:block">
                               <div className="text-xs text-neutral-500 uppercase font-bold tracking-wider mb-1">Status</div>
                               <div className="flex items-center gap-2 text-sm font-semibold">
                                 <div className="w-2 h-2 rounded-full bg-emerald-500"></div> Active
                               </div>
                            </div>
                            <div className="w-px h-10 bg-neutral-800 hidden sm:block mx-1"></div>
                            <Button variant="ghost" size="icon" onClick={() => handleRemoveDriver(driver.id)} className="text-red-400 hover:text-red-300 hover:bg-red-950/30">
                              <Trash2 className="w-5 h-5"/>
                            </Button>
                         </div>
                      </div>
                    ))}
                    {drivers.length === 0 && (
                      <div className="text-center py-12 text-neutral-500 bg-neutral-900 border border-neutral-800 rounded-2xl">
                         No drivers found. Add one to start routing.
                      </div>
                    )}
                  </div>

                  {/* Add Driver Form */}
                  <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-6 h-fit">
                    <h3 className="font-bold text-lg mb-4 flex items-center gap-2"><Plus className="w-5 h-5 text-emerald-500"/> Register New Driver</h3>
                    <form onSubmit={handleAddDriver} className="space-y-4">
                      <div>
                        <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1.5 block">Full Name</label>
                        <input required type="text" value={newDriverName} onChange={e=>setNewDriverName(e.target.value)} placeholder="Ajay Verma" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl h-11 px-4 text-emerald-400 focus:border-emerald-500 outline-none placeholder:text-neutral-700" />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-neutral-400 uppercase tracking-widest mb-1.5 block">Contact Number</label>
                        <input required type="text" value={newDriverPhone} onChange={e=>setNewDriverPhone(e.target.value)} placeholder="+91 99999 88888" className="w-full bg-neutral-950 border border-neutral-800 rounded-xl h-11 px-4 text-emerald-400 focus:border-emerald-500 outline-none placeholder:text-neutral-700" />
                      </div>
                      <Button type="submit" className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-lg mt-2 font-bold">
                        Add Driver
                      </Button>
                    </form>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 4. Smart Routing Map Tab */}
            {activeTab === 'routing' && (
              <motion.div key="routing" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6 h-[calc(100vh-140px)] flex flex-col">
                <div>
                  <h2 className="text-2xl font-bold">Optimize Logistics Overview</h2>
                  <p className="text-neutral-400 text-sm mt-1">Live visual routing integrated directly via Google Maps protocols.</p>
                </div>
                
                <div className="flex-1 bg-neutral-900 rounded-2xl border border-neutral-800 overflow-hidden relative shadow-2xl flex flex-col md:flex-row">
                  {/* Active Routes Panel */}
                  <div className="w-full md:w-80 bg-neutral-900 border-b md:border-b-0 md:border-r border-neutral-800 p-4 overflow-y-auto shrink-0 z-10">
                     <h3 className="font-bold text-sm tracking-widest uppercase text-neutral-500 mb-4">Active Route Dispatch</h3>
                     <div className="space-y-3">
                       {pickupRequests.filter(r => r.status === 'assigned').map((req, idx) => (
                          <div key={req.id} className={`p-4 rounded-xl border ${idx === 0 ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-neutral-950 border-neutral-800'}`}>
                             <div className="flex justify-between items-start mb-2">
                               <div className="font-bold text-[15px]">{drivers.find(d => d.id === req.assignedDriverId)?.name}</div>
                               <div className="text-xs font-bold bg-neutral-800 px-2 py-0.5 rounded text-neutral-400">ETA 12 MIN</div>
                             </div>
                             <div className="flex items-start gap-2 mt-3 text-sm text-neutral-400">
                               <MapPin className={`w-4 h-4 shrink-0 mt-0.5 ${idx === 0 ? 'text-emerald-500' : ''}`}/>
                               <span className="leading-tight">{req.address}</span>
                             </div>
                          </div>
                       ))}
                       {pickupRequests.filter(r => r.status === 'assigned').length === 0 && (
                         <div className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 text-sm text-neutral-500 text-center">
                           No drivers currently dispatched.
                         </div>
                       )}
                     </div>
                  </div>
                  
                  {/* Google Map Mock iframe Placeholder */}
                  <div className="flex-1 relative bg-neutral-800 min-h-[300px]">
                    <iframe 
                      src="https://www.google.com/maps/embed?pb=!1m14!1m12!1m3!1d30147.283125203597!2d72.84687585!3d19.22729735!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin" 
                      width="100%" 
                      height="100%" 
                      style={{ border: 0, filter: 'invert(90%) hue-rotate(180deg) opacity(80%)' }} 
                      allowFullScreen 
                      loading="lazy" 
                      referrerPolicy="no-referrer-when-downgrade"
                      className="absolute inset-0"
                    ></iframe>
                    <div className="absolute top-4 right-4 bg-neutral-950/80 backdrop-blur border border-neutral-800 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-xl">
                      <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div> Live Tracking Enabled
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {/* 5. Profile & Settings Tab */}
            {activeTab === 'profile' && (
              <motion.div key="profile" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-6 max-w-2xl">
                <div>
                  <h2 className="text-2xl font-bold">Account Profile</h2>
                  <p className="text-neutral-400 text-sm mt-1">Manage your administrative credentials and subscription details.</p>
                </div>

                <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-8">
                  <div className="flex items-center gap-6 mb-8 pb-8 border-b border-neutral-800">
                    <div className="w-20 h-20 rounded-full bg-emerald-900 border-4 border-emerald-500 flex items-center justify-center text-3xl text-emerald-400 font-bold shadow-xl">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <h3 className="text-2xl font-bold">{currentUser.name}</h3>
                      <div className="inline-block mt-2 bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase border border-emerald-500/30">
                         Premium Plan Active
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <div className="text-neutral-400 font-medium">Company / Organization</div>
                      <div className="font-bold text-lg">{currentUser.organization}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-neutral-400 font-medium">Account Email</div>
                      <div className="font-mono text-neutral-300">{currentUser.email}</div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-neutral-400 font-medium">Subscription Cost</div>
                      <div className="font-bold text-emerald-400">₹19 / Delivery</div>
                    </div>
                  </div>

                  <div className="mt-10 pt-6 border-t border-neutral-800">
                    <Button onClick={handleLogout} variant="destructive" className="w-full sm:w-auto h-12 px-8 rounded-xl font-bold flex items-center gap-2">
                       <LogOut className="w-5 h-5"/> Secure Logout
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </main>

      </div>
    </div>
  )
}

// Subcomponents

function TabButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-3 px-4 py-3 md:py-3.5 rounded-xl text-sm font-semibold transition-all whitespace-nowrap md:whitespace-normal text-left ${
        active 
          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
          : 'text-neutral-400 hover:text-neutral-200 hover:bg-neutral-800 border border-transparent'
      }`}
    >
      <div className={`${active ? 'text-emerald-400' : 'text-neutral-500'}`}>
        {React.cloneElement(icon as React.ReactElement, { className: 'w-5 h-5' })}
      </div>
      <span className="hidden sm:inline">{label}</span>
    </button>
  )
}

function MetricCard({ title, value, trend, icon, color, bg, border }: { title: string, value: string, trend: string, icon: React.ReactNode, color: string, bg: string, border: string }) {
  return (
    <div className={`rounded-2xl p-5 border ${bg} ${border} relative overflow-hidden group`}>
       <div className={`absolute top-0 right-0 p-5 opacity-20 group-hover:opacity-40 transition-opacity ${color}`}>
         {React.cloneElement(icon as React.ReactElement, { className: 'w-16 h-16' })}
       </div>
       <h4 className="text-sm font-bold text-neutral-300 mb-2 relative z-10">{title}</h4>
       <div className={`text-4xl font-extrabold tracking-tight ${color} relative z-10`}>{value}</div>
       <div className="text-xs font-semibold text-neutral-400 mt-2 relative z-10">{trend}</div>
    </div>
  )
}

function LeafIcon() {
  return <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M11 20A7 7 0 0 1 14 6c3.5 0 6 2.5 6 6s-2.5 6-6 6a7 7 0 0 1-3-18"/></svg>
}
