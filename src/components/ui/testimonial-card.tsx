import React from "react"
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/components/ui/avatar"

export interface TestimonialProps {
  name: string
  role: string
  text: string
  avatarUrl?: string
}

export function TestimonialCard({ name, role, text, avatarUrl }: TestimonialProps) {
  return (
    <div className="relative w-80 max-w-full flex-none overflow-hidden rounded-2xl border bg-card/40 p-6 text-card-foreground shadow-sm backdrop-blur-sm transition-all hover:bg-card/60 hover:shadow-md cursor-pointer border-border">
      <div className="flex flex-row items-center gap-4">
        <Avatar className="h-12 w-12 border border-border">
          <AvatarImage src={avatarUrl} alt={name} />
          <AvatarFallback className="bg-primary/10 text-primary font-semibold">
            {name.charAt(0)}{name.split(" ")[1]?.[0]}
          </AvatarFallback>
        </Avatar>
        <div className="flex flex-col">
          <p className="text-sm font-semibold leading-none">{name}</p>
          <p className="text-xs text-muted-foreground mt-1">{role}</p>
        </div>
      </div>
      <blockquote className="mt-4 text-sm text-foreground/80 leading-relaxed">
        &quot;{text}&quot;
      </blockquote>
    </div>
  )
}
