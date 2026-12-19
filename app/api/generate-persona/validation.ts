import { isChronotype, type PersonaInput } from "@/lib/persona-types"

const MAX_NAME_LENGTH = 60
const MAX_PROFESSION_LENGTH = 80
const MAX_HOBBIES_COUNT = 5
const MAX_HOBBY_LENGTH = 40

export type PersonaInputResult =
  | { ok: true; input: PersonaInput }
  | { ok: false; error: string }

export function parsePersonaInput(raw: unknown): PersonaInputResult {
  const body =
    typeof raw === "object" && raw !== null
      ? (raw as Record<string, unknown>)
      : {}
  const name = typeof body.name === "string" ? body.name.trim() : ""
  const profession =
    typeof body.profession === "string" ? body.profession.trim() : ""
  const hobbies = Array.isArray(body.hobbies)
    ? body.hobbies
        .filter((hobby): hobby is string => typeof hobby === "string")
        .map((hobby) => hobby.trim())
        .filter(Boolean)
    : []
  const chronotype = isChronotype(body.chronotype) ? body.chronotype : "night"

  if (!name || !profession || hobbies.length === 0) {
    return {
      ok: false,
      error: "Name, profession, and at least one hobby are required",
    }
  }

  if (name.length > MAX_NAME_LENGTH) {
    return {
      ok: false,
      error: `Name must be at most ${MAX_NAME_LENGTH} characters`,
    }
  }

  if (profession.length > MAX_PROFESSION_LENGTH) {
    return {
      ok: false,
      error: `Profession must be at most ${MAX_PROFESSION_LENGTH} characters`,
    }
  }

  if (hobbies.length > MAX_HOBBIES_COUNT) {
    return {
      ok: false,
      error: `At most ${MAX_HOBBIES_COUNT} hobbies are allowed`,
    }
  }

  if (hobbies.some((hobby) => hobby.length > MAX_HOBBY_LENGTH)) {
    return {
      ok: false,
      error: `Each hobby must be at most ${MAX_HOBBY_LENGTH} characters`,
    }
  }

  return {
    ok: true,
    input: { name, hobbies, profession, chronotype },
  }
}
