import { GoogleGenAI } from "@google/genai"
import { NextResponse } from "next/server"
import {
  checkOrigin,
  checkRateLimits,
  isGeminiDisabled,
} from "./guardrails"
import { EmptyModelResponseError, generatePersona } from "./service"
import { parsePersonaInput } from "./validation"

export async function POST(request: Request) {
  if (isGeminiDisabled()) {
    return NextResponse.json(
      { error: "Persona generation is temporarily disabled" },
      { status: 503 }
    )
  }

  const originCheck = checkOrigin(request)
  if (!originCheck.ok) {
    return NextResponse.json(
      { error: originCheck.error },
      { status: originCheck.status }
    )
  }

  try {
    const rateLimit = await checkRateLimits(request)
    if (!rateLimit.ok) {
      const headers: HeadersInit = rateLimit.retryAfterSeconds
        ? { "Retry-After": String(rateLimit.retryAfterSeconds) }
        : {}
      return NextResponse.json(
        { error: rateLimit.error },
        { status: rateLimit.status, headers }
      )
    }
  } catch (error) {
    console.error("Rate limit check failed:", error)
    return NextResponse.json(
      { error: "Rate limit service unavailable" },
      { status: 503 }
    )
  }

  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "GEMINI_API_KEY is not configured in .env.local" },
      { status: 500 }
    )
  }

  let rawBody: unknown
  try {
    rawBody = await request.json()
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 })
  }

  const parsed = parsePersonaInput(rawBody)
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 })
  }

  try {
    const payload = await generatePersona(
      new GoogleGenAI({ apiKey }),
      parsed.input
    )
    return NextResponse.json(payload)
  } catch (error) {
    if (error instanceof EmptyModelResponseError) {
      return NextResponse.json({ error: error.message }, { status: 502 })
    }
    console.error("Persona generation failed:", error)
    const message =
      error instanceof Error ? error.message : "Failed to generate persona"
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
