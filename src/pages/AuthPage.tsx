import React, { useState } from 'react'
import { Navbar } from '@/components/sections/navbar'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Leaf, ArrowRight } from "lucide-react"

export function AuthPage({ onNavigate }: { onNavigate: (view: 'home' | 'auth' | 'scrap-dashboard' | 'user-journey' | 'about' | 'scrap-partner-auth' | 'lightweight-portal' | 'user-dashboard') => void }) {
  const [isLogin, setIsLogin] = useState(true)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Route to new AI Sustainability Dashboard after login
    onNavigate('user-dashboard')
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar onNavigate={onNavigate} />
      
      <main className="flex-1 flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-lg border-border relative overflow-hidden">
          
          {/* Subtle background decoration */}
          <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-primary/10 rounded-full blur-2xl pointer-events-none"></div>
          <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-32 h-32 bg-green-500/10 rounded-full blur-2xl pointer-events-none"></div>

          <CardHeader className="space-y-1 relative z-10 text-center pb-8 border-b border-border/40">
            <div className="mx-auto bg-primary/10 w-12 h-12 flex items-center justify-center rounded-xl mb-4">
              <Leaf className="w-6 h-6 text-emerald-600 dark:text-emerald-500" />
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight">
              {isLogin ? 'Welcome back' : 'Create an account'}
            </CardTitle>
            <CardDescription className="text-muted-foreground">
              {isLogin 
                ? 'Enter your details to access your EcoStream account' 
                : 'Join the reverse logistics movement today'}
            </CardDescription>
          </CardHeader>
          
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4 pt-6 relative z-10">
              {!isLogin && (
                <div className="space-y-2">
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="name">
                    Full Name
                  </label>
                  <Input id="name" placeholder="John Doe" required className="bg-background" />
                </div>
              )}
              
              <div className="space-y-2">
                <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="email">
                  Email
                </label>
                <Input id="email" type="email" placeholder="m@example.com" required className="bg-background"/>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70" htmlFor="password">
                    Password
                  </label>
                  {isLogin && (
                    <a href="#" className="text-sm text-emerald-600 dark:text-emerald-400 hover:underline">
                      Forgot password?
                    </a>
                  )}
                </div>
                <Input id="password" type="password" required className="bg-background"/>
              </div>
            </CardContent>
            
            <CardFooter className="flex flex-col gap-4 mt-2 pb-8 relative z-10">
              <Button type="submit" className="w-full h-11 bg-emerald-600 hover:bg-emerald-700 text-white font-medium text-base">
                {isLogin ? 'Sign In' : 'Create Account'} <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              
              <div className="text-sm text-center text-muted-foreground mt-4">
                {isLogin ? "Don't have an account? " : "Already have an account? "}
                <button 
                  type="button" 
                  onClick={() => setIsLogin(!isLogin)} 
                  className="text-emerald-600 dark:text-emerald-400 font-semibold hover:underline"
                >
                  {isLogin ? 'Sign up' : 'Sign in'}
                </button>
              </div>
            </CardFooter>
          </form>
        </Card>
      </main>
    </div>
  )
}
