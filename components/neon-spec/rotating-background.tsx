"use client"

import * as React from "react"
import { fxLevel, onFxChange, type FxLevel } from "@/lib/fx"

const BG_IMAGES = [
  "/bg/bg-1.webp",
  "/bg/bg-2.webp",
  "/bg/bg-3.webp",
  "/bg/bg-4.webp",
  "/bg/bg-5.webp",
]

const ROTATE_MS = 5000

export function RotatingBackground() {
  const [activeIndex, setActiveIndex] = React.useState(0)
  const [readyFor, setReadyFor] = React.useState<number | null>(null)
  const currentFx = React.useSyncExternalStore(
    onFxChange,
    fxLevel,
    () => "full" as FxLevel
  )
  const moving = currentFx !== "off"
  const ready = readyFor === activeIndex

  React.useEffect(() => {
    if (!moving) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % BG_IMAGES.length)
    }, ROTATE_MS)

    return () => window.clearInterval(timer)
  }, [moving])

  // Fetch the next frame only once the current one has arrived, so a slow
  // connection pays for one background at a time instead of all five.
  React.useEffect(() => {
    if (!moving || !ready) return
    const next = new Image()
    next.src = BG_IMAGES[(activeIndex + 1) % BG_IMAGES.length]
  }, [activeIndex, moving, ready])

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#060911]"
    >
      {/* oxlint-disable-next-line next/no-img-element */}
      <img
        key={activeIndex}
        src={BG_IMAGES[activeIndex]}
        alt=""
        decoding="async"
        fetchPriority="low"
        onLoad={() => setReadyFor(activeIndex)}
        className={
          moving
            ? "meka-bg-enter absolute inset-0 h-full w-full object-cover opacity-65"
            : "absolute inset-0 h-full w-full object-cover opacity-65"
        }
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#060911]/65 via-[#060911]/35 to-[#060911]/75" />
    </div>
  )
}
