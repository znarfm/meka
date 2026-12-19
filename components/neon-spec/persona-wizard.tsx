"use client"

import * as React from "react"
import { Briefcase, Plus, User } from "lucide-react"
import { Alert } from "@/components/ui/alert"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { GlitchText } from "@/components/ui/glitch-text"
import { Loader } from "@/components/ui/loader"
import { Navbar, NavbarReadout } from "@/components/ui/navbar"
import { Panel } from "@/components/ui/panel"
import { Progress } from "@/components/ui/progress"
import { RadioGroup } from "@/components/ui/radio-group"
import { Screen } from "@/components/ui/screen"
import { TextField } from "@/components/ui/text-field"
import { Toggle } from "@/components/ui/toggle"
import { Tooltip } from "@/components/ui/tooltip"
import { notify } from "@/components/ui/toaster"
import { BadgeCard } from "@/components/neon-spec/badge-card"
import { RotatingBackground } from "@/components/neon-spec/rotating-background"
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

type Step =
  | "opening"
  | "name"
  | "hobbies"
  | "profession"
  | "chronotype"
  | "generating"
  | "badge"

const QUESTION_STEPS = ["name", "hobbies", "profession", "chronotype"] as const
type QuestionStep = (typeof QUESTION_STEPS)[number]

const QUESTION_COPY: Record<QuestionStep, { title: string; code: string }> = {
  name: {
    title: "What is your name?",
    code: "MEKA // ID SCAN // 01 CALLSIGN",
  },
  hobbies: {
    title: "What are your hobbies?",
    code: "MEKA // ID SCAN // 02 INTERESTS",
  },
  profession: {
    title: "What is your current profession?",
    code: "MEKA // ID SCAN // 03 PROFESSION",
  },
  chronotype: {
    title: "Night or Day person?",
    code: "MEKA // ID SCAN // 04 CHRONOTYPE",
  },
}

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

const BOOT_PHRASES = [
  "Parsing callsign…",
  "Mapping interests…",
  "Assigning archetype…",
  "Rendering portrait…",
  "Stamping credential…",
]

export function PersonaWizard() {
  const [step, setStep] = React.useState<Step>("opening")
  const [name, setName] = React.useState("")
  const [hobbies, setHobbies] = React.useState<string[]>([])
  const [customHobbies, setCustomHobbies] = React.useState<string[]>([])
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
    if (!PRESET_HOBBIES.includes(trimmed) && !customHobbies.includes(trimmed)) {
      setCustomHobbies((prev) => [...prev, trimmed])
    }
    if (!hobbies.includes(trimmed)) {
      setHobbies((prev) => [...prev, trimmed])
    }
    setCustomHobby("")
  }

  const handleReset = React.useCallback(() => {
    setName("")
    setHobbies([])
    setCustomHobbies([])
    setCustomHobby("")
    setProfession("")
    setChronotype("night")
    setBadgeData(null)
    setBadgeMode("lite")
    setError(null)
    setStep("opening")
  }, [])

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
      const result = payload as GeneratedBadgeResponse
      setBadgeData(result)
      setBadgeMode("lite")
      setStep("badge")
      notify("Persona synthesized", {
        tone: "success",
        description: `${result.persona.codename} is ready for review.`,
      })
    } catch (err) {
      const message = err instanceof Error ? err.message : "Generation failed"
      setError(message)
      setStep("chronotype")
      notify("Generation failed", { tone: "error", description: message })
    }
  }

  const questionIndex = QUESTION_STEPS.findIndex((item) => item === step)
  const isQuestionStep = questionIndex !== -1
  const questionStep = isQuestionStep ? (step as QuestionStep) : null

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.metaKey ||
        event.ctrlKey ||
        event.altKey
      ) {
        return
      }
      if (step === "opening" && event.key === "Enter") {
        event.preventDefault()
        setStep("name")
        return
      }
      if (
        step !== "opening" &&
        step !== "generating" &&
        event.key === "Escape"
      ) {
        event.preventDefault()
        handleReset()
      }
    }

    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [step, handleReset])

  const fxButton = (
    <Tooltip content="Cycle FX level">
      <Button type="button" size="sm" tone="ghost" onClick={cycleFx}>
        FX: {currentFx.toUpperCase()}
      </Button>
    </Tooltip>
  )

  const hobbyOptions = [...PRESET_HOBBIES, ...customHobbies]

  const hints =
    step === "opening"
      ? [
          {
            keys: "↵",
            label: "Start scan",
            onPress: () => setStep("name"),
          },
        ]
      : step === "badge"
        ? [{ keys: "⎋", label: "New scan", onPress: handleReset }]
        : isQuestionStep
          ? [{ keys: "⎋", label: "Restart", onPress: handleReset }]
          : undefined

  return (
    <div className="relative flex min-h-dvh flex-col px-4 py-4 sm:px-8 sm:py-6">
      <RotatingBackground />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6">
        <Navbar
          label="MEKA terminal"
          items={[{ href: "#scan", label: "ID Scan", current: true }]}
          leading={
            <>
              <NavbarReadout label="Node" value="MEKA" tone="flag" />
              {isQuestionStep && (
                <NavbarReadout
                  label="Step"
                  value={`${String(questionIndex + 1).padStart(2, "0")} / ${String(QUESTION_STEPS.length).padStart(2, "0")}`}
                  tone="signal"
                  progress={(questionIndex + 1) / QUESTION_STEPS.length}
                />
              )}
              {step === "generating" && (
                <NavbarReadout label="Uplink" value="BUSY" tone="signal" />
              )}
              {step === "badge" && badgeData && (
                <NavbarReadout
                  label="Persona"
                  value={badgeData.persona.codename}
                  tone="signal"
                />
              )}
            </>
          }
          trailing={fxButton}
          code="MEKA // NODE 3F:A2 // LINK STABLE"
          onNavigate={(_, event) => {
            event.preventDefault()
            if (step !== "generating") handleReset()
          }}
        />

        <main className="flex flex-1 flex-col justify-center">
          {step === "opening" && (
            <Screen
              label="MEKA persona scanner"
              hints={hints}
              code="MEKA // PERSONA FABRICATION UNIT // 2027"
            >
              <div className="flex min-h-[52vh] flex-col items-center justify-center gap-6 text-center">
                <Avatar
                  name="MEKA"
                  src="/logo.svg"
                  shape="hex"
                  size="lg"
                  decorative
                  style={
                    { "--size": "96px", "--cut": "18px" } as React.CSSProperties
                  }
                />
                <div className="flex flex-col items-center gap-2">
                  <GlitchText as="h1" className="meka-hero-title">
                    MEKA
                  </GlitchText>
                  <p data-kit="hint">Make your own persona</p>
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
              </div>
            </Screen>
          )}

          {isQuestionStep && questionStep && (
            <Screen
              label={QUESTION_COPY[questionStep].title}
              hints={hints}
              code={QUESTION_COPY[questionStep].code}
            >
              <div className="flex flex-col gap-4">
                <Progress
                  label="ID scan"
                  value={((questionIndex + 1) / QUESTION_STEPS.length) * 100}
                  segments={QUESTION_STEPS.length}
                />

                <Panel
                  variant="titled"
                  tone="signal"
                  level={2}
                  title={QUESTION_COPY[questionStep].title}
                  code={QUESTION_COPY[questionStep].code}
                  actions={`${String(questionIndex + 1).padStart(2, "0")} / ${String(QUESTION_STEPS.length).padStart(2, "0")}`}
                  footer={
                    <>
                      <Button
                        type="button"
                        size="sm"
                        tone="ghost"
                        onClick={() => {
                          if (questionStep === "name") setStep("opening")
                          else if (questionStep === "hobbies") setStep("name")
                          else if (questionStep === "profession")
                            setStep("hobbies")
                          else setStep("profession")
                        }}
                      >
                        BACK
                      </Button>

                      {questionStep === "name" && (
                        <Button
                          type="button"
                          size="sm"
                          tone="primary"
                          cipher
                          disabled={!name.trim()}
                          onClick={() => setStep("hobbies")}
                        >
                          NEXT
                        </Button>
                      )}
                      {questionStep === "hobbies" && (
                        <Button
                          type="button"
                          size="sm"
                          tone="primary"
                          cipher
                          disabled={hobbies.length === 0}
                          onClick={() => setStep("profession")}
                        >
                          NEXT
                        </Button>
                      )}
                      {questionStep === "profession" && (
                        <Button
                          type="button"
                          size="sm"
                          tone="primary"
                          cipher
                          disabled={!profession.trim()}
                          onClick={() => setStep("chronotype")}
                        >
                          NEXT
                        </Button>
                      )}
                      {questionStep === "chronotype" && (
                        <Button
                          type="button"
                          size="lg"
                          tone="flag"
                          cipher
                          onClick={handleGenerate}
                        >
                          GENERATE BADGE
                        </Button>
                      )}
                    </>
                  }
                >
                  {questionStep === "name" && (
                    <TextField
                      label="Name"
                      icon={<User aria-hidden />}
                      autoFocus
                      required
                      enterKeyHint="next"
                      autoComplete="name"
                      value={name}
                      onValueChange={setName}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && name.trim()) {
                          setStep("hobbies")
                        }
                      }}
                      placeholder="Kira"
                      hint="Printed on your persona badge."
                    />
                  )}

                  {questionStep === "hobbies" && (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {hobbyOptions.map((hobby) => (
                          <Toggle
                            key={hobby}
                            cipher
                            pressed={hobbies.includes(hobby)}
                            onPressedChange={() => toggleHobby(hobby)}
                          >
                            {hobby}
                          </Toggle>
                        ))}
                      </div>

                      <div className="flex items-end gap-2">
                        <div className="min-w-0 flex-1">
                          <TextField
                            label="Custom hobby"
                            enterKeyHint="done"
                            value={customHobby}
                            onValueChange={setCustomHobby}
                            onKeyDown={(event) => {
                              if (event.key === "Enter") {
                                event.preventDefault()
                                addCustomHobby()
                              }
                            }}
                            placeholder="Custom hobby..."
                            clearable
                          />
                        </div>
                        <Button
                          type="button"
                          size="sm"
                          tone="secondary"
                          onClick={addCustomHobby}
                          disabled={!customHobby.trim()}
                        >
                          <Plus aria-hidden />
                          ADD
                        </Button>
                      </div>
                    </>
                  )}

                  {questionStep === "profession" && (
                    <TextField
                      label="Current profession"
                      icon={<Briefcase aria-hidden />}
                      autoFocus
                      required
                      enterKeyHint="next"
                      autoComplete="organization-title"
                      value={profession}
                      onValueChange={setProfession}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && profession.trim()) {
                          setStep("chronotype")
                        }
                      }}
                      placeholder="Software Engineer"
                    />
                  )}

                  {questionStep === "chronotype" && (
                    <>
                      <RadioGroup
                        label="Chronotype"
                        value={chronotype}
                        onValueChange={(next) => {
                          if (next === "night" || next === "day") {
                            setChronotype(next)
                          }
                        }}
                        options={[
                          {
                            value: "night",
                            label: "Night",
                            hint: "Best after dark. The city is your daylight.",
                          },
                          {
                            value: "day",
                            label: "Day",
                            hint: "Best in daylight. Early starts, clear head.",
                          },
                        ]}
                      />

                      {error && (
                        <Alert
                          tone="danger"
                          title="Generation failed"
                          action={
                            <Button
                              type="button"
                              size="sm"
                              tone="secondary"
                              onClick={handleGenerate}
                            >
                              RETRY
                            </Button>
                          }
                        >
                          {error}
                        </Alert>
                      )}
                    </>
                  )}
                </Panel>
              </div>
            </Screen>
          )}

          {step === "generating" && (
            <Screen
              label="Synthesizing persona"
              code="MEKA // GEMINI LINK // ACTIVE"
            >
              <div className="flex min-h-[52vh] items-center justify-center">
                <Loader
                  label="Synthesizing persona"
                  value={null}
                  phrases={BOOT_PHRASES}
                  code="MEKA // ID SCAN // ENCRYPTED CHANNEL"
                />
              </div>
            </Screen>
          )}

          {step === "badge" && badgeData && (
            <Screen
              label="Generated persona badge"
              hints={hints}
              code="MEKA // ID SCAN // COMPLETE"
            >
              <div className="flex justify-center">
                <BadgeCard
                  name={name}
                  chronotype={chronotype}
                  data={badgeData}
                  mode={badgeMode}
                  onModeChange={setBadgeMode}
                  onReset={handleReset}
                />
              </div>
            </Screen>
          )}
        </main>
      </div>
    </div>
  )
}
