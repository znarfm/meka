"use client"

import * as React from "react"
import { Avatar } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { GlitchText } from "@/components/ui/glitch-text"
import { Loader } from "@/components/ui/loader"
import { Navbar, NavbarReadout } from "@/components/ui/navbar"
import { Panel } from "@/components/ui/panel"
import { Progress } from "@/components/ui/progress"
import { Screen } from "@/components/ui/screen"
import { Tooltip } from "@/components/ui/tooltip"
import { notify } from "@/components/ui/toaster"
import { BadgeCard } from "@/components/neon-spec/badge-card"
import {
  ChronotypeField,
  HobbiesField,
  NameField,
  ProfessionField,
} from "@/components/neon-spec/persona-fields"
import {
  BOOT_PHRASES,
  QUESTION_COPY,
  QUESTION_STEPS,
  PRESET_HOBBIES,
  canAdvance,
  formatStepCounter,
  nextStep,
  previousStep,
  questionProgress,
  type WizardStep,
} from "@/components/neon-spec/persona-steps"
import { RotatingBackground } from "@/components/neon-spec/rotating-background"
import { fxLevels, setFxLevel } from "@/lib/fx"
import { requestPersonaBadge } from "@/lib/persona-client"
import type {
  BadgeMode,
  Chronotype,
  GeneratedBadgeResponse,
} from "@/lib/persona-types"
import { useFxLevel } from "@/lib/use-fx-level"

export function PersonaWizard() {
  const [step, setStep] = React.useState<WizardStep>("opening")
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
  const currentFx = useFxLevel()

  function cycleFx() {
    const idx = fxLevels.indexOf(currentFx)
    const next = fxLevels[(idx + 1) % fxLevels.length]
    setFxLevel(next)
  }

  function toggleHobby(hobby: string) {
    setHobbies((prev) =>
      prev.includes(hobby)
        ? prev.filter((item) => item !== hobby)
        : [...prev, hobby]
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
      const result = await requestPersonaBadge({
        name: name.trim(),
        hobbies,
        profession: profession.trim(),
        chronotype,
      })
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

  const questionStep = QUESTION_STEPS.find((item) => item === step) ?? null
  const questionIndex = questionStep ? QUESTION_STEPS.indexOf(questionStep) : -1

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
  const stepCounter = questionIndex >= 0 ? formatStepCounter(questionIndex) : ""

  function advanceQuestion() {
    if (!questionStep) return
    const next = nextStep(questionStep)
    if (next) setStep(next)
  }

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
        : questionStep
          ? [{ keys: "⎋", label: "Restart", onPress: handleReset }]
          : undefined

  return (
    <div className="relative flex min-h-dvh flex-col px-4 py-4 sm:px-8 sm:py-6">
      <RotatingBackground />

      <div className="relative z-10 mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6">
        <Navbar
          label="MEKA terminal"
          className="meka-navbar"
          items={[]}
          leading={
            <>
              <NavbarReadout label="Node" value="MEKA" tone="flag" />
              {questionStep && (
                <NavbarReadout
                  label="Step"
                  value={stepCounter}
                  tone="signal"
                  progress={questionProgress(questionIndex)}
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
        />

        <main className="flex flex-1 flex-col justify-center">
          {step === "opening" && (
            <Screen
              label="MEKA persona scanner"
              hints={hints}
              code="MEKA // PERSONA UNIT // 2027"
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

          {questionStep && (
            <Screen
              label={QUESTION_COPY[questionStep].title}
              hints={hints}
              code={QUESTION_COPY[questionStep].code}
            >
              <div className="flex flex-col gap-4">
                <Progress
                  label="ID scan"
                  value={questionProgress(questionIndex) * 100}
                  segments={QUESTION_STEPS.length}
                />

                <Panel
                  variant="titled"
                  tone="signal"
                  level={2}
                  title={QUESTION_COPY[questionStep].title}
                  code={QUESTION_COPY[questionStep].code}
                  actions={stepCounter}
                  footer={
                    <>
                      <Button
                        type="button"
                        size="sm"
                        tone="ghost"
                        onClick={() => setStep(previousStep(questionStep))}
                      >
                        BACK
                      </Button>

                      {questionStep === "chronotype" ? (
                        <Button
                          type="button"
                          size="lg"
                          tone="flag"
                          cipher
                          onClick={handleGenerate}
                        >
                          GENERATE BADGE
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          size="sm"
                          tone="primary"
                          cipher
                          disabled={
                            !canAdvance(questionStep, {
                              name,
                              hobbies,
                              profession,
                            })
                          }
                          onClick={advanceQuestion}
                        >
                          NEXT
                        </Button>
                      )}
                    </>
                  }
                >
                  {questionStep === "name" && (
                    <NameField
                      value={name}
                      onChange={setName}
                      onSubmit={() => setStep("hobbies")}
                    />
                  )}

                  {questionStep === "hobbies" && (
                    <HobbiesField
                      hobbies={hobbies}
                      options={hobbyOptions}
                      customHobby={customHobby}
                      onCustomHobbyChange={setCustomHobby}
                      onToggle={toggleHobby}
                      onAddCustom={addCustomHobby}
                    />
                  )}

                  {questionStep === "profession" && (
                    <ProfessionField
                      value={profession}
                      onChange={setProfession}
                      onSubmit={() => setStep("chronotype")}
                    />
                  )}

                  {questionStep === "chronotype" && (
                    <ChronotypeField
                      value={chronotype}
                      onChange={setChronotype}
                      error={error}
                      onRetry={handleGenerate}
                    />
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
