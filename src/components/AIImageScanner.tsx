import React, { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Camera, Image as ImageIcon, Loader2, UploadCloud, Recycle, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface ScanResult {
  detected_material: string
  confidence: number
  eco_credits: number
}

interface AIImageScannerProps {
  onScanComplete: (result: ScanResult) => void
}

export function AIImageScanner({ onScanComplete }: AIImageScannerProps) {
  const [isScanning, setIsScanning] = useState(false)
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)

  const fileInputRef = useRef<HTMLInputElement>(null)
  const cameraInputRef = useRef<HTMLInputElement>(null)

  const runClassification = async () => {
    if (!selectedFile) return

    setIsScanning(true)
    setError(null)
    
    try {
      const formData = new FormData()
      formData.append('image', selectedFile)

      const response = await fetch('http://localhost:5000/api/scan', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const errData = await response.json()
        throw new Error(errData.error || "Failed context")
      }

      const data: ScanResult = await response.json()
      
      // Artificial delay for UI smoothness
      setTimeout(() => {
        setIsScanning(false)
        onScanComplete(data)
      }, 1000)

    } catch (err: any) {
      console.error("Classification error:", err)
      setError(err.message || "Failed to analyze image. Please try a clearer picture.")
      setIsScanning(false)
    }
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError("Please upload a valid image file.")
        return
      }
      setSelectedFile(file)
      const reader = new FileReader()
      reader.onload = (event) => {
        setSelectedImage(event.target?.result as string)
        setError(null)
      }
      reader.readAsDataURL(file)
    }
  }

  return (
    <div className="w-full bg-card border border-border rounded-3xl shadow-xl overflow-hidden relative">
      <div className="p-6 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl">
              <Recycle className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            EcoLens AI Scanner
          </h2>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl text-red-600 dark:text-red-400 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p className="leading-relaxed font-medium">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          
          {/* Image Area */}
          <div className="relative w-full aspect-square md:aspect-[4/3] bg-muted/30 rounded-2xl border-2 border-dashed border-border flex flex-col items-center justify-center overflow-hidden transition-all group">
            
            {selectedImage ? (
              <>
                <img 
                  src={selectedImage} 
                  alt="Scrap item" 
                  className={`w-full h-full object-cover transition-all ${isScanning ? 'blur-sm scale-105' : ''}`}
                />
                
                {/* Scanning Overlay Animation */}
                <AnimatePresence>
                  {isScanning && (
                    <motion.div 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="absolute inset-0 bg-emerald-900/20 z-10"
                    >
                      <motion.div 
                        className="w-full h-1 bg-emerald-400 shadow-[0_0_15px_rgba(52,211,153,1)]"
                        animate={{ y: ['0%', '400%', '0%'] }}
                        transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-background/80 backdrop-blur-md px-5 py-3 rounded-full font-bold text-sm text-emerald-600 dark:text-emerald-400 flex items-center gap-2 shadow-lg">
                          <Loader2 className="w-5 h-5 animate-spin" /> Analyzing structure via YOLOv8...
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {!isScanning && (
                  <div className="absolute top-3 right-3 flex gap-2">
                     <Button size="sm" variant="secondary" className="h-9 px-4 rounded-full bg-background/80 backdrop-blur-sm shadow-sm font-semibold hover:bg-background" onClick={() => { setSelectedImage(null); setSelectedFile(null) }}>
                       Retake
                     </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center p-6 flex flex-col items-center">
                <UploadCloud className="w-16 h-16 text-emerald-600/50 mb-4 group-hover:text-emerald-500 transition-colors" />
                <p className="text-lg font-bold text-foreground mb-2">Upload packaging or e-waste</p>
                <p className="text-sm text-muted-foreground max-w-[250px]">Our AI backend will identify the material and calculate its Eco-Credits instantly.</p>
                
                <div className="flex flex-col sm:flex-row gap-3 mt-8 w-full max-w-xs">
                    <Button variant="outline" className="flex-1 rounded-xl h-12 bg-background font-semibold" onClick={() => fileInputRef.current?.click()}>
                      <ImageIcon className="w-5 h-5 mr-2 text-emerald-600" /> Gallery
                    </Button>
                    <Button variant="outline" className="flex-1 rounded-xl h-12 bg-background font-semibold" onClick={() => cameraInputRef.current?.click()}>
                      <Camera className="w-5 h-5 mr-2 text-emerald-600" /> Camera
                    </Button>
                </div>
              </div>
            )}
            
            <input 
              type="file" 
              accept="image/*" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={handleImageUpload}
            />
            <input 
              type="file" 
              accept="image/*" 
              capture="environment"
              className="hidden" 
              ref={cameraInputRef} 
              onChange={handleImageUpload}
            />
          </div>

          <div className="flex flex-col justify-center space-y-6">
            <div className="space-y-4">
              <h3 className="text-xl font-bold">How it works</h3>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex gap-3"><span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center font-bold text-xs">1</span> Point your camera clearly at the recyclable item.</li>
                <li className="flex gap-3"><span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center font-bold text-xs">2</span> Ensure good lighting and a plain background if possible.</li>
                <li className="flex gap-3"><span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 flex items-center justify-center font-bold text-xs">3</span> Tap "Identify Material" to run the YOLOv8 model.</li>
              </ul>
            </div>

            <Button 
              className="w-full h-14 rounded-xl text-lg font-bold shadow-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-all" 
              disabled={!selectedImage || isScanning}
              onClick={runClassification}
            >
              {isScanning ? 'Processing...' : 'Identify Material'}
            </Button>
          </div>

        </div>
      </div>
    </div>
  )
}
