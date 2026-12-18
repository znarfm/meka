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
      className={cn("h-7 w-32 text-slate-100", className)}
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
      role="tablist"
      aria-label="Badge mode"
      className={cn(
        "flex items-center gap-1 p-1",
        isOverdrive
          ? "rounded-md bg-black/50 ring-1 ring-fuchsia-400/40"
          : "rounded-full bg-black/40 ring-1 ring-white/12"
      )}
    >
      <button
        type="button"
        role="tab"
        aria-selected={!isOverdrive}
        onClick={() => onModeChange("lite")}
        className={cn(
          "min-h-10 flex-1 px-3 py-2 font-mono text-[11px] font-semibold tracking-wider uppercase transition-colors sm:min-h-0 sm:py-1.5",
          !isOverdrive
            ? isNight
              ? "rounded-full bg-cyan-400/20 text-cyan-200"
              : "rounded-full bg-amber-400/20 text-amber-200"
            : "rounded-md text-slate-300 hover:text-white"
        )}
      >
        Lite
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={isOverdrive}
        onClick={() => onModeChange("overdrive")}
        className={cn(
          "min-h-10 flex-1 px-3 py-2 font-mono text-[11px] font-semibold tracking-wider uppercase transition-colors sm:min-h-0 sm:py-1.5",
          isOverdrive
            ? "rounded-sm bg-yellow-300 text-slate-950"
            : "rounded-full text-slate-300 hover:text-white"
        )}
      >
        Overdrive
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
        backgroundColor: isOverdrive ? "#0b0518" : "#0a0f1a",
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
    <div className="flex w-full max-w-[448px] flex-col items-center gap-6">
      {!isOverdrive ? (
        /* LITE — Single crisp corporate-cyber credential surface */
        <article
          key="lite"
          ref={cardRef}
          className={cn(
            "animate-meka-reveal w-full rounded-2xl bg-[#0a0f1a] p-4 shadow-[0_24px_56px_-18px_rgba(0,0,0,0.85)] ring-1 sm:p-6",
            isNight ? "ring-cyan-400/35" : "ring-amber-400/35"
          )}
        >
          <ModeToggle
            mode={mode}
            isNight={isNight}
            onModeChange={onModeChange}
          />

          {/* Identity */}
          <div className="mt-5 grid grid-cols-[88px_1fr] items-center gap-4 sm:mt-6 sm:grid-cols-[108px_1fr] sm:gap-5">
            <div className="aspect-square w-full overflow-hidden rounded-xl bg-slate-900 ring-1 ring-white/15">
              {activeAvatar ? (
                // oxlint-disable-next-line next/no-img-element
                <img
                  src={activeAvatar}
                  alt={persona.codename}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-mono text-xs text-slate-400">
                  --
                </div>
              )}
            </div>

            <div className="min-w-0 space-y-1">
              <h2
                className={cn(
                  "font-display truncate text-4xl leading-none font-bold tracking-[-0.02em] uppercase",
                  isNight ? "text-cyan-300" : "text-amber-300"
                )}
              >
                {persona.codename}
              </h2>
              <p className="truncate text-sm font-medium text-slate-100">
                {name}
              </p>
              <p
                className={cn(
                  "truncate pt-1 font-mono text-xs font-semibold tracking-wider uppercase",
                  isNight ? "text-pink-300" : "text-orange-300"
                )}
              >
                {activeCopy.archetype}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-7 space-y-2.5">
            {persona.stats.slice(0, 6).map((stat) => {
              const raw =
                stat.value > 10 ? Math.round(stat.value / 10) : stat.value
              const val = Math.max(1, Math.min(10, raw))
              return (
                <div
                  key={stat.label}
                  className="grid grid-cols-[72px_1fr_24px] items-center gap-2.5 font-mono text-[11px] tabular-nums sm:grid-cols-[84px_1fr_24px] sm:gap-3 sm:text-xs"
                >
                  <span className="tracking-wider text-slate-300 uppercase">
                    {stat.label}
                  </span>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        isNight
                          ? "bg-gradient-to-r from-cyan-400 to-pink-400"
                          : "bg-gradient-to-r from-orange-400 to-amber-300"
                      )}
                      style={{ width: `${val * 10}%` }}
                    />
                  </div>
                  <span className="text-right font-semibold text-slate-100">
                    {String(val).padStart(2, "0")}
                  </span>
                </div>
              )
            })}
          </div>

          {/* 2027 Fortune */}
          <blockquote className="mt-6 rounded-xl bg-white/[0.04] px-4 py-3 text-xs leading-relaxed text-slate-200 ring-1 ring-white/10">
            &ldquo;{activeCopy.fortune2027}&rdquo;
          </blockquote>

          {/* Agent ID + Barcode */}
          <div className="mt-6 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
            <p className="font-mono text-xs font-semibold tracking-wider text-slate-100 tabular-nums">
              {persona.agentId}
            </p>
            <Barcode seed={persona.agentId} />
          </div>
        </article>
      ) : (
        /* OVERDRIVE — Chamfered high-energy street-cyber collectible */
        <article
          key="overdrive"
          ref={cardRef}
          className="animate-meka-reveal relative w-full overflow-hidden bg-gradient-to-br from-[#19072d] via-[#0d071e] to-[#061b26] p-4 shadow-[0_28px_60px_-16px_rgba(236,72,153,0.45)] ring-2 ring-fuchsia-400/75 sm:p-6"
          style={{
            clipPath:
              "polygon(20px 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%, 0 20px)",
          }}
        >
          <ModeToggle
            mode={mode}
            isNight={isNight}
            onModeChange={onModeChange}
          />

          {/* Hero Avatar + Identity */}
          <div className="mt-6 flex flex-col items-center gap-4 text-center">
            <div className="relative h-44 w-44 overflow-hidden rounded-xl bg-black shadow-[0_16px_36px_-10px_rgba(236,72,153,0.5)] ring-2 ring-yellow-300/90">
              {activeAvatar ? (
                // oxlint-disable-next-line next/no-img-element
                <img
                  src={activeAvatar}
                  alt={persona.codename}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-mono text-xs text-slate-400">
                  --
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <h2 className="font-display text-5xl leading-none font-bold tracking-[-0.02em] text-yellow-300 uppercase">
                {persona.codename}
              </h2>
              <p className="text-sm font-medium text-fuchsia-100">{name}</p>
              <span className="inline-block rounded-full bg-fuchsia-500/25 px-3.5 py-1 font-mono text-xs font-bold tracking-wider text-cyan-200 uppercase ring-1 ring-fuchsia-400/60">
                {activeCopy.archetype}
              </span>
            </div>
          </div>

          {/* 2x3 Segmented Stat Grid */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {persona.stats.slice(0, 6).map((stat) => {
              const raw =
                stat.value > 10 ? Math.round(stat.value / 10) : stat.value
              const val = Math.max(1, Math.min(10, raw))
              return (
                <div
                  key={stat.label}
                  className="rounded-lg bg-black/45 px-3 py-2.5 ring-1 ring-fuchsia-400/25"
                >
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] tabular-nums">
                    <span className="font-semibold tracking-wider text-cyan-200 uppercase">
                      {stat.label}
                    </span>
                    <span className="font-bold text-yellow-300">
                      {String(val).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="grid grid-cols-10 gap-0.5">
                    {Array.from({ length: 10 }).map((_, idx) => (
                      <span
                        key={idx}
                        className={cn(
                          "h-1.5 rounded-[1px]",
                          idx < val
                            ? idx >= 7
                              ? "bg-yellow-300"
                              : idx >= 4
                                ? "bg-fuchsia-400"
                                : "bg-cyan-400"
                            : "bg-white/12"
                        )}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* 2027 Fortune */}
          <blockquote className="mt-5 rounded-lg bg-fuchsia-500/15 px-4 py-3 text-xs leading-relaxed font-medium text-yellow-100 ring-1 ring-yellow-300/35">
            &ldquo;{activeCopy.fortune2027}&rdquo;
          </blockquote>

          {/* Agent ID + Barcode */}
          <div className="mt-5 flex items-center justify-between gap-3 border-t border-fuchsia-400/30 pt-4">
            <p className="font-mono text-xs font-bold tracking-wider text-cyan-200 tabular-nums">
              {persona.agentId}
            </p>
            <Barcode seed={persona.agentId} className="text-yellow-300" />
          </div>
        </article>
      )}

      {/* Actions */}
      <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button
          type="button"
          size="sm"
          tone="ghost"
          onClick={onReset}
          className="w-full sm:w-auto"
        >
          NEW SCAN
        </Button>
        <Button
          type="button"
          size="md"
          tone="flag"
          cipher
          onClick={handleDownload}
          disabled={downloading}
          className="w-full sm:w-auto"
        >
          {downloading ? "EXPORTING..." : "DOWNLOAD PNG"}
        </Button>
      </div>
    </div>
  )
}
