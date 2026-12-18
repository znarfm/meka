"use client"

import * as React from "react"
import { BadgeCard } from "@/components/neon-spec/badge-card"
import { RotatingBackground } from "@/components/neon-spec/rotating-background"
import { Button } from "@/components/ui/button"
import {
  fxLevel,
  fxLevels,
  onFxChange,
  setFxLevel,
  type FxLevel,
} from "@/lib/fx"
import type {
  BadgeMode,
  Chronotype,
  GeneratedBadgeResponse,
} from "@/lib/persona-types"
import { cn } from "@/lib/utils"

type Step =
  | "opening"
  | "name"
  | "hobbies"
  | "profession"
  | "chronotype"
  | "generating"
  | "badge"

const PRESET_HOBBIES = [
  "Gaming",
  "Coding",
  "Synthwave",
  "Photography",
  "Coffee Craft",
  "Anime",
  "Music Prod",
  "Reading",
  "Tinkering",
  "Fitness",
  "Cooking",
  "Skateboarding",
]

const QUESTION_STEPS: Step[] = ["name", "hobbies", "profession", "chronotype"]

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M8 3.5v9M3.5 8h9" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 16 16"
      className="h-3.5 w-3.5 shrink-0"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M4.5 4.5l7 7M11.5 4.5l-7 7" />
    </svg>
  )
}

export function PersonaWizard() {
  const [step, setStep] = React.useState<Step>("opening")
  const [name, setName] = React.useState("")
  const [hobbies, setHobbies] = React.useState<string[]>([])
  const [customHobby, setCustomHobby] = React.useState("")
  const [profession, setProfession] = React.useState("")
  const [chronotype, setChronotype] = React.useState<Chronotype>("night")
  const [badgeMode, setBadgeMode] = React.useState<BadgeMode>("lite")
  const [badgeData, setBadgeData] =
    React.useState<GeneratedBadgeResponse | null>(null)
  const [error, setError] = React.useState<string | null>(null)

  const currentFx = React.useSyncExternalStore(
    onFxChange,
    fxLevel,
    () => "full" as FxLevel
  )

  function cycleFx() {
    const idx = fxLevels.indexOf(currentFx)
    const next = fxLevels[(idx + 1) % fxLevels.length]
    setFxLevel(next)
  }

  function toggleHobby(hobby: string) {
    setHobbies((prev) =>
      prev.includes(hobby) ? prev.filter((h) => h !== hobby) : [...prev, hobby]
    )
  }

  function addCustomHobby() {
    const trimmed = customHobby.trim()
    if (!trimmed) return
    if (!hobbies.includes(trimmed)) {
      setHobbies((prev) => [...prev, trimmed])
    }
    setCustomHobby("")
  }

  async function handleGenerate() {
    setError(null)
    setStep("generating")
    try {
      const response = await fetch("/api/generate-persona", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          hobbies,
          profession: profession.trim(),
          chronotype,
        }),
      })
      const payload = await response.json()
      if (!response.ok) {
        throw new Error(payload.error || "Failed to generate badge")
      }
      setBadgeData(payload as GeneratedBadgeResponse)
      setBadgeMode("lite")
      setStep("badge")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed")
      setStep("chronotype")
    }
  }

  function handleReset() {
    setName("")
    setHobbies([])
    setCustomHobby("")
    setProfession("")
    setChronotype("night")
    setBadgeData(null)
    setBadgeMode("lite")
    setError(null)
    setStep("opening")
  }

  const questionIndex = QUESTION_STEPS.indexOf(step)
  const isQuestionStep = questionIndex !== -1

  return (
    <div className="relative flex min-h-dvh flex-col px-4 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:px-8 sm:py-6">
      <RotatingBackground />

      {/* Top bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-2xl items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-2.5 text-left font-display text-base font-bold tracking-wider text-slate-100 uppercase transition-opacity hover:opacity-85"
        >
          {/* oxlint-disable-next-line next/no-img-element */}
          <img
            src="/logo.svg"
            alt="MEKA"
            className="h-7 w-7 rounded-md object-cover"
          />
          <span>MEKA</span>
        </button>

        <div className="flex items-center gap-4">
          {isQuestionStep && (
            <span className="font-mono text-xs tracking-wider text-cyan-200 tabular-nums">
              {questionIndex + 1} / {QUESTION_STEPS.length}
            </span>
          )}
          <Button type="button" size="sm" tone="ghost" onClick={cycleFx}>
            FX: {currentFx.toUpperCase()}
          </Button>
        </div>
      </header>

      {/* Progress bar */}
      {isQuestionStep && (
        <div className="relative z-10 mx-auto mt-5 w-full max-w-2xl">
          <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-cyan-400 transition-all duration-300 ease-out"
              style={{
                width: `${((questionIndex + 1) / QUESTION_STEPS.length) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Main stage */}
      <main
        key={step}
        className="animate-meka-enter relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center py-6 sm:py-12"
      >
        {step === "opening" && (
          <section className="flex flex-col items-center gap-8 text-center">
            {/* oxlint-disable-next-line next/no-img-element */}
            <img
              src="/logo.svg"
              alt="MEKA logo"
              className="h-24 w-24 rounded-2xl object-cover shadow-[0_20px_48px_-12px_rgba(34,211,238,0.4)]"
            />
            <div className="space-y-2">
              <h1 className="font-display text-6xl leading-none font-bold tracking-[-0.02em] text-white uppercase sm:text-8xl">
                MEKA
              </h1>
              <p className="text-base font-medium text-cyan-100/90">
                Make your own persona
              </p>
            </div>
            <Button
              type="button"
              tone="flag"
              size="lg"
              cipher
              onClick={() => setStep("name")}
            >
              INITIALIZE ID SCAN
            </Button>
          </section>
        )}

        {step === "name" && (
          <section className="flex w-full max-w-md flex-col gap-6">
            <h2 className="font-display text-3xl leading-tight font-bold tracking-[-0.02em] text-balance text-white uppercase sm:text-4xl">
              What is your name?
            </h2>

            <input
              type="text"
              autoFocus
              enterKeyHint="next"
              aria-label="Your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && name.trim()) setStep("hobbies")
              }}
              placeholder="Kira"
              className="min-h-12 w-full rounded-xl bg-[#0a0f1a]/85 px-4 py-3 text-base text-white ring-1 ring-white/20 placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-400 focus:outline-none"
            />

            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                tone="ghost"
                onClick={() => setStep("opening")}
              >
                BACK
              </Button>
              <Button
                type="button"
                tone="primary"
                cipher
                disabled={!name.trim()}
                onClick={() => setStep("hobbies")}
              >
                NEXT
              </Button>
            </div>
          </section>
        )}

        {step === "hobbies" && (
          <section className="flex w-full max-w-md flex-col gap-6">
            <h2 className="font-display text-3xl leading-tight font-bold tracking-[-0.02em] text-balance text-white uppercase sm:text-4xl">
              What are your hobbies?
            </h2>

            <div className="flex flex-wrap gap-2">
              {PRESET_HOBBIES.map((hobby) => {
                const selected = hobbies.includes(hobby)
                return (
                  <button
                    key={hobby}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleHobby(hobby)}
                    className={cn(
                      "inline-flex min-h-10 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-colors sm:min-h-9 sm:py-1.5",
                      selected
                        ? "bg-cyan-400/20 text-cyan-100 ring-1 ring-cyan-400"
                        : "bg-[#0a0f1a]/80 text-slate-200 ring-1 ring-white/15 hover:bg-white/10 hover:text-white"
                    )}
                  >
                    {selected ? <CheckIcon /> : <PlusIcon />}
                    <span>{hobby}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                enterKeyHint="done"
                aria-label="Custom hobby"
                value={customHobby}
                onChange={(e) => setCustomHobby(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addCustomHobby()
                  }
                }}
                placeholder="Custom hobby..."
                className="min-h-11 flex-1 rounded-xl bg-[#0a0f1a]/85 px-3.5 py-2.5 text-base text-white ring-1 ring-white/20 placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-400 focus:outline-none sm:text-sm"
              />
              <Button
                type="button"
                size="sm"
                tone="secondary"
                onClick={addCustomHobby}
                disabled={!customHobby.trim()}
              >
                ADD
              </Button>
            </div>

            {hobbies.filter((h) => !PRESET_HOBBIES.includes(h)).length > 0 && (
              <div className="flex flex-wrap gap-2">
                {hobbies
                  .filter((h) => !PRESET_HOBBIES.includes(h))
                  .map((hobby) => (
                    <button
                      key={hobby}
                      type="button"
                      onClick={() => toggleHobby(hobby)}
                      className="inline-flex items-center gap-1.5 rounded-full bg-cyan-400/20 px-3 py-1 text-xs font-medium text-cyan-100 ring-1 ring-cyan-400"
                    >
                      <span>{hobby}</span>
                      <CloseIcon />
                    </button>
                  ))}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                tone="ghost"
                onClick={() => setStep("name")}
              >
                BACK
              </Button>
              <Button
                type="button"
                tone="primary"
                cipher
                disabled={hobbies.length === 0}
                onClick={() => setStep("profession")}
              >
                NEXT
              </Button>
            </div>
          </section>
        )}

        {step === "profession" && (
          <section className="flex w-full max-w-md flex-col gap-6">
            <h2 className="font-display text-3xl leading-tight font-bold tracking-[-0.02em] text-balance text-white uppercase sm:text-4xl">
              What is your current profession?
            </h2>

            <input
              type="text"
              autoFocus
              enterKeyHint="next"
              aria-label="Current profession"
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && profession.trim()) {
                  setStep("chronotype")
                }
              }}
              placeholder="Software Engineer"
              className="min-h-12 w-full rounded-xl bg-[#0a0f1a]/85 px-4 py-3 text-base text-white ring-1 ring-white/20 placeholder:text-slate-400 focus:ring-2 focus:ring-cyan-400 focus:outline-none"
            />

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                tone="ghost"
                onClick={() => setStep("hobbies")}
              >
                BACK
              </Button>
              <Button
                type="button"
                tone="primary"
                cipher
                disabled={!profession.trim()}
                onClick={() => setStep("chronotype")}
              >
                NEXT
              </Button>
            </div>
          </section>
        )}

        {step === "chronotype" && (
          <section className="flex w-full max-w-md flex-col gap-6">
            <h2 className="font-display text-3xl leading-tight font-bold tracking-[-0.02em] text-balance text-white uppercase sm:text-4xl">
              Night or Day person?
            </h2>

            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                aria-pressed={chronotype === "night"}
                onClick={() => setChronotype("night")}
                className={cn(
                  "flex items-center justify-center rounded-2xl py-10 text-center transition-all",
                  chronotype === "night"
                    ? "bg-cyan-400/20 text-cyan-100 shadow-[0_16px_36px_-14px_rgba(34,211,238,0.45)] ring-2 ring-cyan-400"
                    : "bg-[#0a0f1a]/80 text-slate-200 ring-1 ring-white/15 hover:bg-white/10 hover:text-white"
                )}
              >
                <span className="font-display text-2xl font-bold tracking-wider uppercase">
                  NIGHT
                </span>
              </button>

              <button
                type="button"
                aria-pressed={chronotype === "day"}
                onClick={() => setChronotype("day")}
                className={cn(
                  "flex items-center justify-center rounded-2xl py-10 text-center transition-all",
                  chronotype === "day"
                    ? "bg-amber-400/20 text-amber-100 shadow-[0_16px_36px_-14px_rgba(251,191,36,0.45)] ring-2 ring-amber-400"
                    : "bg-[#0a0f1a]/80 text-slate-200 ring-1 ring-white/15 hover:bg-white/10 hover:text-white"
                )}
              >
                <span className="font-display text-2xl font-bold tracking-wider uppercase">
                  DAY
                </span>
              </button>
            </div>

            {error && (
              <div
                role="alert"
                className="rounded-xl bg-red-950/80 px-4 py-3 text-sm text-red-100 ring-1 ring-red-400/50"
              >
                {error}
              </div>
            )}

            <div className="flex items-center justify-between pt-2">
              <Button
                type="button"
                tone="ghost"
                onClick={() => setStep("profession")}
              >
                BACK
              </Button>
              <Button
                type="button"
                tone="flag"
                size="lg"
                cipher
                onClick={handleGenerate}
              >
                GENERATE BADGE
              </Button>
            </div>
          </section>
        )}

        {step === "generating" && (
          <section className="flex flex-col items-center gap-5 text-center">
            <div className="relative h-20 w-20 overflow-hidden rounded-2xl bg-[#0a0f1a]/85 p-2 shadow-[0_18px_40px_-12px_rgba(34,211,238,0.4)] ring-1 ring-cyan-400/45">
              {/* oxlint-disable-next-line next/no-img-element */}
              <img
                src="/logo.svg"
                alt="MEKA"
                className="h-full w-full object-cover"
              />
              <div
                aria-hidden="true"
                className="animate-meka-scan pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-cyan-400/70 to-transparent"
              />
            </div>
            <p className="font-mono text-xs tracking-[0.24em] text-cyan-200 uppercase">
              SYNTHESIZING...
            </p>
          </section>
        )}

        {step === "badge" && badgeData && (
          <BadgeCard
            name={name}
            chronotype={chronotype}
            data={badgeData}
            mode={badgeMode}
            onModeChange={setBadgeMode}
            onReset={handleReset}
          />
        )}
      </main>
    </div>
  )
}
