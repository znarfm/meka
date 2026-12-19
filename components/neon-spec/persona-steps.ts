import type { PersonaInput } from "@/lib/persona-types"

export const QUESTION_STEPS = [
  "name",
  "hobbies",
  "profession",
  "chronotype",
] as const

export type QuestionStep = (typeof QUESTION_STEPS)[number]

export type WizardStep = "opening" | QuestionStep | "generating" | "badge"

export const QUESTION_COPY: Record<
  QuestionStep,
  { title: string; code: string }
> = {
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

export const PRESET_HOBBIES = [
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

export const BOOT_PHRASES = [
  "Parsing callsign…",
  "Mapping interests…",
  "Assigning archetype…",
  "Rendering portrait…",
  "Stamping credential…",
]

const PREVIOUS_STEP: Record<QuestionStep, WizardStep> = {
  name: "opening",
  hobbies: "name",
  profession: "hobbies",
  chronotype: "profession",
}

const NEXT_STEP: Record<Exclude<QuestionStep, "chronotype">, QuestionStep> = {
  name: "hobbies",
  hobbies: "profession",
  profession: "chronotype",
}

export function previousStep(step: QuestionStep): WizardStep {
  return PREVIOUS_STEP[step]
}

export function nextStep(step: QuestionStep): QuestionStep | null {
  return step === "chronotype" ? null : NEXT_STEP[step]
}

export function canAdvance(
  step: QuestionStep,
  draft: Pick<PersonaInput, "name" | "hobbies" | "profession">
): boolean {
  switch (step) {
    case "name":
      return draft.name.trim().length > 0
    case "hobbies":
      return draft.hobbies.length > 0
    case "profession":
      return draft.profession.trim().length > 0
    case "chronotype":
      return true
  }
}

export function formatStepCounter(questionIndex: number): string {
  const current = String(questionIndex + 1).padStart(2, "0")
  const total = String(QUESTION_STEPS.length).padStart(2, "0")
  return `${current} / ${total}`
}

export function questionProgress(questionIndex: number): number {
  return (questionIndex + 1) / QUESTION_STEPS.length
}
