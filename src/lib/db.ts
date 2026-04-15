export interface User {
  id: string
  email: string
  role: 'user' | 'partner' | 'ngo'
  name: string
  phone?: string
  organization?: string
  partnerType?: 'standard' | 'premium'
}

export interface PickupRequest {
  id: string
  userId: string
  userName: string
  userPhone: string
  address: string
  scrapType: string
  approxWeight: string
  status: 'pending' | 'assigned' | 'completed'
  assignedDriverId?: string
  createdAt: string
  isNgoDonation: boolean
}

export interface Driver {
  id: string
  partnerId: string
  name: string
  phone: string
  status: 'active' | 'inactive'
}

// Initial mock data
const MOCK_REQUESTS: PickupRequest[] = [
  {
    id: "req_1",
    userId: "user_1",
    userName: "Rahul Sharma",
    userPhone: "+91 9876543210",
    address: "B-402, Green Valley Apts, Mira Road East",
    scrapType: "Mixed Paper & Cardboard",
    approxWeight: "15 kg",
    status: "pending",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    isNgoDonation: false
  },
  {
    id: "req_2",
    userId: "user_2",
    userName: "Neha Gupta",
    userPhone: "+91 8765432109",
    address: "Villa 12, Silver Springs, Mira Bhayandar Road",
    scrapType: "Electronics (E-Waste)",
    approxWeight: "5 kg",
    status: "completed",
    assignedDriverId: "drv_1",
    createdAt: new Date(Date.now() - 172800000).toISOString(),
    isNgoDonation: true
  },
  {
    id: "req_3",
    userId: "user_3",
    userName: "Amit Patel",
    userPhone: "+91 7654321098",
    address: "Shop 4, Main Market, Bhayandar West",
    scrapType: "Plastic Packaging",
    approxWeight: "25 kg",
    status: "pending",
    createdAt: new Date().toISOString(),
    isNgoDonation: false
  }
]

const MOCK_DRIVERS: Driver[] = [
  { id: "drv_1", partnerId: "partner_premium_1", name: "Suresh Kumar", phone: "+91 9123456780", status: "active" },
  { id: "drv_2", partnerId: "partner_premium_1", name: "Ramesh Singh", phone: "+91 9234567801", status: "active" }
]

// Super basic mock DB abstraction
export const db = {
  getRequests: (): PickupRequest[] => {
    const data = localStorage.getItem('ecostream_requests')
    if (!data) {
      localStorage.setItem('ecostream_requests', JSON.stringify(MOCK_REQUESTS))
      return MOCK_REQUESTS
    }
    return JSON.parse(data)
  },

  getDrivers: (partnerId: string): Driver[] => {
    const data = localStorage.getItem('ecostream_drivers')
    let drivers: Driver[] = MOCK_DRIVERS
    
    if (data) {
      drivers = JSON.parse(data)
    } else {
      localStorage.setItem('ecostream_drivers', JSON.stringify(MOCK_DRIVERS))
    }
    
    return drivers.filter(d => d.partnerId === partnerId)
  },

  updateRequestStatus: (requestId: string, status: PickupRequest['status'], driverId?: string) => {
    const requests = db.getRequests()
    const updated = requests.map(req => {
      if (req.id === requestId) {
        return { ...req, status, ...(driverId && { assignedDriverId: driverId }) }
      }
      return req
    })
    localStorage.setItem('ecostream_requests', JSON.stringify(updated))
  },

  addDriver: (partnerId: string, name: string, phone: string) => {
    const drivers = localStorage.getItem('ecostream_drivers')
    const allDrivers: Driver[] = drivers ? JSON.parse(drivers) : MOCK_DRIVERS
    
    const newDriver: Driver = {
      id: `drv_${Date.now()}`,
      partnerId,
      name,
      phone,
      status: 'active'
    }
    
    allDrivers.push(newDriver)
    localStorage.setItem('ecostream_drivers', JSON.stringify(allDrivers))
    return newDriver
  },

  login: (email: string, role: string, partnerType?: 'standard' | 'premium'): User => {
    // Determine partnerType by email for the demo
    const type = email === 'admin@exam.com' ? 'premium' : partnerType || 'standard'
    
    const user: User = {
      id: `user_${Date.now()}`,
      email,
      role: role as 'user' | 'partner' | 'ngo',
      name: email === 'admin@exam.com' ? 'EcoStream Admin' : email.split('@')[0],
      partnerType: type,
      organization: email === 'admin@exam.com' ? 'EcoStream Admin Corporation' : 'EcoStream Partner'
    }
    localStorage.setItem('ecostream_current_user', JSON.stringify(user))
    return user
  },

  getCurrentUser: (): User | null => {
    const data = localStorage.getItem('ecostream_current_user')
    if (!data) return null
    return JSON.parse(data)
  },

  logout: () => {
    localStorage.removeItem('ecostream_current_user')
  }
}
