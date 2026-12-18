"use client"

import * as React from "react"
import { toPng } from "html-to-image"
import { Button } from "@/components/ui/button"
import type {
  BadgeMode,
  Chronotype,
  GeneratedBadgeResponse,
} from "@/lib/persona-types"
import { cn } from "@/lib/utils"

interface BadgeCardProps {
  name: string
  chronotype: Chronotype
  data: GeneratedBadgeResponse
  mode: BadgeMode
  onModeChange: (mode: BadgeMode) => void
  onReset: () => void
}

function Barcode({ seed, className }: { seed: string; className?: string }) {
  const bars = React.useMemo(() => {
    const result: Array<{ x: number; w: number }> = []
    let x = 0
    for (let i = 0; i < 34; i++) {
      const code = seed.charCodeAt(i % seed.length) + i * 17
      const w = (code % 3) + 1
      const gap = ((code >> 2) % 2) + 1.5
      result.push({ x, w })
      x += w + gap
    }
    return { items: result, totalWidth: x }
  }, [seed])

  return (
    <svg
      viewBox={`0 0 ${bars.totalWidth} 32`}
      className={cn("h-8 w-36 text-white", className)}
      aria-hidden="true"
    >
      {bars.items.map((bar, idx) => (
        <rect
          key={idx}
          x={bar.x}
          y={0}
          width={bar.w}
          height={32}
          fill="currentColor"
        />
      ))}
    </svg>
  )
}

function ModeToggle({
  mode,
  isNight,
  onModeChange,
}: {
  mode: BadgeMode
  isNight: boolean
  onModeChange: (mode: BadgeMode) => void
}) {
  const isOverdrive = mode === "overdrive"
  return (
    <div
      data-export-ignore="true"
      className={cn(
        "flex items-center gap-1 p-1",
        isOverdrive
          ? "border border-fuchsia-400/50 bg-black/55"
          : "rounded-lg border border-white/10 bg-black/35"
      )}
    >
      <button
        type="button"
        onClick={() => onModeChange("lite")}
        className={cn(
          "flex-1 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-widest uppercase transition-all",
          !isOverdrive
            ? isNight
              ? "rounded-md bg-cyan-400/15 text-cyan-300 ring-1 ring-cyan-400/40"
              : "rounded-md bg-amber-400/15 text-amber-300 ring-1 ring-amber-400/40"
            : "text-slate-400 hover:text-slate-200"
        )}
      >
        LITE
      </button>
      <button
        type="button"
        onClick={() => onModeChange("overdrive")}
        className={cn(
          "flex-1 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-widest uppercase transition-all",
          isOverdrive
            ? "bg-gradient-to-r from-fuchsia-500 via-pink-500 to-yellow-400 font-bold text-slate-950"
            : "rounded-md text-slate-400 hover:text-slate-200"
        )}
      >
        OVERDRIVE
      </button>
    </div>
  )
}

export function BadgeCard({
  name,
  chronotype,
  data,
  mode,
  onModeChange,
  onReset,
}: BadgeCardProps) {
  const cardRef = React.useRef<HTMLDivElement>(null)
  const [downloading, setDownloading] = React.useState(false)

  const { persona, avatars } = data
  const isOverdrive = mode === "overdrive"
  const isNight = chronotype === "night"
  const activeCopy = isOverdrive ? persona.overdrive : persona.lite
  const activeAvatar = isOverdrive
    ? (avatars.overdrive ?? avatars.lite)
    : (avatars.lite ?? avatars.overdrive)

  async function handleDownload() {
    if (!cardRef.current || downloading) return
    setDownloading(true)
    try {
      const dataUrl = await toPng(cardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: isOverdrive ? "#090414" : "#070a12",
        filter: (node) =>
          !(node instanceof HTMLElement && node.dataset.exportIgnore === "true"),
      })
      const link = document.createElement("a")
      const slug = persona.codename.toLowerCase().replace(/[^a-z0-9]+/g, "-")
      link.download = `meka-${slug}-${mode}.png`
      link.href = dataUrl
      link.click()
    } catch (error) {
      console.error("Failed to export PNG:", error)
    } finally {
      setDownloading(false)
    }
  }

  return (
    <div className="flex w-full max-w-[460px] flex-col items-center gap-5">
      {!isOverdrive ? (
        /* LITE MODE — Sleek, minimal corporate-cyber credential */
        <div
          key="lite"
          ref={cardRef}
          className={cn(
            "animate-meka-enter relative w-full rounded-[20px] p-[1.5px]",
            isNight
              ? "bg-gradient-to-b from-cyan-400/80 via-slate-600/40 to-pink-500/70 shadow-[0_0_24px_rgba(34,211,238,0.12)]"
              : "bg-gradient-to-b from-orange-400/80 via-slate-600/40 to-amber-400/70 shadow-[0_0_24px_rgba(249,115,22,0.12)]"
          )}
        >
          <div className="rounded-[18.5px] bg-[#090d16] p-1.5">
            <div className="rounded-[14px] border border-white/10 bg-[#0b101b] px-5 py-5 sm:px-6">
              <ModeToggle
                mode={mode}
                isNight={isNight}
                onModeChange={onModeChange}
              />

              {/* Profile Row */}
              <div className="mt-5 grid grid-cols-[112px_1fr] items-center gap-4">
                <div
                  className={cn(
                    "relative aspect-square w-full overflow-hidden rounded-lg border",
                    isNight ? "border-cyan-400/50" : "border-orange-400/50"
                  )}
                >
                  {activeAvatar ? (
                    // oxlint-disable-next-line next/no-img-element
                    <img
                      src={activeAvatar}
                      alt={persona.codename}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-slate-900 font-mono text-[10px] text-slate-500">
                      --
                    </div>
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <h2
                    className={cn(
                      "truncate text-3xl leading-none font-bold tracking-wider uppercase",
                      isNight ? "text-cyan-300" : "text-orange-400"
                    )}
                  >
                    {persona.codename}
                  </h2>
                  <p className="truncate font-mono text-sm text-slate-200">
                    {name}
                  </p>
                  <p
                    className={cn(
                      "truncate pt-1 font-mono text-xs font-semibold tracking-wider uppercase",
                      isNight ? "text-pink-400" : "text-amber-400"
                    )}
                  >
                    {activeCopy.archetype}
                  </p>
                </div>
              </div>

              {/* Clean thin stat bars */}
              <div className="mt-6 space-y-2">
                {persona.stats.slice(0, 6).map((stat) => {
                  const raw =
                    stat.value > 10 ? Math.round(stat.value / 10) : stat.value
                  const val = Math.max(1, Math.min(10, raw))
                  const displayVal = String(val).padStart(2, "0")
                  return (
                    <div
                      key={stat.label}
                      className="grid grid-cols-[84px_1fr_24px] items-center gap-3 font-mono text-[11px]"
                    >
                      <span className="tracking-wider text-slate-400 uppercase">
                        {stat.label}
                      </span>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all duration-500",
                            isNight
                              ? "bg-gradient-to-r from-cyan-400 to-pink-500"
                              : "bg-gradient-to-r from-orange-500 to-amber-400"
                          )}
                          style={{ width: `${val * 10}%` }}
                        />
                      </div>
                      <span className="text-right font-semibold text-slate-200">
                        {displayVal}
                      </span>
                    </div>
                  )
                })}
              </div>

              {/* 2027 Fortune Cookie */}
              <div className="mt-5 rounded-lg border border-white/10 bg-white/[0.03] px-3.5 py-3 font-mono">
                <p className="text-xs leading-relaxed text-slate-200 italic">
                  &ldquo;{activeCopy.fortune2027}&rdquo;
                </p>
              </div>

              {/* Unique Agent ID + Barcode */}
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-dashed border-white/15 pt-4">
                <p className="font-mono text-sm font-bold tracking-wider text-white">
                  {persona.agentId}
                </p>
                <Barcode seed={persona.agentId} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* OVERDRIVE MODE — Playful, high-voltage chamfered arcade cyberpunk card */
        <div
          key="overdrive"
          ref={cardRef}
          className="animate-meka-enter relative w-full overflow-hidden border-2 border-fuchsia-400 bg-gradient-to-br from-[#1b0530] via-[#0b071c] to-[#041d29] p-5 shadow-[0_0_50px_rgba(236,72,153,0.35),inset_0_0_32px_rgba(34,211,238,0.12)] sm:p-6"
          style={{
            clipPath:
              "polygon(18px 0, 100% 0, 100% calc(100% - 18px), calc(100% - 18px) 100%, 0 100%, 0 18px)",
          }}
        >
          {/* Neon corner reticles */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-2 right-2 h-4 w-4 border-t-2 border-r-2 border-yellow-300"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-cyan-400"
          />

          <ModeToggle
            mode={mode}
            isNight={isNight}
            onModeChange={onModeChange}
          />

          {/* Hero Avatar Banner */}
          <div className="mt-4 flex flex-col items-center gap-4 text-center">
            <div className="relative h-44 w-44 rotate-[-1.5deg] overflow-hidden border-2 border-yellow-300 bg-black p-1 shadow-[6px_6px_0px_rgba(236,72,153,0.85)] transition-transform duration-300 hover:rotate-0">
              {activeAvatar ? (
                // oxlint-disable-next-line next/no-img-element
                <img
                  src={activeAvatar}
                  alt={persona.codename}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-slate-900 font-mono text-xs text-slate-500">
                  --
                </div>
              )}
              <div
                aria-hidden="true"
                data-export-ignore="true"
                className="animate-meka-scan pointer-events-none absolute inset-x-0 top-0 h-8 bg-gradient-to-b from-transparent via-cyan-300/35 to-transparent"
              />
            </div>

            <div className="space-y-1">
              <h2 className="bg-gradient-to-r from-yellow-300 via-fuchsia-400 to-cyan-300 bg-clip-text text-4xl leading-none font-black tracking-widest text-transparent uppercase">
                {persona.codename}
              </h2>
              <p className="font-mono text-xs tracking-widest text-white/80 uppercase">
                {name}
              </p>
              <span className="mt-1 inline-block bg-yellow-300 px-3 py-0.5 font-mono text-xs font-black tracking-widest text-slate-950 uppercase">
                {activeCopy.archetype}
              </span>
            </div>
          </div>

          {/* Segmented arcade stat grid (2 columns x 3 rows) */}
          <div className="mt-5 grid grid-cols-2 gap-x-4 gap-y-2.5">
            {persona.stats.slice(0, 6).map((stat) => {
              const raw =
                stat.value > 10 ? Math.round(stat.value / 10) : stat.value
              const val = Math.max(1, Math.min(10, raw))
              return (
                <div
                  key={stat.label}
                  className="border border-fuchsia-400/30 bg-black/45 px-2.5 py-2"
                >
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[10px]">
                    <span className="font-bold tracking-wider text-cyan-300 uppercase">
                      {stat.label}
                    </span>
                    <span className="font-black text-yellow-300">
                      {String(val).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="grid grid-cols-10 gap-0.5">
                    {Array.from({ length: 10 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={cn(
                          "h-2",
                          idx < val
                            ? idx >= 7
                              ? "bg-yellow-300"
                              : idx >= 4
                                ? "bg-fuchsia-400"
                                : "bg-cyan-400"
                            : "bg-white/10"
                        )}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Playful 2027 Fortune Cookie Sticker */}
          <div className="mt-4 border-l-4 border-yellow-300 bg-fuchsia-500/15 px-3.5 py-2.5 font-mono">
            <p className="text-xs leading-relaxed font-medium text-yellow-100">
              &ldquo;{activeCopy.fortune2027}&rdquo;
            </p>
          </div>

          {/* Unique Agent ID + Neon Barcode */}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-fuchsia-400/35 pt-3.5">
            <p className="font-mono text-sm font-black tracking-widest text-cyan-300">
              {persona.agentId}
            </p>
            <Barcode seed={persona.agentId} className="text-yellow-300" />
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex w-full items-center justify-between gap-3">
        <Button type="button" size="sm" tone="ghost" onClick={onReset}>
          NEW SCAN
        </Button>
        <Button
          type="button"
          size="md"
          tone="flag"
          cipher
          onClick={handleDownload}
          disabled={downloading}
        >
          {downloading ? "EXPORTING..." : "DOWNLOAD PNG"}
        </Button>
      </div>
    </div>
  )
}
