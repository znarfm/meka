const DEFAULT_RATE_LIMIT_PER_MIN = 5
const DEFAULT_DAILY_LIMIT = 200
const RATE_WINDOW_SECONDS = 60
const DAY_SECONDS = 86_400

interface MemoryCounter {
  count: number
  resetAt: number
}

const memoryCounters = new Map<string, MemoryCounter>()
let warnedMissingRedis = false

export type GuardrailResult =
  | { ok: true }
  | { ok: false; status: number; error: string; retryAfterSeconds?: number }

function parsePositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback
  const parsed = Number.parseInt(value, 10)
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback
}

export function isGeminiDisabled(): boolean {
  return process.env.GEMINI_DISABLED?.toLowerCase() === "true"
}

function getAllowedOrigins(request: Request): Set<string> {
  const allowed = new Set<string>()

  try {
    allowed.add(new URL(request.url).origin)
  } catch {
    // Ignore malformed request URL
  }

  for (const host of [
    process.env.VERCEL_URL,
    process.env.VERCEL_BRANCH_URL,
    process.env.VERCEL_PROJECT_PRODUCTION_URL,
  ]) {
    if (host) {
      allowed.add(host.startsWith("http") ? host : `https://${host}`)
    }
  }

  if (process.env.ALLOWED_ORIGINS) {
    for (const origin of process.env.ALLOWED_ORIGINS.split(",")) {
      const trimmed = origin.trim()
      if (trimmed) allowed.add(trimmed)
    }
  }

  return allowed
}

export function checkOrigin(request: Request): GuardrailResult {
  const origin = request.headers.get("origin")
  if (origin) {
    const allowed = getAllowedOrigins(request)
    if (!allowed.has(origin)) {
      return { ok: false, status: 403, error: "Origin not allowed" }
    }
  }

  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return { ok: false, status: 403, error: "Cross-site requests are blocked" }
  }

  return { ok: true }
}

function getClientIp(request: Request): string {
  const forwarded =
    request.headers.get("x-vercel-forwarded-for") ??
    request.headers.get("x-forwarded-for") ??
    request.headers.get("x-real-ip")
  if (!forwarded) return "unknown"
  return forwarded.split(",")[0]?.trim() || "unknown"
}

function incrementMemory(key: string, ttlSeconds: number): {
  count: number
  retryAfterSeconds: number
} {
  const now = Date.now()
  const existing = memoryCounters.get(key)

  if (!existing || existing.resetAt <= now) {
    const resetAt = now + ttlSeconds * 1000
    memoryCounters.set(key, { count: 1, resetAt })
    return { count: 1, retryAfterSeconds: ttlSeconds }
  }

  existing.count += 1
  return {
    count: existing.count,
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  }
}

async function incrementUpstash(
  url: string,
  token: string,
  key: string,
  ttlSeconds: number
): Promise<{ count: number; retryAfterSeconds: number }> {
  const response = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify([
      ["INCR", key],
      ["EXPIRE", key, ttlSeconds, "NX"],
      ["TTL", key],
    ]),
    cache: "no-store",
  })

  if (!response.ok) {
    throw new Error(`Upstash Redis error: ${response.status}`)
  }

  const results = (await response.json()) as Array<{ result?: unknown }>
  const count = Number(results[0]?.result ?? 1)
  const ttl = Number(results[2]?.result ?? ttlSeconds)

  return {
    count,
    retryAfterSeconds: ttl > 0 ? ttl : ttlSeconds,
  }
}

async function incrementCounter(
  key: string,
  ttlSeconds: number
): Promise<{ count: number; retryAfterSeconds: number }> {
  const url = process.env.UPSTASH_REDIS_REST_URL
  const token = process.env.UPSTASH_REDIS_REST_TOKEN

  if (url && token) {
    return incrementUpstash(url, token, key, ttlSeconds)
  }

  if (process.env.NODE_ENV === "production" && !warnedMissingRedis) {
    warnedMissingRedis = true
    console.warn(
      "UPSTASH_REDIS_REST_URL/TOKEN not set; falling back to per-instance in-memory rate limits."
    )
  }

  return incrementMemory(key, ttlSeconds)
}

export async function checkRateLimits(
  request: Request
): Promise<GuardrailResult> {
  const perMinLimit = parsePositiveInt(
    process.env.GEMINI_RATE_LIMIT_PER_MIN,
    DEFAULT_RATE_LIMIT_PER_MIN
  )
  const dailyLimit = parsePositiveInt(
    process.env.GEMINI_DAILY_LIMIT,
    DEFAULT_DAILY_LIMIT
  )

  const ip = getClientIp(request)
  const utcDay = new Date().toISOString().slice(0, 10)

  const [ipUsage, dailyUsage] = await Promise.all([
    incrementCounter(`meka:rl:ip:${ip}`, RATE_WINDOW_SECONDS),
    incrementCounter(`meka:rl:daily:${utcDay}`, DAY_SECONDS),
  ])

  if (ipUsage.count > perMinLimit) {
    return {
      ok: false,
      status: 429,
      error: "Too many requests. Please wait a moment and try again.",
      retryAfterSeconds: ipUsage.retryAfterSeconds,
    }
  }

  if (dailyUsage.count > dailyLimit) {
    return {
      ok: false,
      status: 429,
      error: "Daily generation limit reached. Please try again tomorrow.",
      retryAfterSeconds: dailyUsage.retryAfterSeconds,
    }
  }

  return { ok: true }
}
