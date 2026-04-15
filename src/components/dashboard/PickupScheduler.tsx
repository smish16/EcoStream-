import React, { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Truck, CheckCircle, CalendarDays, MapPin, Package } from 'lucide-react'

export function PickupScheduler() {
  const [materialType, setMaterialType] = useState('')
  const [pickupLocation, setPickupLocation] = useState('')
  const [pickupDate, setPickupDate] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const response = await fetch('http://localhost:5000/api/user/pickup_request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          material_type: materialType,
          pickup_location: pickupLocation,
          pickup_date: pickupDate
        })
      })

      if (!response.ok) throw new Error('Submission failed')
      setSuccess(true)
    } catch (error) {
       console.error("Error scheduling pickup", error)
       alert("Failed to schedule pickup. Ensure backend is running.")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (success) {
     return (
        <Card className="text-center py-12 border-emerald-500/30 bg-emerald-50 dark:bg-emerald-900/10 shadow-sm max-w-2xl mx-auto animate-in fade-in zoom-in duration-500">
           <CardContent>
              <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto mb-4" />
              <h3 className="text-2xl font-bold tracking-tight mb-2">Pickup Scheduled!</h3>
              <p className="text-muted-foreground mb-6">A scrap dealer will arrive at your location on the requested date to collect the materials.</p>
              <Button onClick={() => setSuccess(false)} variant="outline">Schedule Another</Button>
           </CardContent>
        </Card>
     )
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center">
        <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
           <Truck className="w-8 h-8" />
        </div>
        <h2 className="text-3xl font-bold tracking-tight">Schedule a Pickup</h2>
        <p className="text-muted-foreground mt-1">Ready to recycle? We'll come to you.</p>
      </div>

      <Card className="shadow-sm">
        <form onSubmit={handleSubmit}>
          <CardHeader>
            <CardTitle>Pickup Details</CardTitle>
            <CardDescription>Enter the information below so our scrap partners know what to collect.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                 <Package className="w-4 h-4 text-emerald-600" />
                 Material Type(s)
              </label>
              <Input 
                 placeholder="e.g. Cardboard boxes, 5kg of plastic" 
                 required 
                 value={materialType}
                 onChange={(e) => setMaterialType(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                 <MapPin className="w-4 h-4 text-blue-600" />
                 Pickup Address
              </label>
              <Input 
                 placeholder="Enter full address" 
                 required 
                 value={pickupLocation}
                 onChange={(e) => setPickupLocation(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                 <CalendarDays className="w-4 h-4 text-orange-600" />
                 Preferred Date
              </label>
              <Input 
                 type="date" 
                 required 
                 value={pickupDate}
                 onChange={(e) => setPickupDate(e.target.value)}
                 min={new Date().toISOString().split('T')[0]}
              />
            </div>

          </CardContent>
          <CardFooter>
            <Button 
               type="submit" 
               className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
               disabled={isSubmitting}
            >
              {isSubmitting ? 'Scheduling...' : 'Submit Request'}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  )
}
