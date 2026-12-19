import { GoogleGenAI } from "@google/genai"
import type {
  GeneratedBadgeResponse,
  PersonaInput,
  PersonaProfile,
} from "@/lib/persona-types"
import { buildAvatarPrompts, buildPersonaPrompt } from "./prompts"
import { personaSchema } from "./schema"

const TEXT_MODEL = "gemini-helium"
const IMAGE_MODEL = "gemini-nano-banana-3"

export class EmptyModelResponseError extends Error {
  constructor() {
    super("Empty response from Gemini text model")
    this.name = "EmptyModelResponseError"
  }
}

function extractImageDataUrl(response: {
  candidates?: Array<{
    content?: {
      parts?: Array<{
        inlineData?: { data?: string; mimeType?: string }
      }>
    }
  }>
}): string | null {
  const parts = response.candidates?.[0]?.content?.parts
  if (!parts) return null

  for (const part of parts) {
    if (part.inlineData?.data) {
      const mime = part.inlineData.mimeType || "image/png"
      return `data:${mime};base64,${part.inlineData.data}`
    }
  }
  return null
}

async function generateAvatar(
  ai: GoogleGenAI,
  prompt: string
): Promise<string | null> {
  try {
    const response = await ai.models.generateContent({
      model: IMAGE_MODEL,
      contents: prompt,
      config: {
        responseModalities: ["IMAGE"],
      },
    })
    return extractImageDataUrl(response)
  } catch (error) {
    console.error("Avatar generation error:", error)
    return null
  }
}

export async function generatePersona(
  ai: GoogleGenAI,
  input: PersonaInput
): Promise<GeneratedBadgeResponse> {
  const avatarPrompts = buildAvatarPrompts(input)
  const [textResponse, liteAvatar, overdriveAvatar] = await Promise.all([
    ai.models.generateContent({
      model: TEXT_MODEL,
      contents: buildPersonaPrompt(input),
      config: {
        responseMimeType: "application/json",
        responseSchema: personaSchema,
        maxOutputTokens: 512,
      },
    }),
    generateAvatar(ai, avatarPrompts.lite),
    generateAvatar(ai, avatarPrompts.overdrive),
  ])

  const rawText = textResponse.text
  if (!rawText) throw new EmptyModelResponseError()

  const persona = JSON.parse(rawText) as PersonaProfile

  return {
    persona,
    avatars: {
      lite: liteAvatar,
      overdrive: overdriveAvatar,
    },
  }
}
