import { GoogleGenAI, Type } from "@google/genai"
import { NextResponse } from "next/server"
import type {
  GeneratedBadgeResponse,
  PersonaInput,
  PersonaProfile,
} from "@/lib/persona-types"

const TEXT_MODEL = "gemini-4-hydrogen"
const IMAGE_MODEL = "gemini-nano-banana-3"

const modeContentSchema = {
  type: Type.OBJECT,
  properties: {
    archetype: { type: Type.STRING },
    fortune2027: { type: Type.STRING },
  },
  required: ["archetype", "fortune2027"],
}

const personaSchema = {
  type: Type.OBJECT,
  properties: {
    codename: { type: Type.STRING },
    agentId: { type: Type.STRING },
    stats: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: { type: Type.STRING },
          value: { type: Type.INTEGER },
        },
        required: ["label", "value"],
      },
    },
    lite: modeContentSchema,
    overdrive: modeContentSchema,
  },
  required: ["codename", "agentId", "stats", "lite", "overdrive"],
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

export async function POST(request: Request) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured in .env.local" },
      { status: 500 }
    )
  }

  let body: PersonaInput
  try {
    body = (await request.json()) as PersonaInput
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const name = body.name?.trim()
  const profession = body.profession?.trim()
  const hobbies = Array.isArray(body.hobbies)
    ? body.hobbies.map((h) => h.trim()).filter(Boolean)
    : []
  const chronotype = body.chronotype === "day" ? "day" : "night"

  if (!name || !profession || hobbies.length === 0) {
    return NextResponse.json(
      { error: "Name, profession, and at least one hobby are required" },
      { status: 400 }
    )
  }

  const ai = new GoogleGenAI({ apiKey })
  const hobbiesText = hobbies.join(", ")
  const initials = name
    .split(/\s+/)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("")
    .slice(0, 2)
    .padEnd(2, "X")
  const timeVibe =
    chronotype === "night"
      ? "Nightcrawler (nocturnal night-owl thriving in neon rain and midnight terminals)"
      : "Daywalker (solar operator thriving in chrome daylight and megatower skylines)"

  const textPrompt = `Create a cyberpunk digital agent ID badge for:
- Name: ${name}
- Current Profession: ${profession}
- Hobbies: ${hobbiesText}
- Chronotype: ${timeVibe}

Return JSON matching the schema:
- codename: 1-word punchy uppercase cyberpunk handle (e.g. CIPHER, RONIN, VEX, NOVA)
- agentId: unique agent ID formatted "MEKA-2027-XXXX-${initials}" where X are digits
- stats: EXACTLY 6 cyberpunk RPG attributes in this exact order: REFLEX, INTELLECT, TECH, COOL, BODY, EMPATHY — each an integer from 2 to 10 tailored to their profession, hobbies, and chronotype
- lite: Corporate / general sleek mode:
  - archetype: crisp uppercase corporate-cyber archetype (e.g. "NIGHT OWL DEV", "SYSTEMS ARCHITECT")
  - fortune2027: 1 concise, inspiring cyberpunk fortune cookie message specifically for the year 2027 (max 16 words)
- overdrive: Playful, cheeky, full cyberpunk character mode:
  - archetype: bold playful uppercase street-cyber archetype (e.g. "NEON CODE GREMLIN", "CHROME SAMURAI")
  - fortune2027: 1 playful, cheeky cyberpunk fortune cookie prophecy specifically for the year 2027 (max 16 words)`

  const liteAvatarPrompt = `Stylish corporate-cyberpunk character portrait of a futuristic ${profession} whose hobbies include ${hobbiesText}, ${timeVibe}. Tailored dark cyberpunk blazer or sleek smart-casual corp attire, subtle cybernetic glasses or lanyard badge, holding a sleek prop related to ${profession} or ${hobbiesText}, bold vibrant solid studio backdrop (${chronotype === "night" ? "hot magenta-pink" : "warm cyber amber-gold"}), crisp clean anime-editorial illustration style, bust portrait, no text or watermarks.`

  const overdriveAvatarPrompt = `Playful, hyper-stylized full cyberpunk character portrait of an eccentric futuristic ${profession} obsessed with ${hobbiesText}, ${timeVibe}. Expressive mischievous grin, glowing holographic visor, neon cybernetic implants and playful glowing accessories inspired by ${hobbiesText}, electric ${chronotype === "night" ? "cyan and neon magenta" : "solar orange and acid yellow"} lighting against a dark neon-lit cityscape, vibrant collectible card art style, bust portrait, no text or watermarks.`

  try {
    const [textResponse, liteAvatar, overdriveAvatar] = await Promise.all([
      ai.models.generateContent({
        model: TEXT_MODEL,
        contents: textPrompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: personaSchema,
        },
      }),
      generateAvatar(ai, liteAvatarPrompt),
      generateAvatar(ai, overdriveAvatarPrompt),
    ])

    const rawText = textResponse.text
    if (!rawText) {
      return NextResponse.json(
        { error: "Empty response from Gemini text model" },
        { status: 502 }
      )
    }

    const persona = JSON.parse(rawText) as PersonaProfile

    const payload: GeneratedBadgeResponse = {
      persona,
      avatars: {
        lite: liteAvatar,
        overdrive: overdriveAvatar,
      },
    }

    return NextResponse.json(payload)
  } catch (error) {
    console.error("Persona generation failed:", error)
    const message =
      error instanceof Error ? error.message : "Failed to generate persona"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
