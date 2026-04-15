import React from "react"
import { TestimonialCard } from "@/components/ui/testimonial-card"

const testimonials = [
  {
    name: "Aarav Sharma",
    role: "Resident, Mira Bhayandar",
    text: "EcoStream has completely changed how I manage daily household waste. It's so easy to scan my cardboard boxes and earn rewards from local NGOs. Highly recommend it!",
    avatarUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=150&auto=format&fit=crop"
  },
  {
    name: "Riya Desai",
    role: "Local Business Owner",
    text: "As a small shop owner, I generate a lot of packaging waste. The Smart Pickup dashboard allows dealers to come directly to my doorstep quickly. Very efficient!",
    avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop"
  },
  {
    name: "Vikram Singh",
    role: "Scrap Logistics Partner",
    text: "The mapping and routing features are a lifesaver. I spend less time searching for pickups and more time doing actual work. The digital weighing ensures fair trade.",
    avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop"
  },
  {
    name: "Pooja Patel",
    role: "Environmental Activist",
    text: "Tracking exactly how much plastic we divert from landfills is powerful. EcoStream adds that needed transparency to reverse logistics in our city.",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop"
  },
  {
    name: "Rohan Gupta",
    role: "Freelance Designer",
    text: "I used to just throw away my e-commerce delivery boxes. Now, I simply take a picture, and they are collected and recycled. The liquid UI is also beautifully designed!",
    avatarUrl: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=150&auto=format&fit=crop"
  }
]

export function TestimonialsMarquee() {
  return (
    <section className="w-full py-20 bg-muted/30 border-y border-border overflow-hidden">
      <div className="container px-4 md:px-6 mx-auto mb-10 text-center max-w-3xl">
        <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-foreground mb-4">
          Community Impact
        </h2>
        <p className="text-muted-foreground md:text-lg">
          See how residents, businesses, and logistics partners are using EcoStream to divert packaging waste and create a circular economy.
        </p>
      </div>

      <div className="relative flex w-full flex-col items-center justify-center overflow-hidden bg-transparent">
        <div className="group flex overflow-hidden p-2 gap-4 [mask-image:linear-gradient(to_right,transparent,white_20%,white_80%,transparent)]">
          <div className="flex shrink-0 gap-4 animate-marquee group-hover:[animation-play-state:paused]">
            {testimonials.map((testimonial, idx) => (
              <TestimonialCard 
                key={`first-${idx}`} 
                {...testimonial} 
              />
            ))}
          </div>
          <div className="flex shrink-0 gap-4 animate-marquee group-hover:[animation-play-state:paused]" aria-hidden="true">
            {testimonials.map((testimonial, idx) => (
              <TestimonialCard 
                key={`second-${idx}`} 
                {...testimonial} 
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
