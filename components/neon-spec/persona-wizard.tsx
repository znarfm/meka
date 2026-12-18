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
    <div className="relative flex min-h-svh flex-col px-4 py-6 sm:px-8">
      <RotatingBackground />
      {/* Top bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-3xl items-center justify-between gap-4">
        <button
          type="button"
          onClick={handleReset}
          className="flex items-center gap-2.5 text-left font-mono text-xs tracking-[0.25em] text-white/80 uppercase hover:text-white"
        >
          {/* oxlint-disable-next-line next/no-img-element */}
          <img
            src="/logo.svg"
            alt="MEKA"
            className="h-7 w-7 rounded object-cover"
          />
          <span>MEKA</span>
        </button>

        <div className="flex items-center gap-4">
          {isQuestionStep && (
            <span className="font-mono text-xs tracking-widest text-cyan-300">
              0{questionIndex + 1} / 0{QUESTION_STEPS.length}
            </span>
          )}
          <Button type="button" size="sm" tone="ghost" onClick={cycleFx}>
            FX: {currentFx.toUpperCase()}
          </Button>
        </div>
      </header>

      {/* Progress bar */}
      {isQuestionStep && (
        <div className="relative z-10 mx-auto mt-4 w-full max-w-3xl">
          <div className="h-1 w-full bg-white/10">
            <div
              className="h-full bg-cyan-400 transition-all duration-300"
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
        className="animate-meka-enter relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center py-10"
      >
        {step === "opening" && (
          <section className="flex flex-col items-center gap-6 text-center">
            {/* oxlint-disable-next-line next/no-img-element */}
            <img
              src="/logo.svg"
              alt="MEKA logo"
              className="animate-meka-float h-24 w-24 rounded-xl object-cover"
            />
            <div className="space-y-2">
              <h1 className="text-5xl font-bold tracking-[0.18em] text-white uppercase sm:text-7xl">
                MEKA
              </h1>
              <p className="font-mono text-sm tracking-widest text-cyan-300/90">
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
          <section className="flex w-full max-w-lg flex-col gap-6">
            <h2 className="text-2xl font-semibold tracking-wide text-white uppercase sm:text-3xl">
              What is your name?
            </h2>

            <input
              type="text"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && name.trim()) setStep("hobbies")
              }}
              placeholder="Kira"
              className="w-full border border-white/20 bg-black/50 px-4 py-3 font-mono text-base text-white placeholder:text-white/30 focus:border-cyan-400 focus:outline-none"
            />

            <div className="flex items-center justify-between pt-2">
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
          <section className="flex w-full max-w-lg flex-col gap-6">
            <h2 className="text-2xl font-semibold tracking-wide text-white uppercase sm:text-3xl">
              What are your hobbies?
            </h2>

            <div className="flex flex-wrap gap-2">
              {PRESET_HOBBIES.map((hobby) => {
                const selected = hobbies.includes(hobby)
                return (
                  <button
                    key={hobby}
                    type="button"
                    onClick={() => toggleHobby(hobby)}
                    className={cn(
                      "border px-3 py-1.5 font-mono text-xs tracking-wider uppercase transition-all duration-150 hover:-translate-y-0.5 active:scale-95",
                      selected
                        ? "border-cyan-400 bg-cyan-400/20 text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.25)]"
                        : "border-white/15 bg-black/40 text-white/65 hover:border-white/40 hover:text-white"
                    )}
                  >
                    {selected ? "✓ " : "+ "}
                    {hobby}
                  </button>
                )
              })}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={customHobby}
                onChange={(e) => setCustomHobby(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    addCustomHobby()
                  }
                }}
                placeholder="Custom hobby..."
                className="flex-1 border border-white/20 bg-black/50 px-3 py-2 font-mono text-sm text-white placeholder:text-white/30 focus:border-cyan-400 focus:outline-none"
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
                      className="border border-cyan-400 bg-cyan-400/20 px-3 py-1 font-mono text-xs tracking-wider text-cyan-200 uppercase"
                    >
                      ✓ {hobby} &times;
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
          <section className="flex w-full max-w-lg flex-col gap-6">
            <h2 className="text-2xl font-semibold tracking-wide text-white uppercase sm:text-3xl">
              What is your current profession?
            </h2>

            <input
              type="text"
              autoFocus
              value={profession}
              onChange={(e) => setProfession(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && profession.trim()) {
                  setStep("chronotype")
                }
              }}
              placeholder="Software Engineer"
              className="w-full border border-white/20 bg-black/50 px-4 py-3 font-mono text-base text-white placeholder:text-white/30 focus:border-cyan-400 focus:outline-none"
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
          <section className="flex w-full max-w-lg flex-col gap-6">
            <h2 className="text-2xl font-semibold tracking-wide text-white uppercase sm:text-3xl">
              Night or Day person?
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setChronotype("night")}
                className={cn(
                  "flex items-center justify-center border py-10 text-center transition-all",
                  chronotype === "night"
                    ? "border-cyan-400 bg-cyan-400/15 shadow-[0_0_20px_rgba(34,211,238,0.18)]"
                    : "border-white/15 bg-black/40 hover:border-white/35"
                )}
              >
                <span className="text-xl font-bold tracking-widest text-white uppercase">
                  NIGHT
                </span>
              </button>

              <button
                type="button"
                onClick={() => setChronotype("day")}
                className={cn(
                  "flex items-center justify-center border py-10 text-center transition-all",
                  chronotype === "day"
                    ? "border-yellow-300 bg-yellow-300/15 shadow-[0_0_20px_rgba(253,224,71,0.15)]"
                    : "border-white/15 bg-black/40 hover:border-white/35"
                )}
              >
                <span className="text-xl font-bold tracking-widest text-white uppercase">
                  DAY
                </span>
              </button>
            </div>

            {error && (
              <div className="border border-red-500/60 bg-red-950/50 px-4 py-3 font-mono text-xs text-red-200">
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
            <div className="relative h-20 w-20 overflow-hidden rounded-xl border border-cyan-400/50 bg-black/60 p-2 shadow-[0_0_30px_rgba(34,211,238,0.25)]">
              {/* oxlint-disable-next-line next/no-img-element */}
              <img
                src="/logo.svg"
                alt="MEKA"
                className="h-full w-full animate-pulse object-cover"
              />
              <div
                aria-hidden="true"
                className="animate-meka-scan pointer-events-none absolute inset-x-0 top-0 h-5 bg-gradient-to-b from-transparent via-cyan-400/60 to-transparent"
              />
            </div>
            <p className="animate-pulse font-mono text-xs tracking-[0.3em] text-cyan-300 uppercase">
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
