import { isChronotype, type PersonaInput } from "@/lib/persona-types"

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

  return {
    ok: true,
    input: { name, hobbies, profession, chronotype },
  }
}
