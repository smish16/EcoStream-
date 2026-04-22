import React, { createContext, useContext, useEffect, useState } from "react"
import { db, type User, type PickupRequest } from "@/lib/db"

type Theme = "dark" | "light" | "system"

interface AppContextState {
  theme: Theme
  setTheme: (theme: Theme) => void
  currentUser: User | null
  setCurrentUser: (user: User | null) => void
  ecoCredits: number
  setEcoCredits: (credits: number | ((prev: number) => number)) => void
  pickupRequests: PickupRequest[]
  fetchPickupRequests: () => Promise<void>
}

const initialState: AppContextState = {
  theme: "system",
  setTheme: () => null,
  currentUser: null,
  setCurrentUser: () => null,
  ecoCredits: 0,
  setEcoCredits: () => null,
  pickupRequests: [],
  fetchPickupRequests: async () => {},
}

const AppContext = createContext<AppContextState>(initialState)

export function AppContextProvider({
  children,
  defaultTheme = "system",
  storageKey = "ecostream-ui-theme",
}: {
  children: React.ReactNode
  defaultTheme?: Theme
  storageKey?: string
}) {
  const [theme, setThemeState] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  )
  const [currentUser, setCurrentUser] = useState<User | null>(() => db.getCurrentUser())
  const [ecoCredits, setEcoCredits] = useState<number>(0)
  const [pickupRequests, setPickupRequests] = useState<PickupRequest[]>([])

  // Theme effect
  useEffect(() => {
    const root = window.document.documentElement
    root.classList.remove("light", "dark")
    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"
      root.classList.add(systemTheme)
      return
    }
    root.classList.add(theme)
  }, [theme])

  const setTheme = (newTheme: Theme) => {
    localStorage.setItem(storageKey, newTheme)
    setThemeState(newTheme)
  }

  // Dashboard Data / real-time mock
  // We periodically fetch pickup requests to simulate real-time pulling for dealer dashboard
  const fetchPickupRequests = async () => {
    try {
       const res = await fetch('http://localhost:5000/api/dealer/requests')
       if (res.ok) {
          const data = await res.json()
          setPickupRequests(data.requests || [])
       }
    } catch(e) {
       console.error("Failed to fetch pickup requests", e)
       // Fallback to local db if backend is down
       setPickupRequests(db.getRequests())
    }
  }

  // When user is resident, fetch their dashboard to sync EcoCredits
  useEffect(() => {
    if (currentUser && currentUser.role === 'user') {
      const fetchDashboardStats = async () => {
        try {
           const res = await fetch('http://localhost:5000/api/user/dashboard')
           if (res.ok) {
              const data = await res.json()
              setEcoCredits(data.totalCredits || 0)
           }
        } catch(e) {
           console.error("Failed to fetch dashboard stats", e)
        }
      }
      fetchDashboardStats()
    }
  }, [currentUser])

  // Real-Time Polling for Dealer
  useEffect(() => {
    if (currentUser?.email === 'admin@exam.com' || currentUser?.partnerType === 'premium') {
      fetchPickupRequests() // initial
      const intervalId = setInterval(fetchPickupRequests, 5000) // Poll every 5s
      return () => clearInterval(intervalId)
    }
  }, [currentUser])

  const value = {
    theme,
    setTheme,
    currentUser,
    setCurrentUser,
    ecoCredits,
    setEcoCredits,
    pickupRequests,
    fetchPickupRequests
  }

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  )
}

export const useAppContext = () => {
  const context = useContext(AppContext)
  if (context === undefined) throw new Error("useAppContext must be used within an AppContextProvider")
  return context
}
