import type { GeneratedBadgeResponse, PersonaInput } from "@/lib/persona-types"

function errorMessage(payload: unknown): string {
  if (
    typeof payload === "object" &&
    payload !== null &&
    "error" in payload &&
    typeof payload.error === "string"
  ) {
    return payload.error
  }
  return "Failed to generate badge"
}

export async function requestPersonaBadge(
  input: PersonaInput
): Promise<GeneratedBadgeResponse> {
  const response = await fetch("/api/generate-persona", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  })
  const payload: unknown = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(errorMessage(payload))
  }

  return payload as GeneratedBadgeResponse
}
