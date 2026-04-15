import React from "react"

export function AboutEcoStream() {
  return (
    <section className="w-full py-24 bg-background px-4">
      <div className="container md:max-w-6xl mx-auto flex flex-col items-center text-center space-y-12">
        
        <div className="space-y-6 max-w-4xl">
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
            About <span className="text-primary">EcoStream</span>
          </h2>
          <div className="text-lg md:text-xl text-muted-foreground leading-relaxed space-y-4">
            <p>
              EcoStream is built on a simple idea — <strong className="text-foreground">recycling should be easy, accessible, and rewarding for everyone.</strong> Instead of letting recyclable materials end up in landfills, EcoStream connects people with local recycling partners who can collect and process them responsibly.
            </p>
            <p>
              Whether it’s old electronics, packaging waste, metal scraps, or everyday recyclables, EcoStream helps users identify, organize, and send their scrap to the right place without the confusion that usually comes with waste disposal.
            </p>
            <p>
              At the same time, EcoStream empowers scrap collectors, recycling companies, and NGOs by giving them a platform to manage pickups, connect with communities, and track the impact they are creating through recycling.
            </p>
            <p className="font-semibold text-emerald-700 dark:text-emerald-400">
              The goal is simple: turn everyday waste into a resource and make recycling part of everyday life. With EcoStream, what looks like scrap today can become a step toward a cleaner and more sustainable future.
            </p>
          </div>
        </div>

      </div>
    </section>
  )
}
