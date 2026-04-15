import React, { useState, useRef } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Upload, X, CheckCircle, Leaf, Loader2, Sparkles, Image as ImageIcon } from 'lucide-react'

interface UploadResult {
  detected_material: string
  status: string
  credits_awarded: number
}

export function AIImageUploader() {
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const [result, setResult] = useState<UploadResult | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0]
      setFile(selectedFile)
      
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result as string)
      }
      reader.readAsDataURL(selectedFile)
      setResult(null)
    }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click()
  }

  const handleClear = () => {
    setFile(null)
    setPreview(null)
    setResult(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async () => {
    if (!file) return
    setIsUploading(true)

    const formData = new FormData()
    formData.append('image', file)

    try {
      const response = await fetch('http://localhost:5000/api/user/upload', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Upload failed')
      }

      const data = await response.json()
      setResult(data)
    } catch (error) {
      console.error('Error uploading image:', error)
      alert("Failed to analyze image. Ensure the backend is running.")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">AI Packaging Scanner</h2>
        <p className="text-muted-foreground mt-1">Upload an image of your packaging to earn Eco Credits.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="shadow-sm border-dashed border-2 border-emerald-500/30">
          <CardHeader>
            <CardTitle>Upload Image</CardTitle>
            <CardDescription>Supported classes: Cardboard, Paper Envelope, Plastic Mailer, Bubble Wrap, Thermocol, Tape</CardDescription>
          </CardHeader>
          <CardContent>
            <div 
              className={`relative flex flex-col items-center justify-center p-8 border-2 border-dashed rounded-xl transition-colors ${
                preview ? 'border-emerald-500/50 bg-emerald-50/50 dark:bg-emerald-900/10' : 'border-muted-foreground/25 hover:border-emerald-500/50 hover:bg-emerald-50 dark:hover:bg-emerald-900/10 cursor-pointer'
              }`}
              onClick={!preview ? handleUploadClick : undefined}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
              />
              
              {preview ? (
                <div className="relative w-full aspect-square md:aspect-video rounded-lg overflow-hidden group">
                  <img src={preview} alt="Upload preview" className="object-cover w-full h-full" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                     <Button variant="secondary" onClick={handleClear} className="gap-2">
                        <X className="w-4 h-4" /> Clear Image
                     </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                   <div className="w-16 h-16 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Upload className="w-8 h-8" />
                   </div>
                   <h3 className="font-semibold text-lg">Click to Upload</h3>
                   <p className="text-sm text-muted-foreground mt-1">JPEG, PNG up to 10MB</p>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter className="flex justify-between">
            {preview && (
               <Button variant="ghost" onClick={handleClear} disabled={isUploading}>
                  Cancel
               </Button>
            )}
            <Button 
               className="w-full bg-emerald-600 hover:bg-emerald-700 text-white gap-2 ml-auto" 
               disabled={!file || isUploading}
               onClick={handleSubmit}
            >
              {isUploading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</>
              ) : (
                <><Sparkles className="w-4 h-4" /> Scan Material</>
              )}
            </Button>
          </CardFooter>
        </Card>

        <Card className={`shadow-sm transition-all duration-500 ${result ? 'border-emerald-500 shadow-emerald-500/20 shadow-lg' : 'opacity-70 grayscale-[50%]'}`}>
          <CardHeader>
             <CardTitle className="flex items-center gap-2">
                <CheckCircle className={`w-5 h-5 ${result ? 'text-emerald-500' : 'text-muted-foreground'}`} />
                Analysis Result
             </CardTitle>
             <CardDescription>AI predictions and awarded credits</CardDescription>
          </CardHeader>
          <CardContent>
             {isUploading ? (
                 <div className="h-48 flex flex-col items-center justify-center space-y-4">
                    <Loader2 className="w-10 h-10 animate-spin text-emerald-600" />
                    <p className="text-sm text-muted-foreground animate-pulse">Running MobileNetV2 Inference...</p>
                 </div>
             ) : result ? (
                <div className="space-y-6 animate-in fade-in zoom-in-95 duration-500">
                    <div className="p-4 bg-emerald-50 dark:bg-emerald-900/20 rounded-xl border border-emerald-100 dark:border-emerald-800 flex items-start gap-4">
                       <div className="bg-emerald-100 dark:bg-emerald-800 p-3 rounded-lg">
                          <ImageIcon className="w-6 h-6 text-emerald-700 dark:text-emerald-400" />
                       </div>
                       <div>
                          <p className="text-sm text-emerald-800 dark:text-emerald-300 font-medium">Detected Material</p>
                          <h3 className="text-xl font-bold text-emerald-950 dark:text-emerald-100">{result.detected_material}</h3>
                       </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="border rounded-xl p-4">
                           <p className="text-sm text-muted-foreground">Recyclability</p>
                           <p className="font-semibold mt-1">{result.status}</p>
                        </div>
                        <div className="border border-emerald-200 dark:border-emerald-800 bg-emerald-50/50 dark:bg-emerald-900/10 rounded-xl p-4 flex flex-col items-center justify-center relative overflow-hidden group">
                           <div className="absolute opacity-10 scale-150 rotate-45 text-emerald-500 group-hover:scale-110 transition-transform duration-500"><Leaf size={100} /></div>
                           <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300 mb-1 z-10">Credits Awarded</p>
                           <div className="flex items-baseline gap-1 z-10">
                              <span className="text-4xl font-black text-emerald-600 dark:text-emerald-400">+{result.credits_awarded}</span>
                              <span className="text-sm font-bold text-emerald-600/70">pts</span>
                           </div>
                        </div>
                    </div>
                </div>
             ) : (
                <div className="h-48 flex flex-col items-center justify-center text-center px-4">
                   <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center mb-4">
                      <Sparkles className="w-6 h-6 text-muted-foreground" />
                   </div>
                   <p className="text-muted-foreground">Upload an image to see the AI classification and earned credits.</p>
                </div>
             )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
