import React, { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Recycle } from "lucide-react"

import cardboardBoxImg from "@/assets/cardboard_box_packaging.png"
import kraftMailerImg from "@/assets/kraft_paper_mailer.png"
import polyMailerImg from "@/assets/plastic_poly_mailer.png"
import bubbleWrapImg from "@/assets/bubble_wrap_packaging.png"

import { Button } from "@/components/ui/button"

export interface PackagingItem {
  id: string
  name: string
  image: string
  shortInfo: string
  usage: string
  isRecyclable: boolean
  recyclingMethod: string
}

const packagingItems: PackagingItem[] = [
  {
    id: "cardboard-boxes",
    name: "Cardboard Shipping Boxes",
    image: cardboardBoxImg,
    shortInfo: "Sturdy boxes used for the majority of medium to large e-commerce deliveries.",
    usage: "Commonly used for shipping electronics, appliances, and bulk orders securely.",
    isRecyclable: true,
    recyclingMethod: "Flatten the box completely. Remove any excessive plastic tape or labels if possible, and place it in the designated dry/paper recycling bin."
  },
  {
    id: "paper-mailers",
    name: "Paper Mailers",
    image: kraftMailerImg,
    shortInfo: "Lightweight, flexible envelopes made entirely of paper.",
    usage: "Ideal for shipping clothing, documents, and non-fragile accessories.",
    isRecyclable: true,
    recyclingMethod: "Fully recyclable in standard paper or cardboard streams. Ensure it doesn't have a hidden plastic bubble lining."
  },
  {
    id: "poly-mailers",
    name: "Plastic Poly Mailers",
    image: polyMailerImg,
    shortInfo: "Flexible plastic courier bags used for non-fragile shipments.",
    usage: "Ideal for shipping clothing, soft goods, and non-breakable items.",
    isRecyclable: false,
    recyclingMethod: "Only recyclable through specialized recycling streams. Do not mix with normal household paper recycling."
  },
  {
    id: "bubble-wrap",
    name: "Plastic Bubble Wrap",
    image: bubbleWrapImg,
    shortInfo: "Plastic sheets with air-filled pockets for high impact protection.",
    usage: "Used for highly fragile items like glassware and ceramics.",
    isRecyclable: false,
    recyclingMethod: "Often non-recyclable in standard curbside bins. Must be dropped off at specialized soft-plastic collection points."
  }
]

export function PackagingSlider() {
  const [activeIndex, setActiveIndex] = useState(0)

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % packagingItems.length)
  }

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + packagingItems.length) % packagingItems.length)
  }

  useEffect(() => {
    const interval = setInterval(() => {
      handleNext()
    }, 6000)
    return () => clearInterval(interval)
  }, [activeIndex])

  const activeItem = packagingItems[activeIndex]

  return (
    <section className="w-full py-20 bg-background text-foreground pb-32">
      <div className="container px-4 md:px-6 mx-auto max-w-6xl">
        
        <div className="mb-12 text-center md:text-left space-y-4">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight">
            Know Your Packaging Waste
          </h2>
          <p className="text-muted-foreground md:text-lg max-w-2xl">
            Not all e-commerce packaging is created equal. Learn what goes where and how to maximize your Eco-Credits by segregating properly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Column: Animated Stacked Images */}
          <div className="relative h-[400px] w-full flex items-center justify-center pt-10">
            <AnimatePresence mode="popLayout">
              {packagingItems.map((item, index) => {
                const isActive = index === activeIndex
                const isPrev = index === (activeIndex - 1 + packagingItems.length) % packagingItems.length
                const isNext = index === (activeIndex + 1) % packagingItems.length

                if (!isActive && !isPrev && !isNext) return null

                let zIndex = 0
                let scale = 0.8
                let yOffset = 0
                let rotate = 0
                let opacity = 0

                if (isActive) {
                  zIndex = 30
                  scale = 1
                  yOffset = 0
                  rotate = 0
                  opacity = 1
                } else if (isNext) {
                  zIndex = 20
                  scale = 0.9
                  yOffset = 30
                  rotate = 6
                  opacity = 0.6
                } else if (isPrev) {
                  zIndex = 10
                  scale = 0.9
                  yOffset = -30
                  rotate = -6
                  opacity = 0.6
                }

                return (
                  <motion.div
                    key={item.id}
                    className="absolute inset-0 m-auto w-64 h-80 md:w-80 md:h-[22rem] rounded-2xl overflow-hidden shadow-2xl border-4 border-background"
                    initial={{ opacity: 0, scale: 0.8, y: 50 }}
                    animate={{
                      opacity,
                      scale,
                      y: yOffset,
                      rotate,
                      zIndex,
                    }}
                    transition={{
                      duration: 0.6,
                      ease: "easeInOut",
                    }}
                    style={{
                      transformOrigin: "center center",
                    }}
                  >
                    <div className="w-full h-full relative p-2 bg-card rounded-2xl shadow-inner border border-border/50">
                      {isActive ? (
                         <motion.img 
                          src={item.image} 
                          alt={item.name} 
                          className="w-full h-full object-cover rounded-xl"
                          animate={{ y: [0, -5, 0] }}
                          transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                         />
                      ) : (
                        <div className="w-full h-full relative rounded-xl overflow-hidden bg-muted">
                           <img src={item.image} alt={item.name} className="w-full h-full object-cover grayscale opacity-40 blur-[2px]"/>
                           <div className="absolute inset-0 bg-background/20 backdrop-blur-[1px]"></div>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </div>

          {/* Right Column: Information & Controls */}
          <div className="flex flex-col space-y-8 justify-center min-h-[350px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="text-3xl font-bold flex items-center gap-3">
                    {activeItem.name}
                    {activeItem.isRecyclable ? (
                       <span className="bg-emerald-100 text-emerald-800 text-xs px-3 py-1 rounded-full font-medium dark:bg-emerald-900/40 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center gap-1">
                         <Recycle className="w-3 h-3"/> Recyclable
                       </span>
                    ) : (
                       <span className="bg-red-100 text-red-800 text-xs px-3 py-1 rounded-full font-medium dark:bg-red-900/40 dark:text-red-400 border border-red-200 dark:border-red-800">
                         Hard to Recycle
                       </span>
                    )}
                  </h3>
                  <p className="text-lg text-emerald-600 dark:text-emerald-400 font-medium mt-1">
                    {activeItem.shortInfo}
                  </p>
                </div>

                <div className="space-y-4 text-muted-foreground leading-relaxed text-sm md:text-base bg-muted/50 p-6 rounded-xl border border-border">
                  <div>
                    <strong className="text-foreground block mb-1 hover:text-emerald-500 transition-colors">Where it's used:</strong> 
                    {activeItem.usage}
                  </div>
                  <div>
                    <strong className="text-foreground block mb-1 hover:text-emerald-500 transition-colors">Recycling Method:</strong> 
                    {activeItem.recyclingMethod}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Navigation Controls */}
            <div className="flex items-center gap-4 mt-8 pt-4 border-t border-border">
              <Button variant="outline" size="icon" onClick={handlePrev} className="rounded-full shadow-sm hover:shadow-md transition-shadow">
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button variant="outline" size="icon" onClick={handleNext} className="rounded-full shadow-sm hover:shadow-md transition-shadow">
                <ChevronRight className="w-5 h-5" />
              </Button>
              <div className="ml-auto text-sm text-muted-foreground font-medium">
                0{activeIndex + 1} / 0{packagingItems.length}
              </div>
            </div>

          </div>
        </div>
      </div>
    </section>
  )
}
