"use client"

import * as React from "react"
import { cn } from "@/lib/utils"

const BG_IMAGES = [
  "/bg/bg-1.jpg",
  "/bg/bg-2.jpg",
  "/bg/bg-3.jpg",
  "/bg/bg-4.jpg",
  "/bg/bg-5.jpg",
]

const ROTATE_MS = 5000

export function RotatingBackground() {
  const [activeIndex, setActiveIndex] = React.useState(0)

  React.useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % BG_IMAGES.length)
    }, ROTATE_MS)

    return () => window.clearInterval(timer)
  }, [])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060911]"
    >
      {BG_IMAGES.map((src, index) => (
        <div
          key={src}
          className={cn(
            "absolute inset-0 bg-cover bg-center bg-no-repeat transition-all duration-1000 ease-out",
            index === activeIndex
              ? "scale-105 opacity-65"
              : "scale-100 opacity-0"
          )}
          style={{ backgroundImage: `url(${src})` }}
        />
      ))}
      <div className="absolute inset-0 bg-gradient-to-b from-[#060911]/65 via-[#060911]/35 to-[#060911]/75" />
    </div>
  )
}
